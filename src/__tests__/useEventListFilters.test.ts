import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useEventListFilters } from "@/hooks/useEventListFilters";

// 絞り込みフィルターのドラフト→適用済みの2段階の状態遷移と、
// 地域・条件の適用/クリアが互いの項目に影響しないことを検証する。
describe("useEventListFilters", () => {
  it("地域の適用でドラフトが適用済みへ反映され、モーダルが閉じて1ページ目へ戻る", () => {
    const onResetPage = vi.fn();
    const { result } = renderHook(() =>
      useEventListFilters({ allTags: [], onResetPage }),
    );

    act(() => {
      result.current.openRegionModal();
      result.current.setSelectedRegions(["近畿"]);
      result.current.setSelectedPrefectures(["大阪府"]);
      result.current.setSelectedCities(["大阪府大阪市"]);
    });
    act(() => {
      result.current.applyRegions();
    });

    // 適用済みの地域(地方)は戻り値に含めないため、ボタンの表示ラベルで検証する
    expect(result.current.regionFilterLabel).toBe("地域：近畿");
    expect(result.current.appliedPrefectures).toEqual(["大阪府"]);
    expect(result.current.appliedCities).toEqual(["大阪府大阪市"]);
    expect(result.current.isRegionModalOpen).toBe(false);
    expect(onResetPage).toHaveBeenCalledTimes(1);
  });

  it("条件の適用でタグ・開催状態・価格のドラフトが適用済みへ反映され、ラベルに数えられる", () => {
    const onResetPage = vi.fn();
    const { result } = renderHook(() =>
      useEventListFilters({ allTags: [], onResetPage }),
    );

    act(() => {
      result.current.openFilterModal();
      result.current.handleTagSelect("tag-1");
      result.current.handleTagSelect("tag-2");
      result.current.setSelectedStatuses(["upcoming"]);
      result.current.setFreeOnly(true);
      result.current.setMinPrice(100);
    });
    act(() => {
      result.current.applyConditions();
    });

    expect(result.current.appliedTagIds).toEqual(["tag-1", "tag-2"]);
    expect(result.current.appliedStatuses).toEqual(["upcoming"]);
    // 適用済みの価格系・無料のみは戻り値に含めないため、
    // 条件数(タグ2+開催状態1+無料のみ1+価格1)を含むラベルで検証する
    expect(result.current.conditionFilterLabel).toBe("絞り込み（5）");
    expect(result.current.isFilterModalOpen).toBe(false);
    expect(onResetPage).toHaveBeenCalledTimes(1);
  });

  it("モーダルを閉じてもドラフトは保持される", () => {
    const { result } = renderHook(() => useEventListFilters({ allTags: [] }));

    act(() => {
      result.current.openRegionModal();
      result.current.setSelectedRegions(["近畿"]);
      result.current.closeRegionModal();
    });

    expect(result.current.selectedRegions).toEqual(["近畿"]);
  });

  it("地域ツリーの開閉トグルで展開状態が切り替わる", () => {
    const { result } = renderHook(() => useEventListFilters({ allTags: [] }));

    act(() => {
      result.current.toggleExpandedRegion("近畿");
      result.current.toggleExpandedPrefecture("大阪府");
    });
    expect(result.current.expandedRegions).toEqual(["近畿"]);
    expect(result.current.expandedPrefectures).toEqual(["大阪府"]);

    act(() => {
      result.current.toggleExpandedRegion("近畿");
      result.current.toggleExpandedPrefecture("大阪府");
    });
    expect(result.current.expandedRegions).toEqual([]);
    expect(result.current.expandedPrefectures).toEqual([]);
  });

  it("同じ内容で再度適用しても適用済みの配列参照は変わらない(同じクエリでの再取得を防ぐ)", () => {
    const onResetPage = vi.fn();
    const { result } = renderHook(() =>
      useEventListFilters({ allTags: [], onResetPage }),
    );

    act(() => {
      result.current.handleTagSelect("tag-1");
    });
    act(() => {
      result.current.applyConditions();
    });
    const appliedOnce = result.current.appliedTagIds;

    act(() => {
      result.current.applyConditions();
    });

    expect(result.current.appliedTagIds).toBe(appliedOnce);
    // 内容が変わらない適用ではページも戻さない
    expect(onResetPage).toHaveBeenCalledTimes(1);
  });

  it("地域を何も変更せずに再度適用しても適用済みの配列参照は変わらない", () => {
    const onResetPage = vi.fn();
    const { result } = renderHook(() =>
      useEventListFilters({ allTags: [], onResetPage }),
    );

    act(() => {
      result.current.setSelectedPrefectures(["兵庫県"]);
    });
    act(() => {
      result.current.applyRegions();
    });
    const appliedOnce = result.current.appliedPrefectures;

    act(() => {
      result.current.applyRegions();
    });

    expect(result.current.appliedPrefectures).toBe(appliedOnce);
    expect(onResetPage).toHaveBeenCalledTimes(1);
  });

  it("適用済みが空のままクリアしても適用済みの配列参照は変わらない", () => {
    const onResetPage = vi.fn();
    const { result } = renderHook(() =>
      useEventListFilters({ allTags: [], onResetPage }),
    );
    const beforeClear = result.current.appliedTagIds;

    act(() => {
      result.current.clearConditions();
    });

    expect(result.current.appliedTagIds).toBe(beforeClear);
    // 一覧が絞り込まれていないのでページも戻さない
    expect(onResetPage).not.toHaveBeenCalled();
  });

  it("適用済みがある状態でクリアすると1ページ目へ戻る", () => {
    const onResetPage = vi.fn();
    const { result } = renderHook(() =>
      useEventListFilters({ allTags: [], onResetPage }),
    );

    act(() => {
      result.current.handleTagSelect("tag-1");
    });
    act(() => {
      result.current.applyConditions();
    });
    act(() => {
      result.current.clearConditions();
    });

    // 適用とクリアで 2 回(条件が変わったときだけ呼ばれる)
    expect(onResetPage).toHaveBeenCalledTimes(2);
    expect(result.current.appliedTagIds).toEqual([]);
  });

  it("地域のクリアでは地域のみがリセットされ、条件のドラフトは残る", () => {
    const onResetPage = vi.fn();
    const { result } = renderHook(() =>
      useEventListFilters({ allTags: [], onResetPage }),
    );

    act(() => {
      result.current.setSelectedRegions(["近畿"]);
      result.current.handleTagSelect("tag-1");
    });
    act(() => {
      result.current.clearRegions();
    });

    expect(result.current.selectedRegions).toEqual([]);
    expect(result.current.regionFilterLabel).toBe("地域");
    expect(result.current.selectedTagIds).toEqual(["tag-1"]);
    // 適用済みの地域が無い(一覧が絞り込まれていない)のでページも戻さない
    expect(onResetPage).not.toHaveBeenCalled();
  });

  it("条件のクリアでは条件のみがリセットされ、タグ表示のリセットキーが更新される", () => {
    const { result } = renderHook(() => useEventListFilters({ allTags: [] }));

    act(() => {
      result.current.handleTagSelect("tag-1");
      result.current.setSelectedRegions(["近畿"]);
    });
    act(() => {
      result.current.clearConditions();
    });

    expect(result.current.selectedTagIds).toEqual([]);
    expect(result.current.appliedTagIds).toEqual([]);
    expect(result.current.selectedRegions).toEqual(["近畿"]);
    expect(result.current.tagFilterKey).toBe(1);
  });

  it("タグを選択していない状態でクリアしてもタグのリセットキーは更新されない", () => {
    const { result } = renderHook(() => useEventListFilters({ allTags: [] }));

    act(() => {
      result.current.setSelectedStatuses(["upcoming"]);
    });
    act(() => {
      result.current.clearConditions();
    });

    expect(result.current.selectedStatuses).toEqual([]);
    // TagFilter の再マウント(入力途中のテキストや展開状態の初期化)が起きない
    expect(result.current.tagFilterKey).toBe(0);
  });

  it("活動レポートありの押下で適用済みが切り替わり、そのたびに1ページ目へ戻る", () => {
    const onResetPage = vi.fn();
    const { result } = renderHook(() =>
      useEventListFilters({ allTags: [], onResetPage }),
    );
    expect(result.current.appliedHasReport).toBe(false);

    act(() => {
      result.current.toggleHasReport();
    });
    expect(result.current.appliedHasReport).toBe(true);

    act(() => {
      result.current.toggleHasReport();
    });
    expect(result.current.appliedHasReport).toBe(false);
    expect(onResetPage).toHaveBeenCalledTimes(2);
  });

  it("地域・条件のクリアでは活動レポートありは解除されない", () => {
    const { result } = renderHook(() => useEventListFilters({ allTags: [] }));

    act(() => {
      result.current.toggleHasReport();
    });
    act(() => {
      result.current.clearRegions();
      result.current.clearConditions();
    });

    expect(result.current.appliedHasReport).toBe(true);
  });
});
