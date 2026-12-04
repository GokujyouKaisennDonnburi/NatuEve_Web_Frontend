"use client";

import { Loading } from "@/components/atoms/Loading";
import { Pagination } from "@/components/molecules/Pagination";
import { EventListControls } from "@/components/organisms/EventListControls";
import { EventThumbnailCard } from "@/components/organisms/EventThumbnailCard";
import { FilterModal } from "@/components/organisms/FilterModal";
import { RegionFilterModal } from "@/components/organisms/RegionFilterModal";
import { useEventList } from "@/hooks/useEventList";
import { useEventListFilters } from "@/hooks/useEventListFilters";
import { useStickyClip } from "@/hooks/useStickyClip";
import { useTags } from "@/hooks/useTags";
import type { TagItem } from "@/types/tag";
import { useMemo, useRef, useState, useCallback } from "react";

type SortBy = "created_at" | "event_date";

// 並び替えの選択肢。定数のためコンポーネント外に置き、再レンダーでの再生成を避ける
const SORT_OPTIONS: { value: SortBy; label: string }[] = [
  { value: "event_date", label: "開催日が近い順" },
  { value: "created_at", label: "投稿が新しい順" },
];

export default function EventListPage() {
  const [sortBy, setSortBy] = useState<SortBy>("event_date");
  const [currentPage, setCurrentPage] = useState(1);
  // 適用済みの検索クエリ。SearchBar の onSearch（検索ボタン押下 / Enter）でのみ更新されるため、
  // 入力中の値では API は呼ばれない
  const [searchQuery, setSearchQuery] = useState("");
  const ITEMS_PER_PAGE = 15;

  const { tags: allTags } = useTags();

  // 絞り込みフィルターの状態と、地域選択モーダル・絞り込みモーダルの開閉。
  // 適用・クリア時は一覧を1ページ目へ戻す
  const handleResetPage = useCallback(() => setCurrentPage(1), []);
  const {
    isRegionModalOpen,
    openRegionModal,
    closeRegionModal,
    isFilterModalOpen,
    openFilterModal,
    closeFilterModal,
    selectedRegions,
    setSelectedRegions,
    selectedPrefectures,
    setSelectedPrefectures,
    selectedCities,
    setSelectedCities,
    expandedRegions,
    setExpandedRegions,
    expandedPrefectures,
    setExpandedPrefectures,
    selectedTagIds,
    handleTagSelect,
    selectedStatuses,
    setSelectedStatuses,
    freeOnly,
    setFreeOnly,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    tagFilterKey,
    applyRegions,
    clearRegions,
    applyConditions,
    clearConditions,
    regionFilterLabel,
    conditionFilterLabel,
    appliedTagIds,
    appliedStatuses,
    appliedPrefectures,
    appliedCities,
  } = useEventListFilters({ allTags, onResetPage: handleResetPage });

  const { events, totalCount, loading, error } = useEventList({
    currentPage,
    sortBy,
    searchQuery,
    selectedTagIds: appliedTagIds,
    selectedStatuses: appliedStatuses,
    prefectures: appliedPrefectures,
    cities: appliedCities,
    itemsPerPage: ITEMS_PER_PAGE,
  });
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  // コントロール帯の下に回り込んだカードを隠すための計測用参照。
  // コントロール帯は背景を持たないため、帯の範囲に入ったカードは
  // useStickyClip が帯の下端+8px(上部マージンと対になる余白)を基準に切り取る
  const controlsRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useStickyClip({ barRef: controlsRef, contentRef, bottomMargin: 8 });

  // 現在表示中のイベントから使用頻度の高いタグ順に算出する
  const frequentTags = useMemo(() => {
    const countMap = new Map<string, number>();
    const tagMap = new Map<string, TagItem>();
    for (const event of events) {
      for (const tag of event.tags ?? []) {
        countMap.set(tag.id, (countMap.get(tag.id) ?? 0) + 1);
        tagMap.set(tag.id, tag);
      }
    }
    return Array.from(countMap.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => tagMap.get(id))
      .filter((t): t is TagItem => t != null);
  }, [events]);

  // ソートオプションの変更を処理する関数
  const handleSortChange = (value: string) => {
    const validSortOptions = SORT_OPTIONS.map((option) => option.value);
    if (!validSortOptions.includes(value as SortBy)) return;
    setSortBy(value as SortBy);
    setCurrentPage(1);
  };

  // 検索ボタン押下（または Enter）時にのみ呼ばれ、適用済み検索クエリを更新して一覧を再取得する
  const handleSearch = (query: string) => {
    setSearchQuery(query);
    setCurrentPage(1);
  };

  return (
    <div className="mx-auto max-w-[1728px] px-[max(16px,3%)] pt-8 sm:pt-[59px]">
      {/* Title */}
      <h1 className="mb-10 text-[32px] font-normal leading-[46px] text-black sm:mb-[60px] sm:text-[40px] sm:leading-[58px]">
        イベントを探す
      </h1>

      {/* Controls (Search + Sort + Filter toggle)
          検索バー・絞り込みボタン・並び替えをヘッダー直下に粘着(フローティング)表示させる。
          縦長比率では検索バーの行とボタンの行の2行にし、
          横長比率(desktop バリアント)では1行に収める。
          デザインを変えないため帯には背景を付けず、スクロールで帯の範囲に入った
          カードは useStickyClip が帯の下端を基準に切り取って非表示にする */}
      <EventListControls
        ref={controlsRef}
        searchInitialValue={searchQuery}
        onSearch={handleSearch}
        onRegionClick={openRegionModal}
        regionFilterLabel={regionFilterLabel}
        sortOptions={SORT_OPTIONS}
        sortValue={sortBy}
        onSortChange={handleSortChange}
        onFilterClick={openFilterModal}
        conditionFilterLabel={conditionFilterLabel}
      />

      {/* Event list */}
      <div ref={contentRef} className="@container min-w-0">
        {/* Loading indicator */}
        {loading && (
          <div className="mb-4">
            <Loading label="イベントを読み込み中..." />
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Event count */}
        <div className="mb-4">
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
            {totalCount} 件のイベント
          </span>
        </div>

        {/* Event cards
            列数は画面ではなく一覧の幅で決める。カードが細くなりすぎないようにするため。
            一般的な PC の幅で 3 列、とても広い画面で 4 列になる値にしている */}
        <div className="grid grid-cols-1 gap-5 @xl:grid-cols-2 @xl:gap-x-6 @xl:gap-y-7 @4xl:grid-cols-3 @min-[95rem]:grid-cols-4">
          {!loading &&
            events.map((event) => (
              <EventThumbnailCard key={event.id} event={event} />
            ))}
          {!loading && events.length === 0 && (
            <p className="col-span-full text-center text-sm text-slate-400 py-8">
              表示するイベントがありません。
            </p>
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-8">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* 地域選択モーダル。選択は「絞り込み」押下で適用済みへ反映される */}
      <RegionFilterModal
        isOpen={isRegionModalOpen}
        onOpenChange={closeRegionModal}
        selectedRegions={selectedRegions}
        selectedPrefectures={selectedPrefectures}
        selectedCities={selectedCities}
        onRegionsChange={setSelectedRegions}
        onPrefecturesChange={setSelectedPrefectures}
        onCitiesChange={setSelectedCities}
        expandedRegions={expandedRegions}
        expandedPrefectures={expandedPrefectures}
        onToggleRegion={(region) =>
          setExpandedRegions((prev) =>
            prev.includes(region)
              ? prev.filter((r) => r !== region)
              : [...prev, region],
          )
        }
        onTogglePrefecture={(prefecture) =>
          setExpandedPrefectures((prev) =>
            prev.includes(prefecture)
              ? prev.filter((p) => p !== prefecture)
              : [...prev, prefecture],
          )
        }
        onClear={clearRegions}
        onApply={applyRegions}
      />

      {/* 絞り込みモーダル(タグ・開催状態・価格)。選択は「絞り込み」押下で適用済みへ反映される */}
      <FilterModal
        isOpen={isFilterModalOpen}
        onOpenChange={closeFilterModal}
        allTags={allTags}
        frequentTags={frequentTags}
        tagFilterKey={tagFilterKey}
        selectedTagIds={selectedTagIds}
        onTagSelect={handleTagSelect}
        selectedStatuses={selectedStatuses}
        onStatusChange={setSelectedStatuses}
        freeOnly={freeOnly}
        onFreeOnlyChange={setFreeOnly}
        minPrice={minPrice}
        maxPrice={maxPrice}
        onMinPriceChange={setMinPrice}
        onMaxPriceChange={setMaxPrice}
        onClear={clearConditions}
        onApply={applyConditions}
      />
    </div>
  );
}
