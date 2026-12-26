import { getCloudflareContext } from "@opennextjs/cloudflare";

// Cloudflare の Cache API に、API から取得したデータ（JSON にできる値）を保存する。
// Cache API は拠点（データセンター）ごとに分かれ、保存期間内でも消えることがある。
// 必ず残る前提の用途には使わない。

// caches.default は fetch のキャッシュと共有されるため、名前を付けた別のキャッシュを使う。
const CACHE_NAME = "natueve-data";
// Cache API のキーは URL の形にする必要がある。実際には接続しない（OpenNext の regional cache と同じホスト名）。
const CACHE_KEY_ORIGIN = "http://cache.local";

type CacheEntry<T> = {
  // 最後に取得できた内容と、その取得を始めた時刻。一度も取得できていなければない。
  success?: { fetchedAt: number; data: T };
  // 取得に失敗したあと、次に fetcher を呼んでよい時刻。
  retryAt?: number;
};

type CachedFetchOptions<T> = {
  // 同じゾーンの Worker（本番・検証環境）でキャッシュが混ざらないよう、取得元まで含めて一意にする。
  // 保存した内容はデプロイをまたいで残るため、データの形を変えるときはキーも変える。
  key: string;
  // この間は fetcher を呼ばず、保存した内容を返す。
  freshSeconds: number;
  // freshSeconds を過ぎたあとも、fetcher が失敗したときに返せるよう保存しておく期間。
  retainSeconds: number;
  // 取得に失敗したあと、この間は fetcher を呼ばない。前回の内容があれば返し、なければ例外にする。
  // 障害中に毎回タイムアウトまで待つことと、制限中の API を呼び続けることを防ぐ。
  retrySeconds: number;
  // 失敗は例外で表す。例外のときは取得結果を保存しない。
  fetcher: () => Promise<T>;
};

// next dev・テストなど、Cache API がない環境では undefined を返す。
const openCache = async (): Promise<Cache | undefined> => {
  if (typeof caches === "undefined") return undefined;
  try {
    return await caches.open(CACHE_NAME);
  } catch (error) {
    console.error("キャッシュを開けませんでした", error);
    return undefined;
  }
};

const readEntry = async <T>(
  cache: Cache,
  url: string,
): Promise<CacheEntry<T> | undefined> => {
  try {
    const response = await cache.match(url);
    if (!response) return undefined;
    const entry = (await response.json()) as CacheEntry<T>;
    // 取得時刻がないと新しさを判定できないため、保存されていないものとして扱う。
    // 失敗だけを記録したエントリー（success なし）は有効。
    if (entry.success && typeof entry.success.fetchedAt !== "number") {
      return undefined;
    }
    return entry;
  } catch (error) {
    console.error("キャッシュの読み込みに失敗しました", error);
    return undefined;
  }
};

const writeEntry = async <T>(
  cache: Cache,
  url: string,
  entry: CacheEntry<T>,
  retainSeconds: number,
): Promise<void> => {
  try {
    await cache.put(
      url,
      new Response(JSON.stringify(entry), {
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": `max-age=${retainSeconds}`,
        },
      }),
    );
  } catch (error) {
    console.error("キャッシュの保存に失敗しました", error);
  }
};

// waitUntil で処理を続けられる上限。これより古い取得は打ち切られていて、待っても終わらない可能性がある。
const IN_FLIGHT_MAX_MS = 30_000;

// 実行中の取得。同じ isolate に同時に来たリクエストで共有する。
const inFlight = new Map<
  string,
  { promise: Promise<unknown>; startedAt: number }
>();

// 取得を始めたリクエストが切断されても、結果を待つ別のリクエストのために処理を続ける。
const keepAlive = (promise: Promise<unknown>): void => {
  try {
    getCloudflareContext().ctx.waitUntil(promise.catch(() => {}));
  } catch {
    // next dev・テストなど、Workers 以外では不要。
  }
};

// 読み込みから保存までを、キーごとに 1 つずつ実行する。
// 同時に来たリクエストが API の回数制限を使い切ることと、古い内容で上書きし合うことを防ぐ。
// 別の isolate・拠点とは共有されない。
// 返す値は同時に来たリクエストで同じオブジェクトになるため、呼び出し側で書き換えない。
export function fetchWithDataCache<T>(
  options: CachedFetchOptions<T>,
): Promise<T> {
  const { key } = options;
  const running = inFlight.get(key);
  if (running && Date.now() - running.startedAt < IN_FLIGHT_MAX_MS) {
    return running.promise as Promise<T>;
  }

  const promise = loadWithCache(options).finally(() => {
    if (inFlight.get(key)?.promise === promise) inFlight.delete(key);
  });
  inFlight.set(key, { promise, startedAt: Date.now() });
  keepAlive(promise);
  return promise;
}

// 保存した内容が新しければそれを返し、なければ fetcher で取得して保存する。
// 取得に失敗したときは、前回の内容が残っていればそれを返し、なければ例外を伝播させる。
//
// Cache API は期限切れの内容を返さず、stale-if-error にも対応しない。
// そのため max-age は retainSeconds にし、新しいかどうかは一緒に保存した取得時刻で判定する。
async function loadWithCache<T>({
  key,
  freshSeconds,
  retainSeconds,
  retrySeconds,
  fetcher,
}: CachedFetchOptions<T>): Promise<T> {
  const cache = await openCache();
  if (!cache) return fetcher();

  const url = `${CACHE_KEY_ORIGIN}/${encodeURIComponent(key)}`;
  const cached = await readEntry<T>(cache, url);
  const previous = cached?.success;
  if (previous && Date.now() - previous.fetchedAt < freshSeconds * 1000) {
    return previous.data;
  }
  if (cached?.retryAt !== undefined && Date.now() < cached.retryAt) {
    if (previous) return previous.data;
    throw new Error("直前の取得に失敗したため、取得を見合わせています");
  }

  // 応答の内容がいつの時点のものかを表すため、保存した時刻ではなく取得を始めた時刻を使う。
  const startedAt = Date.now();
  let data: T;
  try {
    data = await fetcher();
  } catch (error) {
    // 待っている間に、別の isolate のリクエストが取得できていれば、それを使う。
    // 古い内容で上書きしないよう、書き込む前に読み直す。
    // Cache API では読み直しと書き込みを不可分にできないため、その間に保存された新しい内容は
    // 上書きしうる。その場合も、retrySeconds を過ぎれば取得し直す。
    const latest = (await readEntry<T>(cache, url))?.success ?? previous;
    if (latest && latest.fetchedAt !== previous?.fetchedAt) return latest.data;

    const now = Date.now();
    // 保存し直しても前回の内容の期限が延びないよう、残りの期間だけ保存する。
    const seconds = latest
      ? Math.floor((latest.fetchedAt + retainSeconds * 1000 - now) / 1000)
      : retrySeconds;
    if (seconds > 0) {
      await writeEntry<T>(
        cache,
        url,
        { success: latest, retryAt: now + retrySeconds * 1000 },
        seconds,
      );
    }
    if (!latest) throw error;
    console.error("取得に失敗したため、前回の内容を返します", error);
    return latest.data;
  }

  // 待っている間に、あとから始まった取得が新しい内容を保存していれば、上書きせずそれを使う。
  const latest = (await readEntry<T>(cache, url))?.success;
  if (latest && latest.fetchedAt > startedAt) return latest.data;

  // waitUntil で応答後に回さず、保存を待つ。直後に続けて来たリクエストからキャッシュを使えるようにするため。
  await writeEntry(
    cache,
    url,
    { success: { fetchedAt: startedAt, data } },
    retainSeconds,
  );
  return data;
}
