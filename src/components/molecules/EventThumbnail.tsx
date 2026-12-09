"use client";

import { EventNoImage } from "@/components/atoms/EventNoImage";
import { EventReportLabel } from "@/components/atoms/EventReportLabel";
import { EventStatusLabel } from "@/components/atoms/EventStatusLabel";
import { FilterTag } from "@/components/atoms/FilterTag";
import { useTagOverflowCount } from "@/hooks/useTagOverflowCount";
import type { TagItem } from "@/types/tag";
import {
  shouldShowReportLabel,
  type ResolvedEventStatus,
} from "@/utils/eventStatus";
import { normalizeAssetUrl } from "@/utils/media";
import Image from "next/image";
import { useState } from "react";

type EventThumbnailProps = {
  thumbnailUrl?: string | null;
  status: ResolvedEventStatus;
  // 開催終了したイベントに活動レポートがあるかどうか。
  hasReport: boolean;
  tags?: TagItem[];
};

// タグ領域の gap-1.5(Tailwind)と同じ間隔(px)
const TAG_ROW_GAP_PX = 6;

// ぎりぎりで収まりそうなタグも「+N」にまとめるための余裕(px)。
// タグが見切れるほうが、件数が「+N」にまとまるより問題のため、余裕を持たせて数える。
const TAG_ROW_SAFETY_PX = 8;

// 画面幅 1280px 以上ではカードの幅は約 490px まで。それより狭い画面では、サイドバーの横で
// 1 列になると約 575px まで広がる。列数はコンテナクエリで決まり画面幅とは一致しないため、広めに見積もる。
const THUMBNAIL_SIZES =
  "(min-width: 1280px) 480px, (min-width: 640px) 50vw, 100vw";

export function EventThumbnail({
  thumbnailUrl,
  status,
  hasReport,
  tags = [],
}: Readonly<EventThumbnailProps>) {
  // 開催終了かつレポートがあるときは「開催終了」の代わりに「活動レポートあり」を出す（#502）。
  const showReportLabel = shouldShowReportLabel(status, hasReport);
  const src = normalizeAssetUrl(thumbnailUrl ?? "");
  // 読み込みに失敗した写真は、壊れた画像のマークではなく写真なしの表示にする。
  // 失敗は URL ごとに覚え、同じカードで URL が変わったときは新しい写真を表示する。
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  // 状態ラベルの後ろに 1 行で収まるだけタグを並べ、残りを「+N」にまとめる。
  // 折り返すと写真を多く隠すため、行は 1 行に固定する。
  const { visibleCount, rowRef, chipRef } = useTagOverflowCount(tags, {
    enabled: true,
    gapPx: TAG_ROW_GAP_PX,
    safetyPx: TAG_ROW_SAFETY_PX,
  });
  const visibleTags =
    visibleCount === null ? tags : tags.slice(0, visibleCount);
  const hiddenTags = tags.slice(visibleTags.length);

  return (
    <div className="relative aspect-16/10 w-full overflow-hidden bg-white">
      {src && failedSrc !== src ? (
        // 写真は薄くせず元の濃さで見せる。上に重ねるタグと状態ラベルは不透明な背景を持つため、
        // 写真が濃くても読める。開催終了かどうかも状態ラベルで伝わるため、写真では区別しない。
        <Image
          src={src}
          alt=""
          fill
          sizes={THUMBNAIL_SIZES}
          onError={() => setFailedSrc(src)}
          className="object-cover"
        />
      ) : (
        <EventNoImage />
      )}

      <div className="absolute inset-x-2.5 top-2.5 flex items-center gap-1.5">
        {showReportLabel ? (
          <EventReportLabel className="shrink-0" />
        ) : (
          <EventStatusLabel
            status={status}
            variant="overlay"
            className="shrink-0"
          />
        )}
        {/* 計算がずれても隣のカードや写真の外へはみ出さないよう、領域の外は切り取る */}
        <div
          ref={rowRef}
          className="flex min-w-0 flex-1 items-center gap-1.5 overflow-hidden"
        >
          {visibleTags.map((tag) => (
            <FilterTag
              key={tag.id}
              label={tag.name}
              title={tag.name}
              className="shrink-0"
            />
          ))}
          {hiddenTags.length > 0 && (
            <span ref={chipRef} className="inline-flex shrink-0">
              {/* カード全体を覆う詳細リンクが手前にあるため、title はマウスを乗せても出ない（今の EventCard と同じ）。
                タグを手前に出すと、タグを押しても詳細へ移動しなくなるため、重ね方は変えずに
                隠れたタグの名前は sr-only でスクリーンリーダーに読ませる。title は補助として残す */}
              <FilterTag
                label={`+${hiddenTags.length}`}
                title={hiddenTags.map((tag) => tag.name).join("、")}
              />
              <span className="sr-only">
                {`ほか ${hiddenTags.length} 件のタグ: ${hiddenTags
                  .map((tag) => tag.name)
                  .join("、")}`}
              </span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
