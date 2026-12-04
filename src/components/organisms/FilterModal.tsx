"use client";

import { X } from "lucide-react";
import { useCallback, useId, useRef } from "react";

import { PriceFilter } from "@/components/molecules/PriceFilter";
import { StatusFilter } from "@/components/molecules/StatusFilter";
import { TagFilter } from "@/components/molecules/TagFilter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useModalDialog } from "@/hooks/useModalDialog";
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
// 選択は「絞り込み」押下までドラフトとして保持される
// (「絞り込み」を押さずに閉じても未適用の選択はモーダル内に残る)。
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
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const handleClose = useCallback(() => onOpenChange(false), [onOpenChange]);

  useModalDialog({
    isOpen,
    onClose: handleClose,
    dialogRef,
    initialFocusRef: closeButtonRef,
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex h-screen items-center justify-center px-4 py-6">
      {/* 背景の押下で閉じる。操作可能な要素ではないためフォーカス対象外にする */}
      <button
        type="button"
        aria-hidden="true"
        className="absolute inset-0 cursor-default bg-black/50"
        onClick={handleClose}
        tabIndex={-1}
      />

      <div
        ref={dialogRef}
        className="relative w-full max-w-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <Card className="flex max-h-[85vh] flex-col gap-0 overflow-hidden rounded-[16px] border-[#E3E8DF] bg-white py-0 shadow-[0px_2px_6px_rgba(39,46,36,0.08),0px_12px_28px_rgba(39,46,36,0.1)]">
          <div className="relative flex h-[62px] shrink-0 items-center justify-center border-b border-[#F1F4EE] px-5">
            <h2
              id={titleId}
              className="text-[17px] font-bold leading-[25px] text-[#272E24]"
            >
              絞り込み
            </h2>
            <Button
              ref={closeButtonRef}
              type="button"
              variant="outline"
              size="icon"
              aria-label="絞り込みを閉じる"
              onClick={handleClose}
              className="absolute top-2.5 right-4 size-11 rounded-full border-[#CDD4C8] bg-white text-[#3A4237] shadow-none hover:bg-[#F1F4EE] hover:text-[#3A4237]"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <section
            aria-label="絞り込み"
            className="min-h-0 flex-1 space-y-6 overflow-y-auto px-[21px] py-5"
          >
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
          </section>

          {/* フッターのボタン類は「クリア」と「絞り込み」の2ボタン */}
          <div className="flex h-[77px] shrink-0 items-center gap-3 border-t border-[#F1F4EE] px-5">
            <button
              type="button"
              onClick={onClear}
              className="h-11 w-20 shrink-0 cursor-pointer rounded-full border border-[#CDD4C8] bg-white text-center text-sm font-bold leading-5 text-[#3A4237]"
            >
              クリア
            </button>
            <button
              type="button"
              onClick={onApply}
              className="h-11 flex-1 cursor-pointer rounded-full bg-[#97C459] text-center text-[15px] font-bold leading-[22px] text-[#1E2C10]"
            >
              絞り込み
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
