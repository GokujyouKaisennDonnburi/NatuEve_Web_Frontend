// このファイルは、MSW ハンドラー間で共有するイベントの型・モックデータ・
// 検索ロジックを定義する。MSW はプロセス内状態のためリロードでリセットされる前提。
import { seedEventMembers, seedMyParticipation } from "./participation";

// MockProfile型は、イベントのプロフィール情報を表す型です。
export type MockProfile = {
  id: string;
  displayName: string;
  avatarUrl: string;
};

// MockEvent型は、イベントのデータ構造を表す型です。
export type MockEvent = {
  createdAt: string;
  eventDate: string;
  // 終了日時(RFC3339)。作成時に省略された場合は eventDate と同値が入る。
  endDate: string;
  id: string;
  location: string;
  profile: MockProfile;
  profileId: string;
  title: string;
  tags?: Array<{ id: string; name: string }>;
  // 申込期限(RFC3339)。未設定(undefined)の場合は締切なし。
  applicationDeadline?: string | null;
  // イベントが取りやめになった日時(RFC3339)。未設定(undefined)の場合は開催予定。
  cancelledAt?: string | null;
  // 1 枚目の画像の URL（API #319 で追加予定）。画像がない場合は null。
  thumbnailUrl?: string | null;
};

// 一覧レスポンスのイベント。実 API（ADR-0057）と同じく hasReport を必ず含む。
// レポートの有無は詳細モックの reports から算出するため、MockEvent には持たせない。
export type MockEventListItem = MockEvent & {
  hasReport: boolean;
};

// MockEventListResponse型は、イベントリストのレスポンスを表す型です。
export type MockEventListResponse = {
  events: MockEventListItem[];
  limit: number;
  offset: number;
  totalCount: number;
  error?: {
    code: string;
    message: string;
  };
};

// UUIDの簡易検証（桁数とハイフン位置のみ）。
const isValidUuid = (value: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

export type MockEventDetail = MockEvent & {
  organizerName: string;
  organizerAvatarUrl: string;
  description: string;
  capacity?: number;
  // 参加の取り消し期限(RFC3339)。未設定(undefined)の場合は期限なしとして扱う。
  cancelDeadline?: string | null;
  externalUrl?: string;
  costs: { category: string; cost: number }[];
  items?: { item: string; isRequired: boolean }[];
  imageUrls?: string[];
  imageObjectKeys?: string[];
  imageFilenames?: string[];
  pdfUrls?: string[];
  pdfObjectKeys?: string[];
  pdfFilenames?: string[];
  tags?: Array<{ id: string; name: string }>;
  reports?: {
    id: string;
    createdAt: string;
    authorName: string;
    authorAvatarUrl: string;
    content?: string;
    externalUrl?: string;
    imageUrls?: string[];
    pdfUrls?: string[];
  }[];
};

// モック用の UUID を番号から生成する（PostgreSQL の UUID 型と互換）。
const toUuid = (n: number): string =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

// 開発環境でタグ表示の確認ができるようサンプルタグを用意。
// 一部のイベントはタグ未設定にしておき、未設定時の非表示挙動も検証可能にしている。
const SAMPLE_TAG_POOL: Array<Array<{ id: string; name: string }>> = [
  [
    { id: toUuid(1001), name: "自然観察" },
    { id: toUuid(1002), name: "ファミリー向け" },
  ],
  [
    { id: toUuid(1003), name: "生き物" },
    { id: toUuid(1004), name: "屋外" },
  ],
  [
    { id: toUuid(1005), name: "ハイキング" },
    { id: toUuid(1006), name: "初心者歓迎" },
  ],
  [
    { id: toUuid(1007), name: "野鳥" },
    { id: toUuid(1008), name: "双眼鏡推奨" },
  ],
  // カードで 1 行に収まるだけ表示し、残りを「+N」にまとめる挙動の確認用（幅により全件表示や「+N」のみにもなる）。
  [
    { id: toUuid(1009), name: "写真撮影" },
    { id: toUuid(1010), name: "雨天決行" },
    { id: toUuid(1011), name: "環境保全" },
    { id: toUuid(1012), name: "子ども同伴可" },
  ],
];

// ダミーイベントのタグの組を選ぶ。index % 5 === 0 はタグなしにするため、組の数も 5 だと
// index % 5 で選ぶと 1 組が選ばれなくなる。5 件ごとに選び始めをずらし、すべての組を使う。
const pickSampleTags = (index: number) =>
  SAMPLE_TAG_POOL[(index + Math.floor(index / 5)) % SAMPLE_TAG_POOL.length];

// モックデータの location に付与する都道府県＋市区町村のプレフィックス。
// イベント作成時の保存形式（都道府県＋市区町村＋施設名）に合わせて、
// location パラメータによる地域絞り込みを検証できるようにしている。
const SAMPLE_LOCATION_POOL: string[] = [
  "東京都新宿区",
  "神奈川県横浜市",
  "埼玉県さいたま市",
  "千葉県千葉市",
  "大阪府大阪市",
  "兵庫県神戸市",
  "京都府京都市",
  "北海道札幌市",
  "北海道函館市",
  "福岡県福岡市",
  "宮城県仙台市",
  "長野県長野市",
];

// ダミーイベントデータの初期値を生成
const createInitialDummyEvents = (): MockEvent[] => {
  return Array.from({ length: 100 }).map((_, index) => {
    // 現在日時を基準に相対的な開催日を生成する。
    // 3件に1件は終了済み（過去開催）、残りは開催前とし、時間の経過後も
    // 開催状況(status)絞り込みや「開催日が近い順」ソートの挙動を検証できるようにしている。
    const dayOffset = index % 3 === 0 ? -(index + 1) : index + 1;
    const base = new Date(Date.now() + dayOffset * 24 * 60 * 60 * 1000);
    const yyyy = base.getUTCFullYear();
    const mm = String(base.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(base.getUTCDate()).padStart(2, "0");
    const isMorning = index % 2 === 0;

    // 投稿日時は開催日の (index + 1) 日前とし、createdAt も広くばらす。
    const postedDate = new Date(
      Date.UTC(
        base.getUTCFullYear(),
        base.getUTCMonth(),
        base.getUTCDate() - (index + 1),
        7 - 9,
        index * 5,
      ),
    ); // JSTの7時はUTCだと-9時間
    const pYyyy = postedDate.getUTCFullYear();
    const pMm = String(postedDate.getUTCMonth() + 1).padStart(2, "0");
    const pDd = String(postedDate.getUTCDate()).padStart(2, "0");
    const pHh = String(postedDate.getUTCHours()).padStart(2, "0");
    const pMin = String(postedDate.getUTCMinutes()).padStart(2, "0");
    const profileId = `profile-${(index % 6) + 1}`;

    // 申込期限は開催日の3日前 23:59(JST)とする。
    // 4件に1件は締切なし(undefined)にし、未設定時の表示挙動も検証できるようにしている。
    const deadlineDate = new Date(base.getTime() - 3 * 24 * 60 * 60 * 1000);
    const dYyyy = deadlineDate.getUTCFullYear();
    const dMm = String(deadlineDate.getUTCMonth() + 1).padStart(2, "0");
    const dDd = String(deadlineDate.getUTCDate()).padStart(2, "0");

    return {
      id: toUuid(index + 1),
      title: `${index % 3 === 0 ? "🦆" : index % 3 === 1 ? "🐟" : "🦋"} 森と水の生き物観察ハイク Vol.${index + 1}`,
      eventDate: `${yyyy}-${mm}-${dd}T${isMorning ? "10:00:00" : "14:00:00"}+09:00`,
      // 開始から2時間後を終了日時とする（詳細画面の終了日時表示の確認用）。
      endDate: `${yyyy}-${mm}-${dd}T${isMorning ? "12:00:00" : "16:00:00"}+09:00`,
      location: `${SAMPLE_LOCATION_POOL[index % SAMPLE_LOCATION_POOL.length]}${
        index % 2 === 0
          ? "青葉の森公園 (ネイチャーセンター前)"
          : "月見湖ビオトープ (東口集合)"
      }`,
      profileId,
      profile: {
        id: profileId,
        displayName: index % 2 === 0 ? "ナチュビト公式" : "森の案内人・山田",
        avatarUrl:
          index % 2 === 0
            ? "https://i.pravatar.cc/150?img=1"
            : "https://i.pravatar.cc/150?img=2",
      },
      createdAt: `${pYyyy}-${pMm}-${pDd}T${pHh}:${pMin}:00+09:00`,
      ...(index % 5 === 0 ? {} : { tags: pickSampleTags(index) }),
      // カードの写真あり・なしを確認できるよう、偶数番目だけ詳細の 1 枚目と同じ画像を持たせる。
      // 終了済み（index % 3 === 0）にも写真あり・なしの両方が含まれる。
      thumbnailUrl:
        index % 2 === 0
          ? `https://picsum.photos/1200/600?random=${index * 3 + 1}`
          : null,
      // 4件に1件は締切なしにして、申込期限未設定時のUI挙動を検証できるようにしている。
      ...(index % 4 === 3
        ? {}
        : { applicationDeadline: `${dYyyy}-${dMm}-${dDd}T23:59:59+09:00` }),
      // イベント一覧取得の cancelledAt 絞り込み挙動を検証するため、
      // インデックス 0 と 50 のイベントをキャンセル済みとしてマークする。
      ...(index === 0 || index === 50
        ? { cancelledAt: new Date(Date.UTC(2026, 6, 1, 0, 0, 0)).toISOString() }
        : {}),
    };
  });
};

// 申込期限を過ぎている一方、開催日はまだ先というイベントの固定モック。
// モックユーザー自身の申し込みもシードして、「期限を過ぎてからの取り消し」を
// 申し込み操作なしで確認できるようにしている。
// 生成ロジックの index に依存させたくないため、固定値で1件だけ用意する。
const DEADLINE_PASSED_EVENT_ID = toUuid(200);

// 日付を固定値にすると、時間の経過で開催終了済みになり
// （欠席連絡 API が 409 event_ended を返す状態になり）確認できなくなるため、
// 読み込み時刻を基準にした相対日時で組み立てる。
const daysFromNow = (days: number): string =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

// 申込期限は1日前（＝期限切れ）、開催は30日後、申し込みは3日前とする。
const DEADLINE_PASSED_DEADLINE = daysFromNow(-1);
const DEADLINE_PASSED_EVENT_DATE = daysFromNow(30);
const DEADLINE_PASSED_END_DATE = new Date(
  Date.parse(DEADLINE_PASSED_EVENT_DATE) + 3 * 60 * 60 * 1000,
).toISOString();
const DEADLINE_PASSED_APPLIED_AT = daysFromNow(-3);

const createDeadlinePassedEvent = (): MockEvent => ({
  id: DEADLINE_PASSED_EVENT_ID,
  title: "🍂 六甲山系の外来植物駆除ボランティア（申込期限切れ確認用）",
  eventDate: DEADLINE_PASSED_EVENT_DATE,
  endDate: DEADLINE_PASSED_END_DATE,
  location: "兵庫県神戸市 六甲山系 記念碑台",
  profileId: "profile-1",
  profile: {
    id: "profile-1",
    displayName: "みずべ保全ネットワーク",
    avatarUrl: "https://i.pravatar.cc/150?img=1",
  },
  createdAt: daysFromNow(-30),
  tags: SAMPLE_TAG_POOL[0],
  applicationDeadline: DEADLINE_PASSED_DEADLINE,
});

// 開催中（開始済み・未終了）の確認用固定イベント。
// 開始1時間前・終了2時間後を現在時刻基準の相対日時とすることで、
// 時間の経過に関係なく status=ongoing に該当するイベントを1件保証する。
const ONGOING_EVENT_ID = toUuid(201);

const createOngoingEvent = (): MockEvent => ({
  id: ONGOING_EVENT_ID,
  title: "🌿 井の頭池の水辺の生き物観察会（開催中確認用）",
  eventDate: daysFromNow(-1 / 24),
  endDate: daysFromNow(2 / 24),
  location: "東京都武蔵野市 井の頭恩賜公園 井の頭池",
  profileId: "profile-2",
  profile: {
    id: "profile-2",
    displayName: "みどりの会",
    avatarUrl: "https://i.pravatar.cc/150?img=3",
  },
  createdAt: daysFromNow(-7),
  tags: SAMPLE_TAG_POOL[1],
});

// 開催中（開始済み・未終了）かつ申込期限切れの確認用固定イベント。
// 「開催中」バッジが出るのは申込期限を過ぎている場合だけのため、
// 申込期限なしの createOngoingEvent（受付中扱い）とは別に1件用意している。
// 開催日時・主催者・作成日時は createOngoingEvent を流用する。区別のため ID・タイトル・場所・タグを
// 差し替え、申込期限を1日前（＝期限切れ）にする。
const ONGOING_DEADLINE_PASSED_EVENT_ID = toUuid(202);

const createOngoingDeadlinePassedEvent = (): MockEvent => ({
  ...createOngoingEvent(),
  id: ONGOING_DEADLINE_PASSED_EVENT_ID,
  title: "🌲 高尾山の野鳥観察ウォーク（開催中・申込期限切れ確認用）",
  location: "東京都八王子市 高尾山 ケーブルカー清滝駅前",
  tags: SAMPLE_TAG_POOL[3],
  applicationDeadline: daysFromNow(-1),
});

// メモリ内でイベント一覧を管理する（初期値はダミーイベント＋確認用の固定イベント）
export const mockEvents: MockEvent[] = [
  ...createInitialDummyEvents(),
  createDeadlinePassedEvent(),
  createOngoingEvent(),
  createOngoingDeadlinePassedEvent(),
];

const createDefaultMockEventDetail = (
  event: MockEvent,
  index: number,
): MockEventDetail => ({
  ...event,
  organizerName: event.profile.displayName,
  organizerAvatarUrl: event.profile.avatarUrl,
  description: `詳細情報です。自然観察を楽しみましょう。`,
  capacity: 30,
  cancelDeadline: buildCancelDeadline(event, index),
  // externalUrl は参加申し込みボタンの挙動分岐確認用。偶数番目のイベントのみ設定し、
  // 未設定時（null・空文字相当）にモーダルが開く従来挙動もローカルで確認できるようにする。
  externalUrl: index % 2 === 0 ? "https://example.com/event" : undefined,
  costs: [
    { category: "大人", cost: 1000 },
    { category: "子ども", cost: 500 },
  ],
  items: [
    { item: "飲み物", isRequired: true },
    { item: "帽子", isRequired: false },
  ],
  // tags フィールドは index % 5 === 0 のとき JSON に含めない(undefined として返却)。
  // EventTagList のオプショナル props フォールバック動作を end-to-end で検証できるようにしている。
  ...(index % 5 === 0 ? {} : { tags: pickSampleTags(index) }),
  imageObjectKeys: [
    `https://picsum.photos/1200/600?random=${index * 3 + 1}`,
    `https://picsum.photos/1200/600?random=${index * 3 + 2}`,
    `https://picsum.photos/1200/600?random=${index * 3 + 3}`,
  ],
  imageUrls: [
    `https://picsum.photos/1200/600?random=${index * 3 + 1}`,
    `https://picsum.photos/1200/600?random=${index * 3 + 2}`,
    `https://picsum.photos/1200/600?random=${index * 3 + 3}`,
  ],
  imageFilenames: ["観察風景1.jpg", "観察風景2.jpg", "観察風景3.jpg"],
  pdfObjectKeys: [
    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  ],
  pdfUrls: [
    "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
  ],
  pdfFilenames: ["サンプル資料.pdf"],
  // 5件に1件（index % 5 === 2）はレポートなしにし、詳細ページの「レポートなし」表示と
  // 一覧カードの「活動レポートあり」ラベルの出し分けをローカルで確認できるようにしている。
  // 一覧の hasReport はこの reports の有無から算出される（getPagedEvents）。
  ...(index % 5 === 2
    ? {}
    : {
        reports: [
          {
            id: `report-${event.id}-1`,
            createdAt: new Date(
              Date.UTC(2026, 5, 18 + index, 10, 30),
            ).toISOString(),
            authorName: event.profile.displayName,
            authorAvatarUrl: event.profile.avatarUrl,
            content:
              "本日の観察記録です。参加者同士で花や昆虫の名前を確認し、自然の大切さを話し合いました。",
            externalUrl:
              index % 2 === 0
                ? `https://example.com/reports/${event.id}`
                : undefined,
            imageUrls: [
              `https://picsum.photos/600/400?random=${index * 5 + 1}`,
              `https://picsum.photos/600/400?random=${index * 5 + 2}`,
            ],
            pdfUrls: [
              "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
            ],
          },
        ],
      }),
});

// 参加取り消し期限(RFC3339)を算出する。
// 基本は開催日当日の 23:59(JST)を期限とするが、「申し込み内容モーダル」で
// 期限切れ表示を確認できるよう、1件だけ明らかに過去の日時を固定で設定する
// (index === 1 のイベント。id: 00000000-0000-4000-8000-000000000002)。
const buildCancelDeadline = (
  event: MockEvent,
  index: number,
): string | null => {
  // 期限切れ確認用の固定イベントだけは、実 API と同じく cancelDeadline を返さない。
  // 期限は applicationDeadline だけで表現され、その状態での画面挙動を確認できる。
  if (event.id === DEADLINE_PASSED_EVENT_ID) {
    return null;
  }
  if (index === 1) {
    return "2024-01-01T23:59:59+09:00";
  }
  const eventDateOnly = event.eventDate.slice(0, 10); // "YYYY-MM-DD" を取り出す
  return `${eventDateOnly}T23:59:59+09:00`;
};

export const mockEventDetails = new Map<string, MockEventDetail>(
  mockEvents.map((event, index) => [
    event.id,
    createDefaultMockEventDetail(event, index),
  ]),
);

// 参加者向けUIの状態確認用に、一部の既存イベントに初期参加者をシードする。
seedEventMembers(toUuid(100), 30); // 満員
seedEventMembers(toUuid(99), 24); // 残りわずか
seedEventMembers(toUuid(98), 15); // 余裕あり
seedEventMembers(toUuid(97), 0); // 参加者なし

// 期限切れ確認用イベントには、モックユーザー自身の申し込みをシードする。
// 申込期限より前（3日前）に申し込んだ状態とし、
// サインイン直後から「申し込み済み」→ 期限を過ぎた申し込み内容モーダルへ進める。
seedMyParticipation(DEADLINE_PASSED_EVENT_ID, {
  appliedAt: DEADLINE_PASSED_APPLIED_AT,
  participants: [
    { category: "大人", headCount: 2 },
    { category: "子ども", headCount: 1 },
  ],
});

// 検索対象フィールドを収集する。
// 検索対象: title / location / profile.displayName(主催者) /
//           description / organizerName(主催者) / items(イベントアイテム)
// 一覧 API が返す MockEvent には description / items / organizerName が無いため、
// 詳細モック（mockEventDetails）を参照して検索対象を拡張する。
const collectSearchTargets = (event: MockEvent): string[] => {
  const haystacks: string[] = [
    event.title,
    event.location,
    event.profile.displayName,
  ];
  const detail = mockEventDetails.get(event.id);
  if (detail) {
    if (typeof detail.description === "string") {
      haystacks.push(detail.description);
    }
    if (typeof detail.organizerName === "string") {
      haystacks.push(detail.organizerName);
    }
    if (Array.isArray(detail.items)) {
      for (const entry of detail.items) {
        if (typeof entry?.item === "string") {
          haystacks.push(entry.item);
        }
      }
    }
    if (Array.isArray(detail.tags)) {
      for (const tag of detail.tags) {
        if (typeof tag?.name === "string") {
          haystacks.push(tag.name);
        }
      }
    }
  }
  return haystacks;
};

// 検索時の文字列正規化。
// swagger 仕様に基づき NFKC 正規化で半角/全角を同一視し、
// さらに大文字小文字も無視する（toLowerCase）。
// 例: "１０" ↔ "10", "ＡＢ" ↔ "AB", "ｶﾅ" ↔ "カナ"
const normalizeForKeywordSearch = (value: string): string =>
  value.normalize("NFKC").toLowerCase();

// matchesAllKeywords は、event が keywords の全てを（AND 検索として）
// いずれかの検索対象フィールドに部分一致で含むかを判定する。
// 照合は NFKC 正規化＋大文字小文字無視で行う。
const matchesAllKeywords = (event: MockEvent, keywords: string[]): boolean => {
  if (keywords.length === 0) return true;
  const haystacks = collectSearchTargets(event).map((value) =>
    normalizeForKeywordSearch(value),
  );
  // キーワードは最大10語なので先に一度だけ正規化してから照合する
  const normalizedKeywords = keywords.map((keyword) =>
    normalizeForKeywordSearch(keyword),
  );
  return normalizedKeywords.every((keyword) =>
    haystacks.some((value) => value.includes(keyword)),
  );
};

// 開催状況フィルタ用に、現在時刻と eventDate/endDate から該当状況かを判定する。
const matchesStatus = (event: MockEvent, status: string): boolean => {
  const now = Date.now();
  const start = Date.parse(event.eventDate);
  const end = Date.parse(event.endDate || event.eventDate);
  switch (status) {
    case "upcoming":
      return start > now;
    case "ongoing":
      return start <= now && now <= end;
    case "ended":
      return end < now;
    default:
      return false;
  }
};

// 詳細モックの reports の有無から、レポートが投稿されたイベントかを返す。
// 一覧の hasReport と hasReport=true の絞り込みで同じ定義を使い、両者が食い違わないようにする。
const hasReports = (event: MockEvent): boolean =>
  (mockEventDetails.get(event.id)?.reports?.length ?? 0) > 0;

// getPagedEvents関数は、指定されたURLのクエリパラメータに基づいて、イベントデータをページングして返す関数です。
export const getPagedEvents = (url: URL): MockEventListResponse => {
  // クエリパラメータからlimit, offset, sort, orderを取得し、適切な値に正規化する
  const limit = Math.max(
    1,
    Math.min(100, Number(url.searchParams.get("limit") ?? "15") || 15),
  );
  const offset = Math.max(
    0,
    Number(url.searchParams.get("offset") ?? "0") || 0,
  );
  const sort =
    url.searchParams.get("sort") === "event_date" ? "event_date" : "created_at";
  const order = url.searchParams.get("order") === "asc" ? "asc" : "desc";

  // 同名の q パラメータが複数ある場合は getAll で配列として取り出し、
  // 1件の場合も同じ配列相当の形で扱う。空キーワードは除外する。
  // swagger 仕様に基づき最大10語までとし、超過分は切り捨てる。
  const keywords = url.searchParams
    .getAll("q")
    .map((value) => value.trim())
    .filter((value) => value.length > 0)
    .slice(0, 10);

  // tagId クエリパラメータの処理。
  // 空値は無視し、UUID形式でない値または21件以上の指定は 400 エラーを返す。
  const rawTagIds = url.searchParams
    .getAll("tagId")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
  if (rawTagIds.length > 20) {
    return {
      events: [],
      limit,
      offset,
      totalCount: 0,
      error: {
        code: "invalid_request",
        message: "リクエストボディが不正です",
      },
    };
  }
  const invalidTagId = rawTagIds.find((id) => !isValidUuid(id));
  if (invalidTagId) {
    return {
      events: [],
      limit,
      offset,
      totalCount: 0,
      error: {
        code: "invalid_request",
        message: "リクエストボディが不正です",
      },
    };
  }

  // status クエリパラメータの処理。
  // 空値は無視し、許容値(upcoming / ongoing / ended)以外は 400 エラーを返す。
  // 重複は除去し、定義順(upcoming -> ongoing -> ended)へ並べ替える。
  const VALID_STATUSES = ["upcoming", "ongoing", "ended"];
  const rawStatuses = url.searchParams
    .getAll("status")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
  const invalidStatus = rawStatuses.find(
    (status) => !VALID_STATUSES.includes(status),
  );
  if (invalidStatus) {
    return {
      events: [],
      limit,
      offset,
      totalCount: 0,
      error: {
        code: "invalid_request",
        message: "開催状況(status)の値が不正です",
      },
    };
  }
  const statuses = VALID_STATUSES.filter((status) =>
    rawStatuses.includes(status),
  );

  // location クエリパラメータの処理。
  // 空値は無視し、1要素255文字超過・重複除去後201件以上は 400 エラーを返す。
  // 重複は NFKC 正規化＋小文字化した値で判定し、SQL へ渡すのは最初に現れた入力値を使う。
  const rawLocations = url.searchParams
    .getAll("location")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);

  const overLengthLocation = rawLocations.find((value) => value.length > 255);
  if (overLengthLocation) {
    return {
      events: [],
      limit,
      offset,
      totalCount: 0,
      error: {
        code: "invalid_request",
        message: "地域(location)に255文字を超える指定はできません",
      },
    };
  }

  const seenLocations = new Set<string>();
  const locations: string[] = [];
  for (const raw of rawLocations) {
    // 重複は NFKC 正規化＋小文字化した値で判定し、SQL へ渡すのは最初に現れた入力値を使う。
    const key = normalizeForKeywordSearch(raw);
    if (seenLocations.has(key)) {
      continue;
    }
    seenLocations.add(key);
    locations.push(raw);
  }
  if (locations.length > 200) {
    return {
      events: [],
      limit,
      offset,
      totalCount: 0,
      error: {
        code: "invalid_request",
        message: "地域(location)は200件以内で指定してください",
      },
    };
  }

  // hasReport クエリパラメータの処理。
  // 空値は未指定として無視し、前後の空白を除いて true と完全一致しない値は 400 エラーを返す。
  // 重複指定もすべての値を検証する（status / location と同じく getAll で取り出す）。
  const rawHasReports = url.searchParams
    .getAll("hasReport")
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
  if (rawHasReports.some((value) => value !== "true")) {
    return {
      events: [],
      limit,
      offset,
      totalCount: 0,
      error: {
        code: "invalid_request",
        message: "hasReport には true のみ指定できます",
      },
    };
  }
  const hasReport = rawHasReports.length > 0;

  // キャンセル済みイベントは除外しない（バックエンド仕様: status は開催状況=時間軸のみを
  // 表し、キャンセル済みイベントも各 status に混在するため、クライアントは cancelledAt で判別する）。

  // 検索キーワードで絞り込む
  const keywordFiltered = keywords.length
    ? mockEvents.filter((event) => matchesAllKeywords(event, keywords))
    : mockEvents;

  // タグIDで絞り込む（OR 検索）。q と同時指定の場合は AND になる。
  const filteredEvents = rawTagIds.length
    ? keywordFiltered.filter((event) =>
        rawTagIds.some((tagId) =>
          (event.tags ?? []).some((tag) => tag.id === tagId),
        ),
      )
    : keywordFiltered;

  // 開催状況で絞り込む（OR 検索）。q / tagId と同時指定の場合は AND になる。
  const statusFilteredEvents = statuses.length
    ? filteredEvents.filter((event) =>
        statuses.some((status) => matchesStatus(event, status)),
      )
    : filteredEvents;

  // location で絞り込む（OR 検索。events.location への部分一致）。
  // q / tagId / status と同時指定の場合は AND になる。
  const locationFiltered = locations.length
    ? statusFilteredEvents.filter((event) =>
        locations.some((location) =>
          normalizeForKeywordSearch(event.location).includes(
            normalizeForKeywordSearch(location),
          ),
        ),
      )
    : statusFilteredEvents;

  // レポートが投稿されたイベントだけに絞り込む。q / tagId / status / location と同時指定の場合は AND になる。
  // 一覧 API が返す MockEvent にはレポートが無いため、詳細モック（mockEventDetails）を参照する。
  const reportFiltered = hasReport
    ? locationFiltered.filter(hasReports)
    : locationFiltered;

  // イベントデータをソートする
  const sortedEvents = [...reportFiltered].sort((left, right) => {
    const leftValue = sort === "event_date" ? left.eventDate : left.createdAt;
    const rightValue =
      sort === "event_date" ? right.eventDate : right.createdAt;
    const leftTime = Date.parse(leftValue);
    const rightTime = Date.parse(rightValue);

    // 両方の値が有効な日付の場合は、日付の差を返す
    if (Number.isFinite(leftTime) && Number.isFinite(rightTime)) {
      return leftTime - rightTime;
    }

    // パースできない場合は文字列比較にフォールバック
    return leftValue.localeCompare(rightValue);
  });

  // ソート順に応じてイベントデータを正規化し、指定された範囲のイベントを取得する
  const normalizedEvents =
    order === "asc" ? sortedEvents : sortedEvents.reverse();
  const events = normalizedEvents.slice(offset, offset + limit);

  // hasReport は詳細モックの reports の有無から算出する。
  // レポートは作成後に投稿されるデータのため、単一の情報源（詳細モック）から派生させて
  // 一覧と詳細の整合を保つ。実 API と同じく false のときも省略しない（ADR-0057）。
  const eventsWithHasReport: MockEventListItem[] = events.map((event) => ({
    ...event,
    hasReport: hasReports(event),
  }));

  return {
    events: eventsWithHasReport,
    limit,
    offset,
    totalCount: reportFiltered.length,
  };
};
