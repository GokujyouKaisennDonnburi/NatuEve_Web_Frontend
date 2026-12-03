"use client";

import { EventCardPendingIndicator } from "@/components/molecules/EventCardPendingIndicator";
import { EventThumbnail } from "@/components/molecules/EventThumbnail";
import type { EventItem } from "@/components/organisms/EventCard";
import { ROUTES } from "@/constants/routes";
import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type EventThumbnailCardProps = {
  event: EventItem;
};

// 開催日を「12/6」「（日）」の形にする。閲覧者の端末の時刻帯によらず、日本時間の日付で表示する。
const formatEventDate = (eventDate: string) => {
  const start = new Date(eventDate);
  const monthDay = start.toLocaleDateString("ja-JP", {
    month: "numeric",
    day: "numeric",
    timeZone: "Asia/Tokyo",
  });
  const weekday = start.toLocaleDateString("ja-JP", {
    weekday: "short",
    timeZone: "Asia/Tokyo",
  });
  return { monthDay, weekday: `（${weekday}）` };
};

// サムネイル付きの縦長のイベントカード。グリッドに並べる前提で、高さは並びの行に合わせて伸びる。
export function EventThumbnailCard({
  event,
}: Readonly<EventThumbnailCardProps>) {
  const { monthDay, weekday } = formatEventDate(event.eventDate);
  // 絵文字など 2 つのコード単位でできた文字を途中で切らないよう、Array.from で 1 文字目を取る。
  const hostInitial = Array.from(event.hostName)[0] ?? "";

  // ISR 対象の詳細ページを prefetch すると、一覧枚数分のサーバー描画と
  // API 呼び出しがユーザー操作前に走るため、遷移時に取得する。
  return (
    <div className="group relative flex h-full w-full flex-col overflow-hidden rounded-2xl border border-[#E3E8DF] bg-white shadow-[0px_1px_2px_rgba(39,46,36,0.05),0px_4px_12px_rgba(39,46,36,0.06)] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md">
      <EventThumbnail
        thumbnailUrl={event.thumbnailUrl}
        status={event.status}
        tags={event.tags}
      />

      <div className="flex flex-1 flex-col gap-3 px-4 pt-3.5 pb-4">
        <div className="flex items-stretch gap-3">
          <div className="flex min-w-[52px] shrink-0 flex-col items-center">
            <span className="whitespace-nowrap text-[22px] font-bold leading-[26px] text-[#171C15]">
              {monthDay}
            </span>
            <span className="text-xs leading-[18px] text-[#4F584B]">
              {weekday}
            </span>
          </div>
          <div aria-hidden="true" className="w-px shrink-0 bg-[#E3E8DF]" />
          {/* 2 行に満たないタイトルでも高さを 2 行分取り、同じ行に並ぶカードの高さをそろえる */}
          <h3 className="line-clamp-2 min-h-12 min-w-0 text-base font-bold leading-6 text-[#272E24]">
            {event.title}
          </h3>
        </div>

        <div className="flex min-w-0 items-center gap-3.5">
          {/* カード全体を覆う詳細リンクより手前に重ね、主催者名だけはプロフィールへ移動させる。
              縮み方を文字数の比で決めると、長い場所に押されて主催者名が数文字になるため、
              主催者名は幅の半分までは縮めず、残りを場所に回す */}
          <Link
            href={`${ROUTES.USERS}/${event.profileId}`}
            prefetch={false}
            className="relative z-20 flex min-w-0 max-w-1/2 shrink-0 items-center gap-1.5 transition-opacity hover:opacity-70"
            aria-label={`${event.hostName} のプロフィールへ移動`}
          >
            {event.hostAvatarUrl ? (
              // Google のプロフィール画像は画像最適化の許可リストに入れないため、最適化せずに表示する（#351）。
              <Image
                src={event.hostAvatarUrl}
                alt=""
                width={18}
                height={18}
                unoptimized
                className="size-[18px] shrink-0 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-[18px] shrink-0 items-center justify-center rounded-full bg-[#EEF5DF] text-[10px] font-bold leading-none text-[#4A661F]"
              >
                {hostInitial}
              </span>
            )}
            <span className="truncate text-[13px] leading-[19px] text-[#667061]">
              {event.hostName}
            </span>
          </Link>
          <div className="flex min-w-0 items-center gap-1">
            <MapPin
              aria-hidden="true"
              className="size-[13px] shrink-0 text-(--brand-green-text)"
            />
            <span className="truncate text-[13px] leading-[19px] text-[#667061]">
              {event.location}
            </span>
          </div>
        </div>
      </div>

      <Link
        href={`/event/${event.id}`}
        prefetch={false}
        aria-label={`${event.title} の詳細へ移動`}
        className="absolute inset-0 z-10 rounded-2xl focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-inset focus-visible:outline-none"
      >
        <EventCardPendingIndicator />
      </Link>
    </div>
  );
}
