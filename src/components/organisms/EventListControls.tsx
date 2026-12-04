"use client";

import { FilterPillButton } from "@/components/atoms/FilterPillButton";
import { SortButton, type SortOption } from "@/components/atoms/SortButton";
import { SearchBar } from "@/components/molecules/SearchBar";
import { useState, type Ref } from "react";

type EventListControlsProps = {
  searchInitialValue: string;
  onSearch: (query: string) => void;
  // 「地域」ボタンの押下で地域選択モーダルを開く
  onRegionClick: () => void;
  // 地域の適用済み選択数。「地域（2）」のようにボタンに表示する
  regionFilterCount: number;
  sortOptions: SortOption[];
  sortValue: SortOption["value"];
  onSortChange: (value: string) => void;
  // 「絞り込み」ボタンの押下で絞り込みモーダルを開く
  onFilterClick: () => void;
  // 絞り込みの適用済み条件数。「絞り込み（2）」のようにボタンに表示する
  conditionFilterCount: number;
  // 粘着位置の計測用。ページ側で useStickyClip に渡す
  ref?: Ref<HTMLDivElement>;
};

// イベント一覧のコントロール(検索バー・絞り込みボタン・並び替え)を
// ヘッダー直下に粘着(フローティング)表示させる容器。
// 縦長比率では検索バーの行とボタンの行の2行にし、
// 横長比率(desktop バリアント)では1行に収める。
// 各コントロールが本来持つデザインを優先するため容器自体には背景を付けず、
// スクロールで背後に潜ったカードはページ側の useStickyClip で
// この容器の下端を基準に切り取る。
// 容器は全幅で粘着するため、クリップが効く前の透過領域がカードのクリックを
// 奪わないよう pointer-events は検索バーとボタン群側でのみ有効にする(旧実装と同じ)。
// 下余白は旧構成(検索行 mb-[23px] + 絞り込み行 mb-6/desktop:mb-[45px])と
// 同じ合計値(モバイル 47px / デスクトップ 68px)を維持する。
export function EventListControls({
  searchInitialValue,
  onSearch,
  onRegionClick,
  regionFilterCount,
  sortOptions,
  sortValue,
  onSortChange,
  onFilterClick,
  conditionFilterCount,
  ref,
}: Readonly<EventListControlsProps>) {
  // 検索ボタンが入力欄の外から入力値を参照できるよう、検索の下書き入力はここで保持する
  const [query, setQuery] = useState(searchInitialValue);
  // 検索ボタン押下・Enter のいずれの確定経路もここで前後の空白を取り除いてページへ渡す
  const submitQuery = (raw: string) => {
    onSearch(raw.trim());
  };

  return (
    <div
      ref={ref}
      // 粘着位置はヘッダー直下からマージン(gap)を空けてフローティング感を出す。
      // 数値は globals.css の --event-list-controls-gap が単一のソース
      className="sticky top-[calc(var(--site-header-height)_+_var(--event-list-controls-gap))] z-30 mb-[47px] desktop:mb-[68px]"
    >
      <div className="pointer-events-none flex flex-col gap-3 desktop:flex-row desktop:items-center desktop:gap-4">
        <div className="pointer-events-auto w-full min-w-0 desktop:flex-1">
          <SearchBar
            value={query}
            onValueChange={setQuery}
            onSearch={submitQuery}
            className="w-full"
            // 地域ボタンは入力欄と検索ボタンの間に置く
            actions={
              <FilterPillButton
                label="地域"
                count={regionFilterCount}
                onClick={onRegionClick}
              />
            }
          />
        </div>
        <div className="pointer-events-auto flex w-full items-center justify-between gap-3 desktop:w-auto desktop:shrink-0 desktop:justify-end">
          {/* 絞り込みボタンは検索バーと並び替えの間に置く */}
          <FilterPillButton
            label="絞り込み"
            count={conditionFilterCount}
            onClick={onFilterClick}
          />
          <SortButton
            label="並び替え"
            options={sortOptions}
            value={sortValue}
            onChange={onSortChange}
          />
        </div>
      </div>
    </div>
  );
}
