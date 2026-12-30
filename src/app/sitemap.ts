import { SITE_URL } from "@/constants/config";
import { ROUTES } from "@/constants/routes";
import { fetchWithDataCache } from "@/lib/dataCache";
import { getSitemapEvents } from "@/services/event";
import type { MetadataRoute } from "next";

// ビルド時のプリレンダリングを避け、リクエストごとに描画する。
// revalidate だとビルド時に API を呼ぶため、API URL が空の CI でビルドが失敗する。
export const dynamic = "force-dynamic";

// sitemap 1 ファイルあたりの URL 数の上限（プロトコル仕様）。
const MAX_SITEMAP_URLS = 50_000;

// API の応答の Cache-Control（max-age=3600）に合わせる。
const EVENTS_FRESH_SECONDS = 60 * 60;
// API が失敗し続けても、この期間は前回の内容を返す。
const EVENTS_RETAIN_SECONDS = 7 * 24 * 60 * 60;
// API の制限は平均 1 回/分のため、失敗したら少なくとも 1 分は空ける。
const EVENTS_RETRY_SECONDS = 60;

const STATIC_PATHS = [
  ROUTES.ABOUT,
  ROUTES.ABOUT_TEAM,
  ROUTES.ORGANIZER,
  ROUTES.GUIDELINE,
  ROUTES.FAQ,
  ROUTES.EVENT_LIST,
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // API には同一 IP あたりの回数制限があるため、取得結果をキャッシュする（#537）。
  // 失敗時は前回の内容を使う。それもなければ例外を伝播させ、部分的な sitemap を返さず 500 にする。
  const events = await fetchWithDataCache({
    // 本番と検証環境は同じゾーンにあるため、接続先の API でキーを分ける。
    // 保存する SitemapEventsResponse の形を変えるときは v1 を上げる。
    key: `${process.env.NEXT_PUBLIC_API_BASE_URL ?? ""}/api/v1/sitemap/events#v1`,
    freshSeconds: EVENTS_FRESH_SECONDS,
    retainSeconds: EVENTS_RETAIN_SECONDS,
    retrySeconds: EVENTS_RETRY_SECONDS,
    fetcher: getSitemapEvents,
  });

  // API は updatedAt の降順で返すため、先頭を残して古いものから落とす。
  const limitedEvents = events.slice(0, MAX_SITEMAP_URLS - STATIC_PATHS.length);

  return [
    ...STATIC_PATHS.map((path) => ({ url: `${SITE_URL}${path}` })),
    ...limitedEvents.map((event) => ({
      url: `${SITE_URL}/event/${encodeURIComponent(event.id)}`,
      lastModified: event.updatedAt,
    })),
  ];
}
