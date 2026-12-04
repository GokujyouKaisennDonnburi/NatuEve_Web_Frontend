import { describe, expect, it } from "vitest";

import {
  countAppliedConditions,
  countRegionSelections,
  getConditionFilterLabel,
  getRegionFilterLabel,
} from "@/utils/eventFilterCount";
import {
  toggleCityInState,
  togglePrefectureInState,
  toggleRegionInState,
  type RegionSelection,
} from "@/utils/regionFilterState";

const emptySelection: RegionSelection = {
  regions: [],
  prefectures: [],
  cities: [],
};

// 地域ボタンの選択数表示のための件数算出を検証する。
// 地方・都道府県の選択は配下の市区町村へ展開されるため、
// 「ユーザーが選択した感覚の件数(最上位の選択数)」になることを確認する。
describe("countRegionSelections", () => {
  it("未選択なら 0 件", () => {
    expect(countRegionSelections(emptySelection)).toBe(0);
  });

  it("市区町村 1 件の選択は 1 件", () => {
    const selection = toggleCityInState(emptySelection, "兵庫県", "神戸市");
    expect(countRegionSelections(selection)).toBe(1);
  });

  it("同一都道府県の市区町村 2 件の選択は 2 件", () => {
    const selection = toggleCityInState(
      toggleCityInState(emptySelection, "兵庫県", "神戸市"),
      "兵庫県",
      "姫路市",
    );
    expect(countRegionSelections(selection)).toBe(2);
  });

  it("都道府県 1 件の選択は配下の市区町村を展開しても 1 件", () => {
    const selection = togglePrefectureInState(emptySelection, "兵庫県");
    expect(countRegionSelections(selection)).toBe(1);
  });

  it("地方 1 件の選択は配下を展開しても 1 件", () => {
    const selection = toggleRegionInState(emptySelection, "近畿");
    expect(countRegionSelections(selection)).toBe(1);
  });

  it("地方と他の地方の都道府県の選択は合計になる", () => {
    const selection = togglePrefectureInState(
      toggleRegionInState(emptySelection, "近畿"),
      "東京都",
    );
    expect(countRegionSelections(selection)).toBe(2);
  });

  it("都道府県と他の都道府県の市区町村の選択は合計になる", () => {
    const selection = toggleCityInState(
      togglePrefectureInState(emptySelection, "兵庫県"),
      "東京都",
      "八王子市",
    );
    expect(countRegionSelections(selection)).toBe(2);
  });
});

describe("getRegionFilterLabel", () => {
  it("未選択なら「地域」", () => {
    expect(getRegionFilterLabel(emptySelection)).toBe("地域");
  });

  it("市区町村1件なら都道府県名を付けず「地域：神戸市」", () => {
    const selection = toggleCityInState(emptySelection, "兵庫県", "神戸市");
    expect(getRegionFilterLabel(selection)).toBe("地域：神戸市");
  });

  it("都道府県1件なら「地域：兵庫県」", () => {
    const selection = togglePrefectureInState(emptySelection, "兵庫県");
    expect(getRegionFilterLabel(selection)).toBe("地域：兵庫県");
  });

  it("地方1件なら「地域：近畿」", () => {
    const selection = toggleRegionInState(emptySelection, "近畿");
    expect(getRegionFilterLabel(selection)).toBe("地域：近畿");
  });

  it("複数選択なら「地域（2）」", () => {
    const selection = togglePrefectureInState(
      togglePrefectureInState(emptySelection, "兵庫県"),
      "大阪府",
    );
    expect(getRegionFilterLabel(selection)).toBe("地域（2）");
  });
});

describe("getConditionFilterLabel", () => {
  const allTags = [
    { id: "tag-1", name: "ホタル" },
    { id: "tag-2", name: "干潟" },
  ];

  it("未適用なら「絞り込み」", () => {
    expect(
      getConditionFilterLabel(
        {
          tagIds: [],
          statuses: [],
          freeOnly: false,
          minPrice: undefined,
          maxPrice: undefined,
        },
        allTags,
      ),
    ).toBe("絞り込み");
  });

  it("タグ1件なら「絞り込み：ホタル」", () => {
    expect(
      getConditionFilterLabel(
        {
          tagIds: ["tag-1"],
          statuses: [],
          freeOnly: false,
          minPrice: undefined,
          maxPrice: undefined,
        },
        allTags,
      ),
    ).toBe("絞り込み：ホタル");
  });

  it("適用済みのタグが一覧に見つからないなら「絞り込み（1）」", () => {
    expect(
      getConditionFilterLabel(
        {
          tagIds: ["deleted-tag"],
          statuses: [],
          freeOnly: false,
          minPrice: undefined,
          maxPrice: undefined,
        },
        allTags,
      ),
    ).toBe("絞り込み（1）");
  });

  it("開催状態1件なら「絞り込み：開催前」", () => {
    expect(
      getConditionFilterLabel(
        {
          tagIds: [],
          statuses: ["upcoming"],
          freeOnly: false,
          minPrice: undefined,
          maxPrice: undefined,
        },
        allTags,
      ),
    ).toBe("絞り込み：開催前");
  });

  it("無料のみなら「絞り込み：無料のみ」", () => {
    expect(
      getConditionFilterLabel(
        {
          tagIds: [],
          statuses: [],
          freeOnly: true,
          minPrice: undefined,
          maxPrice: undefined,
        },
        allTags,
      ),
    ).toBe("絞り込み：無料のみ");
  });

  it("価格指定なら「絞り込み：価格」", () => {
    expect(
      getConditionFilterLabel(
        {
          tagIds: [],
          statuses: [],
          freeOnly: false,
          minPrice: 100,
          maxPrice: 500,
        },
        allTags,
      ),
    ).toBe("絞り込み：価格");
  });

  it("複数適用なら「絞り込み（2）」", () => {
    expect(
      getConditionFilterLabel(
        {
          tagIds: ["tag-1"],
          statuses: ["upcoming"],
          freeOnly: false,
          minPrice: undefined,
          maxPrice: undefined,
        },
        allTags,
      ),
    ).toBe("絞り込み（2）");
  });
});

describe("countAppliedConditions", () => {
  it("未適用なら 0 件", () => {
    expect(
      countAppliedConditions({
        tagIds: [],
        statuses: [],
        freeOnly: false,
        minPrice: undefined,
        maxPrice: undefined,
      }),
    ).toBe(0);
  });

  it("タグと開催状態の選択数を合計する", () => {
    expect(
      countAppliedConditions({
        tagIds: ["tag-1", "tag-2", "tag-3"],
        statuses: ["upcoming"],
        freeOnly: false,
        minPrice: undefined,
        maxPrice: undefined,
      }),
    ).toBe(4);
  });

  it("無料のみのチェックは 1 件として数える", () => {
    expect(
      countAppliedConditions({
        tagIds: [],
        statuses: [],
        freeOnly: true,
        minPrice: undefined,
        maxPrice: undefined,
      }),
    ).toBe(1);
  });

  it("価格は下限と上限を合わせて 1 件として数える", () => {
    expect(
      countAppliedConditions({
        tagIds: [],
        statuses: [],
        freeOnly: false,
        minPrice: 100,
        maxPrice: 500,
      }),
    ).toBe(1);
    expect(
      countAppliedConditions({
        tagIds: [],
        statuses: [],
        freeOnly: false,
        minPrice: undefined,
        maxPrice: 500,
      }),
    ).toBe(1);
  });
});
