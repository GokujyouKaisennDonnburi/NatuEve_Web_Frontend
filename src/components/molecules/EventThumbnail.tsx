"use client";

import { EventNoImage } from "@/components/atoms/EventNoImage";
import { EventStatusLabel } from "@/components/atoms/EventStatusLabel";
import { FilterTag } from "@/components/atoms/FilterTag";
import { cn } from "@/lib/utils";
import type { TagItem } from "@/types/tag";
import type { ResolvedEventStatus } from "@/utils/eventStatus";
import { normalizeAssetUrl } from "@/utils/media";
import Image from "next/image";
import { useState } from "react";

type EventThumbnailProps = {
  thumbnailUrl?: string | null;
  status: ResolvedEventStatus;
  tags?: TagItem[];
};

// 写真の上に並べるタグの最大件数。残りは「+N」にまとめる。
const MAX_VISIBLE_TAGS = 2;

// 画面幅 1280px 以上ではカードの幅は約 490px まで。それより狭い画面では、サイドバーの横で
// 1 列になると約 575px まで広がる。列数はコンテナクエリで決まり画面幅とは一致しないため、広めに見積もる。
const THUMBNAIL_SIZES =
  "(min-width: 1280px) 480px, (min-width: 640px) 50vw, 100vw";

export function EventThumbnail({
  thumbnailUrl,
  status,
  tags = [],
}: Readonly<EventThumbnailProps>) {
  // 読み込みに失敗した写真は、壊れた画像のマークではなく写真なしの表示にする。
  const [hasError, setHasError] = useState(false);
  const src = normalizeAssetUrl(thumbnailUrl ?? "");

  const visibleTags = tags.slice(0, MAX_VISIBLE_TAGS);
  const hiddenTags = tags.slice(MAX_VISIBLE_TAGS);

  return (
    <div className="relative aspect-16/10 w-full overflow-hidden bg-white">
      {src && !hasError ? (
        // 写真を白の上で薄くし、上に重ねるラベルとタグを読みやすくする。
        // 開催終了は、もう参加できないことが伝わるようさらに薄くする。
        <Image
          src={src}
          alt=""
          fill
          sizes={THUMBNAIL_SIZES}
          onError={() => setHasError(true)}
          className={cn(
            "object-cover",
            status === "closed" ? "opacity-40" : "opacity-65",
          )}
        />
      ) : (
        <EventNoImage />
      )}

      <div className="absolute inset-x-2.5 top-2.5 flex flex-wrap items-center gap-1.5">
        <EventStatusLabel status={status} variant="overlay" />
        {visibleTags.map((tag) => (
          <FilterTag
            key={tag.id}
            label={tag.name}
            title={tag.name}
            className="max-w-full"
          />
        ))}
        {hiddenTags.length > 0 && (
          <span className="inline-flex">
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
  );
}
