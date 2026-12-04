import { REGIONS } from "@/constants/regions";
import {
  buildCityKey,
  getPrefectureStatus,
  getRegionStatus,
  type RegionSelection,
} from "@/utils/regionFilterState";

// 地域フィルターでユーザーが選択した件数を、地域ボタンに表示するために数える。
// 地方・都道府県の選択は配下の市区町村へ展開されて状態に保持されるため、
// 配下を持つノードが全選択(checked)の間は配下を数えず、最上位の選択のみを
// 1件として数える(例: 「近畿」を1つ選択しただけなら 1 件になる)。
export function countRegionSelections(selection: RegionSelection): number {
  const cityKeys = new Set(selection.cities);
  let count = 0;

  for (const region of REGIONS) {
    if (getRegionStatus(selection, region.name) === "checked") {
      count++;
      continue;
    }

    for (const prefecture of region.prefectures) {
      if (getPrefectureStatus(selection, prefecture.name) === "checked") {
        count++;
        continue;
      }

      // 一部だけ選択されている都道府県は、選択済みの市区町村を個別に数える
      for (const city of prefecture.cities) {
        if (cityKeys.has(buildCityKey(prefecture.name, city.name))) {
          count++;
        }
      }
    }
  }

  return count;
}
