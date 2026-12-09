"use client";

import type { TagItem } from "@/types/tag";
import {
  getConditionFilterLabel,
  getRegionFilterLabel,
} from "@/utils/eventFilterCount";
import { useCallback, useState } from "react";

type UseEventListFiltersOptions = {
  // 適用済みのタグ名を絞り込みボタンの表示へ反映するために使うタグ一覧
  allTags: readonly TagItem[];
  // フィルターの適用・クリア時に一覧を1ページ目へ戻すためのコールバック。
  // ページ側で currentPage を管理しているため、更新を委譲してもらう
  onResetPage?: () => void;
};

// 順序に関係なく配列の内容が一致するかを返す
const sameMembers = (a: readonly string[], b: readonly string[]) =>
  a.length === b.length && a.every((value) => b.includes(value));

// イベント一覧の絞り込みフィルターを管理するフック。
// モーダルで選択するドラフトと、「絞り込み」押下で反映される適用済みの
// 2段階で状態を持ち、ドラフトはモーダルを閉じても保持される。
// 地域選択モーダル・絞り込みモーダルの開閉と、適用・クリアの操作も提供する。
// 「活動レポートあり」はモーダルを経由しないため、ドラフトを持たず押下で直接適用済みを切り替える。
// 適用済みのうち appliedRegions と価格系は API リクエストには使わないが、
// 地域ボタン・絞り込みボタンの表示のために保持する。
export function useEventListFilters({
  allTags,
  onResetPage,
}: Readonly<UseEventListFiltersOptions>) {
  // 地域選択モーダル・絞り込みモーダルの開閉
  const [isRegionModalOpen, setIsRegionModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  // 絞り込みフィルターの状態（ドラフト: モーダルでの選択状態。閉じても保持される）
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [selectedRegions, setSelectedRegions] = useState<string[]>([]);
  const [selectedPrefectures, setSelectedPrefectures] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [expandedRegions, setExpandedRegions] = useState<string[]>([]);
  const [expandedPrefectures, setExpandedPrefectures] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [freeOnly, setFreeOnly] = useState(false);
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);

  // 絞り込みフィルターの状態（適用済み: 「絞り込み」押下で反映され、APIリクエストに使われる）
  const [appliedTagIds, setAppliedTagIds] = useState<string[]>([]);
  const [appliedStatuses, setAppliedStatuses] = useState<string[]>([]);
  const [appliedRegions, setAppliedRegions] = useState<string[]>([]);
  const [appliedPrefectures, setAppliedPrefectures] = useState<string[]>([]);
  const [appliedCities, setAppliedCities] = useState<string[]>([]);
  const [appliedFreeOnly, setAppliedFreeOnly] = useState(false);
  const [appliedMinPrice, setAppliedMinPrice] = useState<number | undefined>(
    undefined,
  );
  const [appliedMaxPrice, setAppliedMaxPrice] = useState<number | undefined>(
    undefined,
  );

  // 「活動レポートあり」での絞り込み（適用済みのみ）
  const [appliedHasReport, setAppliedHasReport] = useState(false);

  // TagFilter の選択チップをリセットした状態へ戻すためのキー
  const [tagFilterKey, setTagFilterKey] = useState(0);

  // 地域ボタンと絞り込みボタンの表示ラベル。1件のときは選択内容を、
  // 2件以上のときは件数を表示する
  const regionFilterLabel = getRegionFilterLabel({
    regions: appliedRegions,
    prefectures: appliedPrefectures,
    cities: appliedCities,
  });
  const conditionFilterLabel = getConditionFilterLabel(
    {
      tagIds: appliedTagIds,
      statuses: appliedStatuses,
      freeOnly: appliedFreeOnly,
      minPrice: appliedMinPrice,
      maxPrice: appliedMaxPrice,
    },
    allTags,
  );

  // タグの選択/解除を処理する
  const handleTagSelect = useCallback((id: string) => {
    setSelectedTagIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
  }, []);

  // 地域ツリーの地方行・都道府県行の開閉をトグルする
  const toggleExpandedRegion = useCallback((region: string) => {
    setExpandedRegions((prev) =>
      prev.includes(region)
        ? prev.filter((r) => r !== region)
        : [...prev, region],
    );
  }, []);

  const toggleExpandedPrefecture = useCallback((prefecture: string) => {
    setExpandedPrefectures((prev) =>
      prev.includes(prefecture)
        ? prev.filter((p) => p !== prefecture)
        : [...prev, prefecture],
    );
  }, []);

  // 「活動レポートあり」の押下: 絞り込みのオン/オフを切り替え、一覧を1ページ目へ戻す
  const toggleHasReport = useCallback(() => {
    setAppliedHasReport((prev) => !prev);
    onResetPage?.();
  }, [onResetPage]);

  // モーダルの effect 依存が毎レンダー変化しないよう、開閉処理は安定参照で渡す
  const openRegionModal = useCallback(() => setIsRegionModalOpen(true), []);
  const closeRegionModal = useCallback(() => setIsRegionModalOpen(false), []);
  const openFilterModal = useCallback(() => setIsFilterModalOpen(true), []);
  const closeFilterModal = useCallback(() => setIsFilterModalOpen(false), []);

  // 地域モーダルの「絞り込み」押下: 地域のドラフトを適用済みへ反映して閉じる。
  // 適用済み state の参照は useEventList の再取得の依存のため、
  // 内容が変わらない適用では state を更新せずページも戻さない
  // (同じクエリでの再取得と、見ているページからのジャンプを防ぐ)
  const applyRegions = useCallback(() => {
    const unchanged =
      sameMembers(appliedRegions, selectedRegions) &&
      sameMembers(appliedPrefectures, selectedPrefectures) &&
      sameMembers(appliedCities, selectedCities);
    if (!unchanged) {
      setAppliedRegions(selectedRegions);
      setAppliedPrefectures(selectedPrefectures);
      setAppliedCities(selectedCities);
      onResetPage?.();
    }
    setIsRegionModalOpen(false);
  }, [
    appliedRegions,
    appliedPrefectures,
    appliedCities,
    selectedRegions,
    selectedPrefectures,
    selectedCities,
    onResetPage,
  ]);

  // 地域モーダルの「クリア」押下: 地域の選択をドラフト・適用済みともにリセットする。
  // 適用済みが既に空のときは state を更新せずページも戻さない
  const clearRegions = useCallback(() => {
    setSelectedRegions([]);
    setSelectedPrefectures([]);
    setSelectedCities([]);
    setExpandedRegions([]);
    setExpandedPrefectures([]);
    if (
      appliedRegions.length > 0 ||
      appliedPrefectures.length > 0 ||
      appliedCities.length > 0
    ) {
      setAppliedRegions([]);
      setAppliedPrefectures([]);
      setAppliedCities([]);
      onResetPage?.();
    }
  }, [appliedRegions, appliedPrefectures, appliedCities, onResetPage]);

  // 絞り込みモーダルの「絞り込み」押下: 条件のドラフトを適用済みへ反映して閉じる。
  // 適用済み state の参照は useEventList の再取得の依存のため、
  // 内容が変わらない適用では state を更新せずページも戻さない
  // (同じクエリでの再取得と、見ているページからのジャンプを防ぐ)
  const applyConditions = useCallback(() => {
    const unchanged =
      sameMembers(appliedTagIds, selectedTagIds) &&
      sameMembers(appliedStatuses, selectedStatuses) &&
      appliedFreeOnly === freeOnly &&
      appliedMinPrice === minPrice &&
      appliedMaxPrice === maxPrice;
    if (!unchanged) {
      setAppliedTagIds(selectedTagIds);
      setAppliedStatuses(selectedStatuses);
      setAppliedFreeOnly(freeOnly);
      setAppliedMinPrice(minPrice);
      setAppliedMaxPrice(maxPrice);
      onResetPage?.();
    }
    setIsFilterModalOpen(false);
  }, [
    appliedTagIds,
    appliedStatuses,
    appliedFreeOnly,
    appliedMinPrice,
    appliedMaxPrice,
    selectedTagIds,
    selectedStatuses,
    freeOnly,
    minPrice,
    maxPrice,
    onResetPage,
  ]);

  // 絞り込みモーダルの「クリア」押下: タグ・開催状態・価格の選択をドラフト・適用済みともにリセットする。
  // 適用済みが既に空のときは state を更新せずページも戻さない
  const clearConditions = useCallback(() => {
    setSelectedTagIds([]);
    setSelectedStatuses([]);
    setFreeOnly(false);
    setMinPrice(undefined);
    setMaxPrice(undefined);
    if (
      appliedTagIds.length > 0 ||
      appliedStatuses.length > 0 ||
      appliedFreeOnly ||
      appliedMinPrice !== undefined ||
      appliedMaxPrice !== undefined
    ) {
      setAppliedTagIds([]);
      setAppliedStatuses([]);
      setAppliedFreeOnly(false);
      setAppliedMinPrice(undefined);
      setAppliedMaxPrice(undefined);
      onResetPage?.();
    }
    // タグの選択(ドラフトまたは適用済み)があったときだけ TagFilter を再マウントする。
    // 何も選択していない状態でのクリアで再マウントすると、
    // タグ一覧の入力途中のテキストや展開状態が不要に初期化される
    if (selectedTagIds.length > 0 || appliedTagIds.length > 0) {
      setTagFilterKey((prev) => prev + 1);
    }
  }, [
    appliedTagIds,
    appliedStatuses,
    appliedFreeOnly,
    appliedMinPrice,
    appliedMaxPrice,
    selectedTagIds,
    onResetPage,
  ]);

  return {
    // モーダルの開閉
    isRegionModalOpen,
    openRegionModal,
    closeRegionModal,
    isFilterModalOpen,
    openFilterModal,
    closeFilterModal,
    // 地域のドラフト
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
    // 条件のドラフト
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
    // 適用・クリア
    applyRegions,
    clearRegions,
    applyConditions,
    clearConditions,
    toggleHasReport,
    // ボタン表示用のラベル
    regionFilterLabel,
    conditionFilterLabel,
    // 一覧取得に使う適用済みの状態
    appliedTagIds,
    appliedStatuses,
    appliedPrefectures,
    appliedCities,
    appliedHasReport,
  };
}
