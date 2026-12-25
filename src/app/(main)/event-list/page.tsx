"use client";

import { BackToSearchButton } from "@/components/atoms/BackToSearchButton";
import { Loading } from "@/components/atoms/Loading";
import { Pagination } from "@/components/molecules/Pagination";
import { EventListHero } from "@/components/organisms/event-list/EventListHero";
import { EventListControls } from "@/components/organisms/EventListControls";
import { EventThumbnailCard } from "@/components/organisms/EventThumbnailCard";
import { FilterModal } from "@/components/organisms/FilterModal";
import { RegionFilterModal } from "@/components/organisms/RegionFilterModal";
import { EVENT_LIST_INTRO } from "@/constants/config";
import { EVENT_LIST_CONTROLS_ID } from "@/constants/eventListHero";
import { useBackToSearchVisibility } from "@/hooks/useBackToSearchVisibility";
import { useEventList } from "@/hooks/useEventList";
import { useEventListFilters } from "@/hooks/useEventListFilters";
import { useTags } from "@/hooks/useTags";
import type { TagItem } from "@/types/tag";
import { useCallback, useMemo, useRef, useState } from "react";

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
    expandedPrefectures,
    toggleExpandedRegion,
    toggleExpandedPrefecture,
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
    toggleHasReport,
    regionFilterLabel,
    conditionFilterLabel,
    appliedTagIds,
    appliedStatuses,
    appliedPrefectures,
    appliedCities,
    appliedHasReport,
  } = useEventListFilters({ allTags, onResetPage: handleResetPage });

  const { events, totalCount, loading, error } = useEventList({
    currentPage,
    sortBy,
    searchQuery,
    selectedTagIds: appliedTagIds,
    selectedStatuses: appliedStatuses,
    prefectures: appliedPrefectures,
    cities: appliedCities,
    hasReport: appliedHasReport,
    itemsPerPage: ITEMS_PER_PAGE,
  });
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE);

  // 「検索に戻る」ボタンの戻り先(見出し)と、出し始める目印(件数表示の行)。
  // 戻り先をページの一番上ではなく見出しにしているのは、見出しの上にヒーローが入っても
  // 検索欄のすぐ上へ戻れるようにするため
  const headingRef = useRef<HTMLHeadingElement>(null);
  const listStartRef = useRef<HTMLDivElement>(null);
  const {
    visible: isBackToSearchVisible,
    hideUntilAboveList: hideBackToSearch,
  } = useBackToSearchVisibility(listStartRef);

  // ページ送りは Pagination が上へスクロールさせるため、その間は「検索に戻る」を出さない
  const handlePageChange = (page: number) => {
    hideBackToSearch();
    setCurrentPage(page);
  };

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

  // 件数の横に出す選択中の並び順。縦長比率では並び替えボタンがアイコンだけになるため、ここで補う
  const selectedSortLabel =
    SORT_OPTIONS.find((option) => option.value === sortBy)?.label ?? "";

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
      {/* Hero */}
      <EventListHero />

      {/* Title */}
      {/* 「検索に戻る」でフォーカスを受け取るため tabIndex={-1} を付ける。
          操作できる要素ではないため、フォーカス枠は出さない */}
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="mb-2 text-center text-[32px] font-normal leading-[46px] text-black sm:mb-3 sm:text-[40px] sm:leading-[58px] outline-none"
      >
        イベントを探す
      </h1>
      <p className="mx-auto mb-6 max-w-[880px] text-center text-sm leading-6 text-[#4F584B] sm:mb-8">
        {EVENT_LIST_INTRO}
      </p>

      {/* Controls (Search + Sort + Filter toggle)
          検索バー・絞り込みボタン・並び替えを見出しの下に置く。スクロールには追従させない。
          縦長比率では検索バーの行とボタンの行の2行にし、
          横長比率(desktop バリアント)では1行に収める */}
      <EventListControls
        id={EVENT_LIST_CONTROLS_ID}
        searchInitialValue={searchQuery}
        onSearch={handleSearch}
        onRegionClick={openRegionModal}
        regionFilterLabel={regionFilterLabel}
        hasReport={appliedHasReport}
        onHasReportToggle={toggleHasReport}
        sortOptions={SORT_OPTIONS}
        sortValue={sortBy}
        onSortChange={handleSortChange}
        onFilterClick={openFilterModal}
        conditionFilterLabel={conditionFilterLabel}
      />

      {/* Event list */}
      <div className="@container min-w-0">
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

        {/* Event count
            件数がひと目でわかるよう、数字だけを大きく太くする。
            縦長比率では並び替えボタンがアイコンだけになるため、選択中の並び順を横に添える */}
        <div ref={listStartRef} className="mb-4 flex items-baseline gap-4">
          <p className="flex items-baseline gap-1 text-[#3A4237]">
            <span className="text-lg font-bold leading-6">{totalCount}</span>
            <span className="text-sm leading-5">件のイベント</span>
          </p>
          <p className="text-sm leading-5 text-[#5F6A58] desktop:hidden">
            <span className="sr-only">並び替え：</span>
            {selectedSortLabel}
          </p>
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
              onPageChange={handlePageChange}
            />
          </div>
        )}
      </div>

      {/* 一覧を下まで見た人が見出しへ戻るためのボタン。画面右下に固定し、
          一覧の中で上へスクロールしたときだけ出す */}
      <BackToSearchButton
        targetRef={headingRef}
        visible={isBackToSearchVisible}
      />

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
        onToggleRegion={toggleExpandedRegion}
        onTogglePrefecture={toggleExpandedPrefecture}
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
