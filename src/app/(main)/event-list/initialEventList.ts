import {
  EVENT_LIST_DEFAULT_SORT,
  EVENT_LIST_PAGE_SIZE,
} from "@/constants/config";
import { fetchWithDataCache } from "@/lib/dataCache";
import { fetchEventList } from "@/services/event";
import type { EventListResponse } from "@/types/event";
import {
  type EventListView,
  getEventListOrder,
  toEventListView,
} from "@/utils/eventListView";

// API が応答しないとき、ページの表示を待たせる上限。過ぎたらブラウザでの取得に任せる。
const TIMEOUT_MS = 5_000;

const FRESH_SECONDS = 60;
// API が失敗し続けても、この期間は前回の内容を使う。
const RETAIN_SECONDS = 60 * 60;
const RETRY_SECONDS = 30;

const fetchFirstPage = async (): Promise<EventListResponse> => {
  const data = await fetchEventList(
    {
      sort: EVENT_LIST_DEFAULT_SORT,
      order: getEventListOrder(EVENT_LIST_DEFAULT_SORT),
      limit: EVENT_LIST_PAGE_SIZE,
      offset: 0,
    },
    // 結果を全員で使い回すため、認証情報は付けない。
    { auth: false, signal: AbortSignal.timeout(TIMEOUT_MS) },
  );
  // 200 でも形の違う応答は失敗として扱い、キャッシュに保存させない。
  if (!Array.isArray(data?.events) || typeof data.totalCount !== "number") {
    throw new Error("イベント一覧の応答の形が正しくありません");
  }
  return data;
};

// 一覧の初期条件の 1 ページ目をサーバーで取得する（ADR-0009）。
// 取得できず前回の内容もなければ null を返す。その場合はブラウザが取得する。
export async function loadInitialEventList(): Promise<EventListView | null> {
  try {
    const data = await fetchWithDataCache({
      // 本番と検証環境は同じゾーンにあるため、接続先の API でキーを分ける。
      // 取得条件か、保存する EventListResponse の形を変えるときは v1 を上げる。
      key: `${process.env.NEXT_PUBLIC_API_BASE_URL ?? ""}/api/v1/events#first-page-v1`,
      freshSeconds: FRESH_SECONDS,
      retainSeconds: RETAIN_SECONDS,
      retrySeconds: RETRY_SECONDS,
      fetcher: fetchFirstPage,
    });
    // 開催状況と並び順は現在時刻で変わるため、保存した内容からも毎回計算する。
    return toEventListView(data, EVENT_LIST_DEFAULT_SORT, Date.now());
  } catch (error) {
    console.error("イベント一覧のサーバーでの取得に失敗しました", error);
    return null;
  }
}
