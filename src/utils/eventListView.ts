import type {
  EventItem,
  EventListResponse,
  EventListSort,
} from "@/types/event";
import { resolveEventStatus } from "@/utils/eventStatus";

// 一覧画面に表示する内容。サーバーで描画するときは、ブラウザに渡す初期データにもなる。
export type EventListView = {
  events: EventItem[];
  totalCount: number;
};

export const getEventListOrder = (sortBy: EventListSort): "asc" | "desc" =>
  sortBy === "event_date" ? "asc" : "desc";

// 一覧 API の応答を画面用に変換する。サーバーとブラウザで同じ表示にするため、両方から使う。
// now は開催状況と並び順の判定に使う基準時刻(epoch ms)。
export function toEventListView(
  data: EventListResponse,
  sortBy: EventListSort,
  now: number,
): EventListView {
  const visibleApiEvents = data.events.filter(
    (apiEvent) => apiEvent.cancelledAt == null,
  );

  const events: EventItem[] = visibleApiEvents.map((apiEvent) => ({
    id: apiEvent.id,
    title: apiEvent.title,
    location: apiEvent.location,
    eventDate: apiEvent.eventDate,
    endDate: apiEvent.endDate,
    profileId: apiEvent.profileId,
    hostName: apiEvent.profile?.displayName ?? "名無しのゲンゴロウ",
    hostAvatarUrl: apiEvent.profile?.avatarUrl ?? "",
    tags: apiEvent.tags,
    status: resolveEventStatus({
      eventDate: apiEvent.eventDate,
      endDate: apiEvent.endDate,
      applicationDeadline: apiEvent.applicationDeadline,
      now,
    }),
    thumbnailUrl: apiEvent.thumbnailUrl ?? null,
    hasReport: apiEvent.hasReport,
  }));

  // 「開催日が近い順」では、API が返した現在ページのイベントを、
  // 終了日が過ぎていないイベント → 終了済みイベントの順に、
  // それぞれ開催日時の昇順で並べ替えて表示する。
  // 実 API は終了済みを開催日昇順に混在して返すため、フロント側で並べ替える。
  // ページングされた現在ページ内での並べ替えのため、ページをまたいだ
  // 順序までは保証されない点に注意。
  if (sortBy === "event_date") {
    events.sort((left, right) => {
      const leftEnded = Date.parse(left.endDate || left.eventDate) < now;
      const rightEnded = Date.parse(right.endDate || right.eventDate) < now;
      if (leftEnded !== rightEnded) {
        return leftEnded ? 1 : -1;
      }
      return Date.parse(left.eventDate) - Date.parse(right.eventDate);
    });
  }

  return {
    events,
    totalCount:
      data.totalCount - (data.events.length - visibleApiEvents.length),
  };
}
