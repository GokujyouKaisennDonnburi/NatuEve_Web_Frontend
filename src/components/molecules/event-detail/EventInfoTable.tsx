import { EventItemBadge } from "@/components/molecules/EventItemBadge";
import { GlobalUserAvatar } from "@/components/molecules/GlobalUserAvatar";
import { SurfaceCard } from "@/components/molecules/SurfaceCard";
import { EVENT_DETAIL_INFO_SECTION_LABEL } from "@/components/molecules/event-detail/eventDetailTocSections";
import { CardContent } from "@/components/ui/card";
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
            <table className="w-full border-separate border-spacing-0 text-sm">
              <tbody>
                {/* 主催者 */}
                <tr>
                  <th className="w-44 border-t border-slate-200 py-4 px-4 text-left align-top bg-(--surface-muted) text-sm font-semibold text-slate-700">
                    主催者
                  </th>
                  <td className="border-l border-t border-slate-200 bg-white px-4 py-3 text-slate-800">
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
                <tr>
                  <th className="w-44 border-t border-slate-200 py-4 px-4 text-left align-top bg-(--surface-muted) text-sm font-semibold text-slate-700">
                    開催日時
                  </th>
                  <td className="border-l border-t border-slate-200 bg-white px-4 py-4 text-slate-800">
                    {formatFullDateTime(event.eventDate)}
                  </td>
                </tr>

                {/* 終了日時 */}
                <tr>
                  <th className="w-44 border-t border-slate-200 py-4 px-4 text-left align-top bg-(--surface-muted) text-sm font-semibold text-slate-700">
                    終了日時
                  </th>
                  <td className="border-l border-t border-slate-200 bg-white px-4 py-4 text-slate-800">
                    {formatFullDateTime(event.endDate)}
                  </td>
                </tr>

                {/* 申込期限 */}
                <tr>
                  <th className="w-44 border-t border-slate-200 py-4 px-4 text-left align-top bg-(--surface-muted) text-sm font-semibold text-slate-700">
                    申込期限
                  </th>
                  <td className="border-l border-t border-slate-200 bg-white px-4 py-4 text-slate-800">
                    {/* 締切なしのイベントは applicationDeadline が空のため「なし」を表示する */}
                    {event.applicationDeadline
                      ? formatFullDateTime(event.applicationDeadline)
                      : "なし"}
                  </td>
                </tr>

                {/* 開催場所 */}
                <tr>
                  <th className="w-44 border-t border-slate-200 py-4 px-4 text-left align-top bg-(--surface-muted) text-sm font-semibold text-slate-700">
                    開催場所
                  </th>
                  <td className="border-l border-t border-slate-200 bg-white px-4 py-4 text-slate-800">
                    {event.location}
                  </td>
                </tr>

                {/* 参加費 */}
                <tr>
                  <th className="w-44 border-t border-slate-200 py-4 px-4 text-left align-top bg-(--surface-muted) text-sm font-semibold text-slate-700">
                    参加費
                  </th>
                  <td className="border-l border-t border-slate-200 bg-white px-4 py-4 text-slate-800">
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

                {/* 持ち物 */}
                <tr>
                  <th className="w-44 border-t border-slate-200 py-4 px-4 text-left align-top bg-(--surface-muted) text-sm font-semibold text-slate-700">
                    持ち物
                  </th>
                  <td className="border-l border-t border-slate-200 bg-white px-4 py-4 text-slate-800">
                    {event.items && event.items.length > 0 ? (
                      <ul className="space-y-2">
                        {event.items.map((item) => (
                          <li key={item.item}>
                            <EventItemBadge
                              item={item.item}
                              isRequired={item.isRequired}
                            />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      "なし"
                    )}
                  </td>
                </tr>

                {/* 定員 */}
                <tr>
                  <th className="w-44 border-t border-slate-200 py-4 px-4 text-left align-top bg-(--surface-muted) text-sm font-semibold text-slate-700">
                    定員
                  </th>
                  <td className="border-l border-t border-slate-200 bg-white px-4 py-4 text-slate-800">
                    {/* capacity は契約上 number だが、未設定（null/undefined）のデータが届いても
                        「undefined名」と表示しないよう、0 と合わせて定員なしとして扱う */}
                    {event.capacity == null || event.capacity === 0
                      ? "定員なし"
                      : `${event.capacity}名`}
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
