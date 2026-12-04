"use client";

import { EventFilterModal } from "@/components/organisms/EventFilterModal";
import { RegionFilter } from "@/components/molecules/RegionFilter";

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
// 中身は RegionFilter を使い、選択は「絞り込み」押下までドラフトとして保持される。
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
  return (
    <EventFilterModal
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title="地域"
      onClear={onClear}
      onApply={onApply}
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
    </EventFilterModal>
  );
}
