"use client";

import { FilterPillButton } from "@/components/atoms/FilterPillButton";
import { SortButton, type SortOption } from "@/components/atoms/SortButton";
import { SearchBar } from "@/components/molecules/SearchBar";
import { Button } from "@/components/ui/button";
import { useState, type Ref } from "react";

type EventListControlsProps = {
  searchInitialValue: string;
  onSearch: (query: string) => void;
  // 「地域」ボタンの押下で地域選択モーダルを開く
  onRegionClick: () => void;
  // 地域ボタンの表示ラベル(未選択「地域」/ 1件「地域：北海道」/ 複数「地域（2）」)
  regionFilterLabel: string;
  sortOptions: SortOption[];
  sortValue: SortOption["value"];
  onSortChange: (value: string) => void;
  // 「絞り込み」ボタンの押下で絞り込みモーダルを開く
  onFilterClick: () => void;
  // 絞り込みボタンの表示ラベル(未選択「絞り込み」/ 1件「絞り込み：ホタル」/ 複数「絞り込み（2）」)
  conditionFilterLabel: string;
  // 粘着位置の計測用。ページ側で useStickyClip に渡す
  ref?: Ref<HTMLDivElement>;
};

// イベント一覧のコントロール(検索バー・地域/検索/絞り込み/並び替えの各ボタン)を
// ヘッダー直下に粘着(フローティング)表示させる容器。
// 地域ボタンと検索ボタンは検索エリアの外に置き、入力欄→地域→検索→絞り込み→並び替えの順に並べる。
// 縦長比率では入力欄の行とボタンの行の2行にし、ボタンの行は幅が足りなければ折り返して中央に揃える。
// 横長比率(desktop バリアント)では1行に収め、入力欄に最大幅を付けて行全体を中央に揃える。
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
  regionFilterLabel,
  sortOptions,
  sortValue,
  onSortChange,
  onFilterClick,
  conditionFilterLabel,
  ref,
}: Readonly<EventListControlsProps>) {
  // 検索ボタンが入力欄の外から入力値を参照できるよう、検索の下書き入力はここで保持する
  const [query, setQuery] = useState(searchInitialValue);
  // 検索ボタン押下・Enter のいずれの確定経路もここを経由する。
  // 前後の空白を取り除いた値で入力欄を整形し、一覧の検索クエリとしてページへ渡す
  const submitQuery = (raw: string) => {
    const trimmed = raw.trim();
    setQuery(trimmed);
    onSearch(trimmed);
  };

  return (
    <div
      ref={ref}
      // 粘着位置はヘッダー直下からマージン(gap)を空けてフローティング感を出す。
      // 数値は globals.css の --event-list-controls-gap が単一のソース
      className="sticky top-[calc(var(--site-header-height)_+_var(--event-list-controls-gap))] z-30 mb-[47px] desktop:mb-[68px]"
    >
      <div className="pointer-events-none flex flex-col gap-3 desktop:flex-row desktop:items-center desktop:justify-center desktop:gap-4">
        <div className="pointer-events-auto w-full min-w-0 desktop:max-w-[560px] desktop:flex-1">
          <SearchBar
            value={query}
            onValueChange={setQuery}
            onSearch={submitQuery}
            className="w-full"
          />
        </div>
        {/* 地域・検索・絞り込み・並び替えを同じ行に並べる。
            縦長比率では幅が足りなければ折り返して中央揃え、横長比率では入力欄に続けて1行で並べる */}
        <div className="pointer-events-auto flex w-full flex-wrap items-center justify-center gap-3 desktop:w-auto desktop:shrink-0 desktop:flex-nowrap">
          <FilterPillButton label={regionFilterLabel} onClick={onRegionClick} />
          <Button
            type="button"
            onClick={() => submitQuery(query)}
            className="h-[38px] px-6 bg-[#97C459] hover:bg-[#97C459]/90 rounded-full text-[15px] font-bold leading-[22px] text-[#1E2C10]"
          >
            検索
          </Button>
          <FilterPillButton
            label={conditionFilterLabel}
            onClick={onFilterClick}
          />
          {/* 見出しの「並び替え」は表示しない。読み上げ名は SortButton 側の既定値「並び替え」が使われる */}
          <SortButton
            options={sortOptions}
            value={sortValue}
            onChange={onSortChange}
          />
        </div>
      </div>
    </div>
  );
}
