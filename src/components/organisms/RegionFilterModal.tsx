"use client";

import { X } from "lucide-react";
import { useCallback, useId, useRef } from "react";

import { RegionFilter } from "@/components/molecules/RegionFilter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useModalDialog } from "@/hooks/useModalDialog";

type RegionFilterModalProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  selectedRegions: string[];
  selectedPrefectures: string[];
  selectedCities: string[];
  onRegionsChange: (regions: string[]) => void;
  onPrefecturesChange: (prefectures: string[]) => void;
  onCitiesChange: (cities: string[]) => void;
  expandedRegions: string[];
  expandedPrefectures: string[];
  onToggleRegion: (region: string) => void;
  onTogglePrefecture: (prefecture: string) => void;
  // 「クリア」押下: 地域の選択をドラフト・適用済みともにリセットする
  onClear: () => void;
  // 「絞り込み」押下: 地域のドラフトを適用済みへ反映してモーダルを閉じる
  onApply: () => void;
};

// イベント一覧の地域選択モーダル。
// 中身は絞り込みエリアと同じ RegionFilter を使い、選択は「絞り込み」押下まで
// ドラフトとして保持される(旧 FilterSidebar と同じ方式)。
export function RegionFilterModal({
  isOpen,
  onOpenChange,
  selectedRegions,
  selectedPrefectures,
  selectedCities,
  onRegionsChange,
  onPrefecturesChange,
  onCitiesChange,
  expandedRegions,
  expandedPrefectures,
  onToggleRegion,
  onTogglePrefecture,
  onClear,
  onApply,
}: Readonly<RegionFilterModalProps>) {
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
              地域
            </h2>
            <Button
              ref={closeButtonRef}
              type="button"
              variant="outline"
              size="icon"
              aria-label="地域を閉じる"
              onClick={handleClose}
              className="absolute top-2.5 right-4 size-11 rounded-full border-[#CDD4C8] bg-white text-[#3A4237] shadow-none hover:bg-[#F1F4EE] hover:text-[#3A4237]"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <section
            aria-label="地域"
            className="min-h-0 flex-1 overflow-y-auto px-[21px] py-5"
          >
            <RegionFilter
              selectedRegions={selectedRegions}
              selectedPrefectures={selectedPrefectures}
              selectedCities={selectedCities}
              onRegionsChange={onRegionsChange}
              onPrefecturesChange={onPrefecturesChange}
              onCitiesChange={onCitiesChange}
              expandedRegions={expandedRegions}
              expandedPrefectures={expandedPrefectures}
              onToggleRegion={onToggleRegion}
              onTogglePrefecture={onTogglePrefecture}
            />
          </section>

          {/* フッターのボタン類は旧 FilterSidebar と同じデザインにする */}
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
