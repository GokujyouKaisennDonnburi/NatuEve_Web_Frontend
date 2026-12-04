// biome-ignore-all lint/a11y/noRedundantRoles: スマホでは表を block・flex で組むため、ブラウザによっては表の役割が外れる。表・行・見出し・セルの役割を明示して読み上げを保つ。
// biome-ignore-all lint/a11y/useSemanticElements: 上と同じ理由で tr に role="row" を付けている（要素は既に tr）。
import { GlobalUserAvatar } from "@/components/molecules/GlobalUserAvatar";
import { SurfaceCard } from "@/components/molecules/SurfaceCard";
import { EventItemList } from "@/components/molecules/event-detail/EventItemList";
import { EVENT_DETAIL_INFO_SECTION_LABEL } from "@/components/molecules/event-detail/eventDetailTocSections";
import { CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatFullDateTime } from "@/utils/date";
import { formatEventCost } from "@/utils/format";
import Link from "next/link";
import type { EventDetailType } from "./types";

// イベント情報表コンポーネントのプロパティ型定義
type EventInfoTableProps = {
  event: Pick<
    EventDetailType,
    | "organizerName"
    | "organizerAvatarUrl"
    | "profile"
    | "eventDate"
    | "endDate"
    | "applicationDeadline"
    | "location"
    | "externalUrl"
    | "costs"
    | "items"
    | "capacity"
  >;
  // 主催者欄のアイコンと名前のリンク先（主催者のプロフィール、本人ならマイページ）。
  // 未指定（主催者の ID が無い過去のデータや、投稿画面のプレビュー）のときはリンクにしない。
  organizerHref?: string;
};

// 行・見出しセル・値のセルの見た目。
// スマホ幅は値の列が狭くなりすぎないよう、見出し列を 96px に絞り余白も詰める（デザイン案③-2 のスマホ版）。
// 持ち物だけはスマホで見出しと値を縦に積んで全幅に出すため、スマホでは表を flex の行で組み、
// 行ごとに並べ方を変えられるようにする（PC は通常の表に戻す）。
// 見出し列は項目名（最長4文字）に対して広すぎないよう、PC でも 128px にとどめる。
const ROW_CLASS = "flex sm:table-row";
const TH_CLASS =
  "w-24 shrink-0 border-t border-slate-200 bg-(--surface-muted) px-3 py-3.5 text-left align-top text-sm font-semibold text-slate-700 sm:w-32 sm:p-4";
const TD_CLASS =
  "min-w-0 flex-1 border-t border-l border-slate-200 bg-white px-3 py-3.5 text-slate-800 sm:p-4";

// イベント情報表コンポーネント
export function EventInfoTable({
  event,
  organizerHref,
}: Readonly<EventInfoTableProps>) {
  const organizerName = event.profile?.displayName ?? event.organizerName;
  const organizerAvatarUrl =
    event.profile?.avatarUrl ?? event.organizerAvatarUrl;

  return (
    <SurfaceCard>
      <CardContent>
        <h2 className="section-title">{EVENT_DETAIL_INFO_SECTION_LABEL}</h2>
        <div className="overflow-x-auto">
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            {/* スマホで table / tr の表示を block・flex に変えると、ブラウザによっては表として
                読み上げられなくなるため、表・行・見出し・セルの役割を明示しておく */}
            <table
              role="table"
              className="block w-full border-separate border-spacing-0 text-sm sm:table"
            >
              <tbody role="rowgroup" className="block sm:table-row-group">
                {/* 主催者 */}
                <tr role="row" className={ROW_CLASS}>
                  <th role="rowheader" className={TH_CLASS}>
                    主催者
                  </th>
                  <td role="cell" className={cn(TD_CLASS, "py-2.5 sm:py-3")}>
                    {organizerHref ? (
                      <Link
                        href={organizerHref}
                        className="group flex w-fit items-center gap-2 transition-opacity hover:opacity-80"
                      >
                        <GlobalUserAvatar
                          name={organizerName}
                          iconUrl={organizerAvatarUrl}
                          className="h-8 w-8 border-slate-300 transition-all group-hover:ring-2 group-hover:ring-emerald-100"
                        />
                        <span className="text-sm font-bold text-slate-800 transition-colors group-hover:text-(--brand-green-text)">
                          {organizerName ?? "未設定"}
                        </span>
                      </Link>
                    ) : (
                      <div className="flex w-fit items-center gap-2">
                        <GlobalUserAvatar
                          name={organizerName}
                          iconUrl={organizerAvatarUrl}
                          className="h-8 w-8 border-slate-300"
                        />
                        <span className="text-sm font-bold text-slate-800">
                          {organizerName ?? "未設定"}
                        </span>
                      </div>
                    )}
                  </td>
                </tr>

                {/* 開催日時 */}
                <tr role="row" className={ROW_CLASS}>
                  <th role="rowheader" className={TH_CLASS}>
                    開催日時
                  </th>
                  <td role="cell" className={TD_CLASS}>
                    {formatFullDateTime(event.eventDate)}
                  </td>
                </tr>

                {/* 終了日時 */}
                <tr role="row" className={ROW_CLASS}>
                  <th role="rowheader" className={TH_CLASS}>
                    終了日時
                  </th>
                  <td role="cell" className={TD_CLASS}>
                    {formatFullDateTime(event.endDate)}
                  </td>
                </tr>

                {/* 申込期限 */}
                <tr role="row" className={ROW_CLASS}>
                  <th role="rowheader" className={TH_CLASS}>
                    申込期限
                  </th>
                  <td role="cell" className={TD_CLASS}>
                    {/* 締切なしのイベントは applicationDeadline が空のため「なし」を表示する */}
                    {event.applicationDeadline
                      ? formatFullDateTime(event.applicationDeadline)
                      : "なし"}
                  </td>
                </tr>

                {/* 開催場所 */}
                <tr role="row" className={ROW_CLASS}>
                  <th role="rowheader" className={TH_CLASS}>
                    開催場所
                  </th>
                  <td role="cell" className={TD_CLASS}>
                    {event.location}
                  </td>
                </tr>

                {/* 参加費 */}
                <tr role="row" className={ROW_CLASS}>
                  <th role="rowheader" className={TH_CLASS}>
                    参加費
                  </th>
                  <td role="cell" className={TD_CLASS}>
                    {event.costs.length > 0 ? (
                      // 複数の参加費は1行ずつ縦に並べる
                      <ul className="space-y-1">
                        {event.costs.map((cost) => (
                          <li key={`${cost.category}-${cost.cost}`}>
                            {formatEventCost(cost)}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "無料"
                    )}
                  </td>
                </tr>

                {/* 定員 */}
                <tr role="row" className={ROW_CLASS}>
                  <th role="rowheader" className={TH_CLASS}>
                    定員
                  </th>
                  <td role="cell" className={TD_CLASS}>
                    {/* capacity は契約上 number だが、未設定（null/undefined）のデータが届いても
                        「undefined名」と表示しないよう、0 と合わせて定員なしとして扱う */}
                    {event.capacity == null || event.capacity === 0
                      ? "定員なし"
                      : `${event.capacity}名`}
                  </td>
                </tr>
                {/* 持ち物。件数が多く文が長くなりやすいため最後に置き、スマホでは見出しの下に全幅で出す */}
                <tr role="row" className={cn(ROW_CLASS, "flex-col")}>
                  <th role="rowheader" className={cn(TH_CLASS, "w-full")}>
                    持ち物
                  </th>
                  <td
                    role="cell"
                    className={cn(TD_CLASS, "border-l-0 sm:border-l")}
                  >
                    {event.items && event.items.length > 0 ? (
                      <EventItemList items={event.items} />
                    ) : (
                      "なし"
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </CardContent>
    </SurfaceCard>
  );
}
