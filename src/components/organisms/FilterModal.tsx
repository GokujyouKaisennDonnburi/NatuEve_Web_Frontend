"use client";

import { FilterModalShell } from "@/components/organisms/FilterModalShell";
import { PriceFilter } from "@/components/molecules/PriceFilter";
import { StatusFilter } from "@/components/molecules/StatusFilter";
import { TagFilter } from "@/components/molecules/TagFilter";
import type { TagItem } from "@/types/tag";

type FilterModalProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  allTags: TagItem[];
  frequentTags: TagItem[];
  // リセット後に TagFilter を再マウントするためのキー
  tagFilterKey: number;
  selectedTagIds: string[];
  onTagSelect: (id: string) => void;
  selectedStatuses: string[];
  onStatusChange: (statuses: string[]) => void;
  freeOnly: boolean;
  onFreeOnlyChange: (free: boolean) => void;
  minPrice: number | undefined;
  maxPrice: number | undefined;
  onMinPriceChange: (price: number | undefined) => void;
  onMaxPriceChange: (price: number | undefined) => void;
  // 「クリア」押下: タグ・開催状態・価格の選択をドラフト・適用済みともにリセットする
  onClear: () => void;
  // 「絞り込み」押下: 条件のドラフトを適用済みへ反映してモーダルを閉じる
  onApply: () => void;
};

// イベント一覧の絞り込みモーダル(地域を除く条件: タグ・開催状態・価格)。
// 地域は地域選択モーダル(RegionFilterModal)に分離している。
// 選択は「絞り込み」押下までドラフトとして保持される。
export function FilterModal({
  isOpen,
  onOpenChange,
  allTags,
  frequentTags,
  tagFilterKey,
  selectedTagIds,
  onTagSelect,
  selectedStatuses,
  onStatusChange,
  freeOnly,
  onFreeOnlyChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  onClear,
  onApply,
}: Readonly<FilterModalProps>) {
  return (
    <FilterModalShell
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="絞り込み"
      onClear={onClear}
      onApply={onApply}
    >
      <div className="space-y-6">
        <TagFilter
          key={tagFilterKey}
          allTags={allTags}
          frequentTags={frequentTags}
          selectedIds={selectedTagIds}
          onTagSelect={onTagSelect}
        />

        <StatusFilter
          selectedStatuses={selectedStatuses}
          onStatusChange={onStatusChange}
        />

        <PriceFilter
          freeOnly={freeOnly}
          onFreeOnlyChange={onFreeOnlyChange}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onMinPriceChange={onMinPriceChange}
          onMaxPriceChange={onMaxPriceChange}
        />
      </div>
    </FilterModalShell>
  );
}
