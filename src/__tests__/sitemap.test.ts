import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import sitemap, { dynamic } from "@/app/sitemap";
import { SITE_URL } from "@/constants/config";
import { getSitemapEvents } from "@/services/event";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const stubSitemapApi = (events: { id: string; updatedAt: string }[]) => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => events,
  } as Response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

describe("getSitemapEvents", () => {
  it("200 の場合はイベント一覧を返し、認証なしでタイムアウト付きの signal を渡す", async () => {
    const events = [{ id: "a", updatedAt: "2026-01-01T00:00:00Z" }];
    const fetchMock = stubSitemapApi(events);

    await expect(getSitemapEvents()).resolves.toEqual(events);

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/api/v1/sitemap/events");
    expect(new Headers(options.headers).has("Authorization")).toBe(false);
    expect(options.signal).toBeInstanceOf(AbortSignal);
  });

  it("失敗時は status を含むメッセージで例外を送出する", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        json: async () => ({}),
      } as Response),
    );

    await expect(getSitemapEvents()).rejects.toThrow("Status: 429");
  });
});

describe("sitemap", () => {
  it("ビルド時に API を呼ばないよう force-dynamic にする", () => {
    expect(dynamic).toBe("force-dynamic");
  });

  it("静的ページとイベントの URL を返し、lastModified は API の値と一致する", async () => {
    stubSitemapApi([
      { id: "event-1", updatedAt: "2026-02-03T04:05:06Z" },
      { id: "a/b", updatedAt: "2026-01-01T00:00:00+09:00" },
    ]);

    const result = await sitemap();

    expect(result).toEqual([
      { url: `${SITE_URL}/about` },
      { url: `${SITE_URL}/about-team` },
      { url: `${SITE_URL}/for-organizers` },
      { url: `${SITE_URL}/guideline` },
      { url: `${SITE_URL}/faq` },
      { url: `${SITE_URL}/event-list` },
      {
        url: `${SITE_URL}/event/event-1`,
        lastModified: "2026-02-03T04:05:06Z",
      },
      {
        url: `${SITE_URL}/event/a%2Fb`,
        lastModified: "2026-01-01T00:00:00+09:00",
      },
    ]);
  });

  it("合計が 50,000 URL ちょうどになるよう古いイベントを切り詰める", async () => {
    const events = Array.from({ length: 50_000 }, (_, i) => ({
      id: `event-${i}`,
      updatedAt: "2026-01-01T00:00:00Z",
    }));
    stubSitemapApi(events);

    const result = await sitemap();

    expect(result).toHaveLength(50_000);
    expect(result.at(-1)?.url).toBe(`${SITE_URL}/event/event-49993`);
    expect(result.some((entry) => entry.url.endsWith("/event-49994"))).toBe(
      false,
    );
  });

  it("API 失敗時は例外が伝わる", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => ({}),
      } as Response),
    );

    await expect(sitemap()).rejects.toThrow("Status: 500");
  });
});

describe("sitemap のキャッシュ", () => {
  const HOUR_MS = 60 * 60 * 1000;
  const EVENTS = [{ id: "a", updatedAt: "2026-01-01T00:00:00Z" }];
  const NEW_EVENTS = [{ id: "b", updatedAt: "2026-01-02T00:00:00Z" }];

  // Cache API の代わり。Workers と同じく、max-age を過ぎた内容は返さない。
  const createCache = () => {
    const store = new Map<string, { response: Response; expiresAt: number }>();
    return {
      match: vi.fn(async (key: string) => {
        const entry = store.get(key);
        return entry && Date.now() < entry.expiresAt
          ? entry.response.clone()
          : undefined;
      }),
      put: vi.fn(async (key: string, response: Response) => {
        const maxAge = Number(
          response.headers.get("Cache-Control")?.match(/max-age=(\d+)/)?.[1],
        );
        store.set(key, { response, expiresAt: Date.now() + maxAge * 1000 });
      }),
    };
  };

  const stubFailure = (status: number) => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status,
      json: async () => ({}),
    } as Response);
    vi.stubGlobal("fetch", fetchMock);
    return fetchMock;
  };

  const eventUrls = async () =>
    (await sitemap())
      .map((entry) => entry.url)
      .filter((url) => url.includes("/event/"));

  let cache: ReturnType<typeof createCache>;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-01-10") });
    vi.spyOn(console, "error").mockImplementation(() => {});
    cache = createCache();
    vi.stubGlobal("caches", { open: vi.fn(async () => cache) });
  });

  it("続けて呼んでも API は 1 回だけ呼び、同じ内容を返す", async () => {
    const fetchMock = stubSitemapApi(EVENTS);

    for (let i = 0; i < 10; i++) {
      expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);
    }

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("本番と検証環境で混ざらないよう、接続先の API ごとにキーを分ける", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api-a.example.com");
    stubSitemapApi(EVENTS);
    await sitemap();

    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api-b.example.com");
    stubSitemapApi(NEW_EVENTS);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/b`]);
  });

  it("1 時間を過ぎたら API から取得し直す", async () => {
    stubSitemapApi(EVENTS);
    await sitemap();

    const fetchMock = stubSitemapApi(NEW_EVENTS);
    vi.setSystemTime(Date.now() + HOUR_MS - 1);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);
    expect(fetchMock).not.toHaveBeenCalled();

    vi.setSystemTime(Date.now() + 1);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/b`]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it.each([
    429, 503,
  ])("期限切れ後に API が %d を返したら前回の内容を返し、失敗は保存しない", async (status) => {
    stubSitemapApi(EVENTS);
    await sitemap();

    vi.setSystemTime(Date.now() + HOUR_MS);
    stubFailure(status);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);

    // 失敗から 1 分は API を呼ばず、前回の内容を返す。
    const fetchMock = stubSitemapApi(NEW_EVENTS);
    vi.setSystemTime(Date.now() + 60_000 - 1);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);
    expect(fetchMock).not.toHaveBeenCalled();

    // 1 分を過ぎて API が復旧していれば、新しい内容になる。
    vi.setSystemTime(Date.now() + 1);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/b`]);
  });

  it("期限切れ後に 200 で配列以外が返ったら前回の内容を返す", async () => {
    stubSitemapApi(EVENTS);
    await sitemap();

    vi.setSystemTime(Date.now() + HOUR_MS);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({}),
      } as Response),
    );
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);
  });

  it("失敗が続いても、前回の内容の保存期限は延びない", async () => {
    stubSitemapApi(EVENTS);
    await sitemap();

    vi.setSystemTime(Date.now() + 6 * 24 * HOUR_MS);
    stubFailure(503);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);

    vi.setSystemTime(Date.now() + 24 * HOUR_MS);
    await expect(sitemap()).rejects.toThrow("Status: 503");
  });

  it("期限切れ後に API がタイムアウトしたら前回の内容を返す", async () => {
    stubSitemapApi(EVENTS);
    await sitemap();

    vi.setSystemTime(Date.now() + HOUR_MS);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new DOMException("timeout", "TimeoutError")),
    );
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);
  });

  it("前回の内容がなければ例外が伝わり、1 分は API を呼ばない", async () => {
    stubFailure(429);
    await expect(sitemap()).rejects.toThrow("Status: 429");

    const fetchMock = stubSitemapApi(EVENTS);
    await expect(sitemap()).rejects.toThrow("取得を見合わせています");
    expect(fetchMock).not.toHaveBeenCalled();

    vi.setSystemTime(Date.now() + 60_000);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);
  });

  it("遅れて失敗しても、別の isolate が取得した新しい内容を古い内容で上書きしない", async () => {
    stubSitemapApi(EVENTS);
    await sitemap();
    vi.setSystemTime(Date.now() + HOUR_MS);

    let fail: (error: Error) => void = () => {};
    const slowFetch = vi.fn(
      () =>
        new Promise<Response>((_, reject) => {
          fail = reject;
        }),
    );
    vi.stubGlobal("fetch", slowFetch);
    const slow = eventUrls();
    await vi.waitFor(() => expect(slowFetch).toHaveBeenCalled());

    // モジュールを読み込み直して、実行中の取得を共有しない別の isolate を再現する。
    vi.resetModules();
    const { default: otherSitemap } = await import("@/app/sitemap");
    stubSitemapApi(NEW_EVENTS);
    await otherSitemap();
    fail(new Error("timeout"));

    expect(await slow).toEqual([`${SITE_URL}/event/b`]);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/b`]);
  });

  it("同時に呼んでも API は 1 回だけ呼び、全員に同じ内容を返す", async () => {
    const fetchMock = stubSitemapApi(EVENTS);

    const results = await Promise.all(Array.from({ length: 10 }, eventUrls));

    expect(results).toEqual(Array(10).fill([`${SITE_URL}/event/a`]));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(cache.put).toHaveBeenCalledTimes(1);
  });

  it("失敗を書き戻している間に来たリクエストも、API を呼ばず前回の内容を返す", async () => {
    stubSitemapApi(EVENTS);
    await sitemap();
    vi.setSystemTime(Date.now() + HOUR_MS);

    let finishPut: () => void = () => {};
    cache.put.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishPut = resolve;
        }),
    );
    stubFailure(503);
    const failing = eventUrls();
    await vi.waitFor(() => expect(cache.put).toHaveBeenCalledTimes(2));

    const fetchMock = stubSitemapApi(NEW_EVENTS);
    const joined = eventUrls();
    finishPut();

    expect(await failing).toEqual([`${SITE_URL}/event/a`]);
    expect(await joined).toEqual([`${SITE_URL}/event/a`]);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("終わらない取得が残っていても、30 秒を過ぎたら新しく取得する", async () => {
    const hangingFetch = vi.fn(() => new Promise<Response>(() => {}));
    vi.stubGlobal("fetch", hangingFetch);
    void sitemap();
    await vi.waitFor(() => expect(hangingFetch).toHaveBeenCalled());

    stubSitemapApi(EVENTS);
    vi.setSystemTime(Date.now() + 30_000);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);
  });

  it("遅れて成功しても、あとから始まった取得の新しい内容を上書きしない", async () => {
    let succeed: (response: Response) => void = () => {};
    const slowFetch = vi.fn(
      () =>
        new Promise<Response>((resolve) => {
          succeed = resolve;
        }),
    );
    vi.stubGlobal("fetch", slowFetch);
    const slow = eventUrls();
    await vi.waitFor(() => expect(slowFetch).toHaveBeenCalled());

    // 30 秒を過ぎると実行中の取得は共有されず、新しい取得が始まる。
    vi.setSystemTime(Date.now() + 30_000);
    stubSitemapApi(NEW_EVENTS);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/b`]);

    vi.setSystemTime(Date.now() + 1000);
    succeed({ ok: true, status: 200, json: async () => EVENTS } as Response);

    expect(await slow).toEqual([`${SITE_URL}/event/b`]);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/b`]);
  });

  it("応答が遅れても、取得を始めた時刻から 1 時間で取得し直す", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        vi.setSystemTime(Date.now() + 9000);
        return { ok: true, status: 200, json: async () => EVENTS } as Response;
      }),
    );
    const startedAt = Date.now();
    await sitemap();

    stubSitemapApi(NEW_EVENTS);
    vi.setSystemTime(startedAt + HOUR_MS);
    expect(await eventUrls()).toEqual([`${SITE_URL}/event/b`]);
  });

  it("前回の内容の保存期間（7 日）を過ぎていれば例外が伝わる", async () => {
    stubSitemapApi(EVENTS);
    await sitemap();

    vi.setSystemTime(Date.now() + 7 * 24 * HOUR_MS);
    stubFailure(503);
    await expect(sitemap()).rejects.toThrow("Status: 503");
  });

  it("保存した内容に取得時刻がなければ使わず、API から取得する", async () => {
    cache.match.mockResolvedValue(
      Response.json({ success: { data: NEW_EVENTS } }),
    );
    stubFailure(503);
    await expect(sitemap()).rejects.toThrow("Status: 503");
  });

  it("キャッシュの読み書きに失敗しても、API から取得して返す", async () => {
    stubSitemapApi(EVENTS);
    cache.match.mockRejectedValue(new Error("match failed"));
    cache.put.mockRejectedValue(new Error("put failed"));

    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);
  });

  it("キャッシュを開けなくても、API から取得して返す", async () => {
    stubSitemapApi(EVENTS);
    vi.stubGlobal("caches", {
      open: vi.fn().mockRejectedValue(new Error("open failed")),
    });

    expect(await eventUrls()).toEqual([`${SITE_URL}/event/a`]);
  });
});
