import { DAYS_BEFORE_DEADLINE } from "@/constants/config";
import { isDeadlinePassed } from "@/utils/participation";

// Asia/Tokyo は UTC+9 固定（夏時間なし）。
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;
const JST_DATE_FORMATTER = new Intl.DateTimeFormat("ja-JP", {
  timeZone: "Asia/Tokyo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// Asia/Tokyo における日付（年・月・日）を返す。
const getJstDateParts = (date: Date): [number, number, number] => {
  const [year, month, day] = JST_DATE_FORMATTER.format(date)
    .split("/")
    .map(Number);
  return [year, month, day];
};

// 開催状況の判定に使う日時。
type EventStatusSource = {
  // 開催日時(RFC3339)。
  eventDate: string;
  // 終了日時(RFC3339)。省略時は eventDate を終了日時とみなす。
  endDate?: string;
  // 申込期限(RFC3339)。未設定(null/undefined)の場合は締切なしとして扱い、
  // 「期限間近」「受付終了」「開催中」のいずれにもならない。
  applicationDeadline?: string | null;
  // 判定の基準時刻(epoch ms)。省略時は現在時刻。
  // SSR とハイドレーションで同じ表示になるよう、ページ側から描画時刻を渡す。
  now?: number;
};

// 日時だけから判定できる開催状況。
// "open"(受付中) / "few_left"(期限間近) / "ended_registration"(受付終了) /
// "ongoing"(開催中) / "closed"(開催終了)
//
// "ongoing" は、一覧の絞り込み（src/types/event.ts の EventListStatus の "ongoing"）とは
// 基準が異なる。絞り込みは申込期限を問わず開始済み・未終了のイベントを指すが、
// バッジの "ongoing" は「開始済み・未終了かつ申込期限切れ」のイベントだけを指す。
// 開始済み・未終了でも申込期限内なら、申し込みを受け付けているため "few_left" / "open" になる。
export type ResolvedEventStatus =
  | "open"
  | "few_left"
  | "ended_registration"
  | "ongoing"
  | "closed";

// 各開催状況で参加申し込みを締め切るかどうか。
// Set ではなく Record で定義するのは、ResolvedEventStatus にステータスを追加したとき、
// ここへの指定漏れを型エラーとして検出できるようにするため。
const RECEPTION_CLOSED_BY_STATUS: Record<ResolvedEventStatus, boolean> = {
  open: false,
  few_left: false,
  ended_registration: true,
  ongoing: true,
  closed: true,
};

// 参加申し込みを締め切る開催状況かどうかを返す。
// ステータスバッジと同じ resolveEventStatus の結果を渡して使うため、
// バッジと申し込みボタンの判定基準が食い違わない。
export function isReceptionClosed(status: ResolvedEventStatus): boolean {
  return RECEPTION_CLOSED_BY_STATUS[status];
}

// イベントカードに「活動レポートあり」ラベルを出すかどうかを返す（#502）。
// 新旧どちらのカードでも同じ条件で状態ラベルと出し分けるため、判定をここに集約する。
// 条件を変えるとき（例: 取りやめ済みイベントの扱いや ended_registration への拡張）は、
// この関数を変えるだけで新旧のカードがそろって変わる。
export function shouldShowReportLabel(
  status: ResolvedEventStatus,
  hasReport: boolean,
): boolean {
  return status === "closed" && hasReport;
}

// 指定した日時が今日から7日以内（未来）かを、Asia/Tokyo の日付ベースで判定する。
//
// 例: 今日が 8/22 の場合、8/29 23:59:59 JST までを「7日以内」とみなす。
// 時間単位ではなく日付単位で上限を切るため、8/22 09:00 時点で 8/29 23:00 の日時も
// 7日以内として扱われる（diffMs が 7*24h を超えても日付が7日後までなら許容）。
function isDateWithinOneWeek(dateStr: string, now: number): boolean {
  const target = new Date(dateStr);

  if (target.getTime() <= now) return false;

  // Asia/Tokyo における現在の日付（年・月・日）を取得する。
  const [y, m, d] = getJstDateParts(new Date(now));

  // 7日後の 23:59:59.999 JST (= 14:59:59.999 UTC) を上限とする。
  const deadlineEnd = new Date(
    Date.UTC(y, m - 1, d + DAYS_BEFORE_DEADLINE, 14, 59, 59, 999),
  );

  return target.getTime() <= deadlineEnd.getTime();
}

// 申込期限が「期限間近」に切り替わる時刻（申込期限の7日前の JST 00:00）を返す。
// useDeadlineRefresh に渡して、ページを開いたまま日付を跨いでも表示を更新できるようにする。
export function getFewLeftStartAt(
  applicationDeadline: string | null | undefined,
): string | null {
  if (!applicationDeadline) return null;

  const target = new Date(applicationDeadline);

  if (Number.isNaN(target.getTime())) return null;

  const [year, month, day] = getJstDateParts(target);
  const boundary =
    Date.UTC(year, month - 1, day - DAYS_BEFORE_DEADLINE) - JST_OFFSET_MS;

  return new Date(boundary).toISOString();
}

// イベントの開催状況を判定する共通ルール。
//
// 終了日時を過ぎていれば「開催終了」、それ以外で申込期限を過ぎていれば
// 「開催中」（開始済みの場合）または「受付終了」（開始前の場合）とする。
// さらにそれ以外で申込期限が1週間以内なら「期限間近」、残りは「受付中」とみなす。
// 開始済みで未終了のイベントでも、申込期限を過ぎていなければ申し込みを受け付けているため、
// 「開催中」とはせず「期限間近」「受付中」のまま表示する。
//
// 「期限間近」「受付終了」はどちらも申込期限(applicationDeadline)を基準にしており、
// 期限までの1週間が「期限間近」、期限を過ぎたら「受付終了」（開催中なら「開催中」）と
// 連続して切り替わる。
// 申込期限が未設定のイベントは締切がないため、開催終了までどれにもならない。
//
// endDate はイベント一覧 API のレスポンスにも含まれる。省略される呼び出しでは
// eventDate 基準の判定にフォールバックする
// （API 側も作成時に endDate が省略された場合は eventDate と同値を補完する）。
export function resolveEventStatus({
  eventDate,
  endDate,
  applicationDeadline,
  now = Date.now(),
}: Readonly<EventStatusSource>): ResolvedEventStatus {
  // 終了・開始・申込期限のすべてを同じ基準時刻で判定する。
  // SSR とハイドレーションで同じ結果になるよう、呼び出し側から描画時刻を渡せる。
  const closesAt = new Date(endDate || eventDate);
  if (closesAt.getTime() < now) {
    return "closed";
  }
  // 申込期限を過ぎていればもう申し込めない。開始前なら「受付終了」を伝え、
  // すでに開始していれば申し込めない事実より「いま開催している」ことを優先して伝える。
  if (isDeadlinePassed(applicationDeadline, now)) {
    return new Date(eventDate).getTime() <= now
      ? "ongoing"
      : "ended_registration";
  }
  if (applicationDeadline && isDateWithinOneWeek(applicationDeadline, now)) {
    return "few_left";
  }
  return "open";
}
