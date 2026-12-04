import type { TagItem } from "@/types/tag";
import { REGIONS } from "@/constants/regions";
import {
  buildCityKey,
  getPrefectureStatus,
  getRegionStatus,
  type RegionSelection,
} from "@/utils/regionFilterState";

// 開催状態フィルターの選択肢。StatusFilter の表示と
// 絞り込みボタンの選択内容表示で共有する
export const EVENT_STATUS_FILTER_OPTIONS = [
  { id: "upcoming", label: "開催前" },
  { id: "ongoing", label: "開催中" },
  { id: "ended", label: "開催終了" },
] as const;

// 地域の選択を集計する。地方・都道府県の選択は配下の市区町村へ展開されて
// 状態に保持されるため、配下を持つノードが全選択(checked)の間は配下を数えず、
// 最上位の選択のみを 1 件として数える(例: 「近畿」を1つ選択しただけなら 1 件)。
// singleName は件数が 1 件のときの選択内容(ボタンの表示に使う)。
// 市区町村は都道府県名を前置しない名前を返す(「地域：神戸市」のように表示するため)。
function summarizeRegionSelection(selection: RegionSelection): {
  count: number;
  singleName: string | undefined;
} {
  const cityKeys = new Set(selection.cities);
  let count = 0;
  let singleName: string | undefined;

  for (const region of REGIONS) {
    if (getRegionStatus(selection, region.name) === "checked") {
      count++;
      singleName = count === 1 ? region.name : undefined;
      continue;
    }

    for (const prefecture of region.prefectures) {
      if (getPrefectureStatus(selection, prefecture.name) === "checked") {
        count++;
        singleName = count === 1 ? prefecture.name : undefined;
        continue;
      }

      // 一部だけ選択されている都道府県は、選択済みの市区町村を個別に数える
      for (const city of prefecture.cities) {
        if (cityKeys.has(buildCityKey(prefecture.name, city.name))) {
          count++;
          singleName = count === 1 ? city.name : undefined;
        }
      }
    }
  }

  return { count, singleName };
}

// 地域フィルターでユーザーが選択した件数を数える
export function countRegionSelections(selection: RegionSelection): number {
  return summarizeRegionSelection(selection).count;
}

// 地域ボタンの表示ラベル。1 件のときは「地域：北海道」のように選択内容を、
// 2 件以上のときは「地域（2）」のように件数を表示する
export function getRegionFilterLabel(selection: RegionSelection): string {
  const { count, singleName } = summarizeRegionSelection(selection);

  if (count === 0) return "地域";
  if (count === 1) return `地域：${singleName}`;
  return `地域（${count}）`;
}

// 絞り込みモーダルの条件(タグ・開催状態・価格)の適用済み選択数を数える。
// 価格は最小金額と最大金額を合わせて 1 件。
// 価格の絞り込みは API 未接続のため一覧には反映されないが、
// モーダルで適用した条件数としては数える。
export type AppliedConditions = {
  tagIds: readonly string[];
  statuses: readonly string[];
  freeOnly: boolean;
  minPrice: number | undefined;
  maxPrice: number | undefined;
};

export function countAppliedConditions(conditions: AppliedConditions): number {
  const hasPriceRange =
    conditions.minPrice !== undefined || conditions.maxPrice !== undefined;

  return (
    conditions.tagIds.length +
    conditions.statuses.length +
    (conditions.freeOnly ? 1 : 0) +
    (hasPriceRange ? 1 : 0)
  );
}

// 絞り込みボタンの表示ラベル。1 件のときは「絞り込み：ホタル」のように選択内容を、
// 2 件以上のときは「絞り込み（2）」のように件数を表示する。
// 適用済みのタグがタグ一覧から見つからない場合(適用後に削除された場合など)は
// 選択内容を表示できないため、件数表示へフォールバックする
export function getConditionFilterLabel(
  conditions: AppliedConditions,
  allTags: readonly TagItem[],
): string {
  const count = countAppliedConditions(conditions);

  if (count === 0) return "絞り込み";
  if (count > 1) return `絞り込み（${count}）`;

  let singleName: string | undefined;
  if (conditions.tagIds.length === 1) {
    singleName = allTags.find((tag) => tag.id === conditions.tagIds[0])?.name;
  } else if (conditions.statuses.length === 1) {
    singleName = EVENT_STATUS_FILTER_OPTIONS.find(
      (option) => option.id === conditions.statuses[0],
    )?.label;
  } else if (conditions.freeOnly) {
    singleName = "無料のみ";
  } else {
    singleName = "価格";
  }

  return singleName ? `絞り込み：${singleName}` : "絞り込み（1）";
}
