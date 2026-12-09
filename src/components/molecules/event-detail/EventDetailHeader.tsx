import { EventStatusLabel } from "@/components/atoms/EventStatusLabel";
import { formatFullDateTime } from "@/utils/date";
import type { ResolvedEventStatus } from "@/utils/eventStatus";
import { formatEventCost } from "@/utils/format";
import { normalizeAssetUrl } from "@/utils/media";
import {
  CalendarDays,
  JapaneseYen,
  type LucideIcon,
  MapPin,
  Users,
} from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";
import {
  type EventDetailHeadingLevel,
  EventDetailTitle,
} from "./EventDetailTitle";
import type { EventDetailType } from "./types";

// イベント詳細の見出しカードのプロパティ型定義。
// イベント詳細と活動レポートの両方で使い回すため、表示に必要な値だけを受け取る。
type EventDetailHeaderProps = {
  event: Pick<
    EventDetailType,
    | "title"
    | "tags"
    | "eventDate"
    | "location"
    | "costs"
    | "capacity"
    | "participantCount"
  >;
  // 受付状況。判定の基準時刻を呼び出し側で管理するため、判定済みの値を受け取る。
  status: ResolvedEventStatus;
  // 見出しに出す画像（1枚）。未指定・空のときは画像の欄を出さず、情報を全幅で表示する。
  imageUrl?: string;
  // 画像の最適化（/_next/image 経由の配信）をしない。
  // 投稿画面のプレビューのように blob: の URL を渡すとき、最適化では読めないため true にする。
  unoptimized?: boolean;
  // タイトルの見出しの階層（EventDetailTitle）。既定はページの見出し（h1）。
  headingLevel?: EventDetailHeadingLevel;
};

// 見出しカードに出す画像（1枚目）。URL が無い場合は objectKey にフォールバックする。
export const getEventHeaderImage = (
  event: Pick<EventDetailType, "imageUrls" | "imageObjectKeys">,
): string | undefined =>
  event.imageUrls?.length ? event.imageUrls[0] : event.imageObjectKeys?.[0];

// 定員を「100名（残り98名）」の形で表示する。
// capacity は契約上 number だが、未設定（null/undefined）や 0 は定員なしとして扱う。
// 残りは参加申し込みボタンと同じく capacity - participantCount（下限 0）で求める。
const formatCapacity = (
  capacity: number | null | undefined,
  participantCount: number | undefined,
): string => {
  if (capacity == null || capacity <= 0) {
    return "定員なし";
  }
  const remaining = Math.max(capacity - (participantCount ?? 0), 0);
  return `${capacity}名（残り${remaining}名）`;
};

type SummaryItemProps = {
  icon: LucideIcon;
  label: string;
  children: ReactNode;
};

// 見出しカード内の要点1件（アイコン・項目名・値）。
// dl の子の div は dt / dd しか直接持てないため、アイコンは dt の中に置き、
// 絶対配置で左に出す（aria-hidden のため dt の読み上げは項目名だけになる）。
// 狭い画面はアイコンを値の高さの中央に、PC は上端にそろえる。
function SummaryItem({ icon: Icon, label, children }: SummaryItemProps) {
  return (
    <div className="relative flex min-h-9 min-w-0 flex-col justify-center pl-12 lg:min-h-10 lg:justify-start lg:pl-[52px]">
      <dt className="text-[11px] text-slate-500 lg:text-xs">
        <span
          className="absolute top-1/2 left-0 flex size-9 -translate-y-1/2 items-center justify-center rounded-[10px] bg-(--brand-green-tile) text-(--brand-green-icon) lg:top-0 lg:size-10 lg:translate-y-0 lg:rounded-xl"
          aria-hidden="true"
        >
          <Icon className="size-[18px] lg:size-5" />
        </span>
        {label}
      </dt>
      <dd className="mt-px text-sm font-bold text-slate-800 [overflow-wrap:anywhere] lg:mt-0.5 lg:text-[15px]">
        {children}
      </dd>
    </div>
  );
}

// イベント詳細の見出しカード。
// タイトル・受付状況・タグ・要点（開催日時・開催場所・参加費・定員）と画像1枚をまとめて表示する。
// タイトルは3行までは全文、4行以上なら2行で省略する（EventDetailTitle）。タグは省略せず折り返して全文を表示する。
// PC は左に情報・右に画像、狭い画面では画像を上に置く。
export function EventDetailHeader({
  event,
  status,
  imageUrl,
  unoptimized = false,
  headingLevel,
}: Readonly<EventDetailHeaderProps>) {
  const image = normalizeAssetUrl(imageUrl ?? "");
  const tags = event.tags ?? [];

  return (
    <section className="flex flex-col-reverse overflow-hidden rounded-[20px] border border-[#e3e8df] bg-white shadow-[0_1px_2px_rgba(39,46,36,0.05),0_4px_12px_rgba(39,46,36,0.06)] lg:flex-row">
      <div className="flex min-w-0 flex-col gap-3 p-5 lg:flex-[1_1_460px] lg:gap-4 lg:px-8 lg:py-7">
        <EventDetailTitle title={event.title} headingLevel={headingLevel} />

        <div className="flex flex-wrap items-center gap-2">
          <EventStatusLabel status={status} />
          {tags.length > 0 ? (
            <ul
              className="flex flex-wrap items-center gap-2"
              aria-label="イベントタグ"
            >
              {tags.map((tag) => (
                <li key={tag.id} className="max-w-full">
                  {/* 一覧の FilterTag は幅が足りないと省略するため、見出しでは全文を折り返して出す。
                      大きさ・線・文字色はデザイン案③-2の見出し用（13px・高さ28px・線1px）に合わせ、一覧とは意図的に変えている */}
                  <span className="inline-flex min-h-7 max-w-full items-center rounded-full border border-[#97C459] bg-white px-3 py-1 text-[13px] leading-tight text-[#1E2C10] [overflow-wrap:anywhere] lg:px-3.5">
                    {tag.name}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <dl className="mt-1 grid grid-cols-1 gap-3.5 border-t border-[#eef2ea] pt-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-5 lg:pt-5">
          <SummaryItem icon={CalendarDays} label="開催日時">
            {formatFullDateTime(event.eventDate)}
          </SummaryItem>
          <SummaryItem icon={MapPin} label="開催場所">
            {event.location.trim() ? event.location : "—"}
          </SummaryItem>
          <SummaryItem icon={JapaneseYen} label="参加費">
            {event.costs.length > 0 ? (
              // 複数の参加費は省略せず1行ずつ縦に並べる
              <ul>
                {event.costs.map((cost, index) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: 並び順が変化しない固定リストのため、同じカテゴリ・金額が並んでも添字で一意にする。
                  <li key={`${cost.category}-${cost.cost}-${index}`}>
                    {formatEventCost(cost)}
                  </li>
                ))}
              </ul>
            ) : (
              "無料"
            )}
          </SummaryItem>
          <SummaryItem icon={Users} label="定員">
            {formatCapacity(event.capacity, event.participantCount)}
          </SummaryItem>
        </dl>
      </div>

      {image ? (
        <div className="relative aspect-16/10 w-full shrink-0 bg-slate-100 lg:aspect-auto lg:min-h-80 lg:w-auto lg:flex-[1_1_360px]">
          {/* 画像は切り取らず全体を表示する。枠より横長なら横幅、縦長なら高さに合わせて拡大・縮小し、
              余白は薄いグレー（slate-100）で埋める */}
          <Image
            src={image}
            alt="イベント画像"
            fill
            sizes="(min-width: 1024px) 440px, 100vw"
            unoptimized={unoptimized}
            className="object-contain"
          />
        </div>
      ) : null}
    </section>
  );
}
