"use client";

import { FilterPillButton } from "@/components/atoms/FilterPillButton";
import { SortButton, type SortOption } from "@/components/atoms/SortButton";
import { SearchBar } from "@/components/molecules/SearchBar";
import { Button } from "@/components/ui/button";
import { useState } from "react";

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
};

// イベント一覧のコントロール(検索バー・地域/検索/絞り込み/並び替えの各ボタン)を並べる容器。
// スクロールには追従させず、ページの流れの中に置く。
// 地域ボタンと検索ボタンは検索エリアの外に置き、入力欄→地域→検索→絞り込み→並び替えの順に並べる。
// 縦長比率では入力欄の行とボタンの行の2行にし、ボタンの行は幅が足りなければ折り返して中央に揃える。
// 横長比率(desktop バリアント)では1行に収め、入力欄に最大幅を付けて行全体を中央に揃える。
// 下の件数表示との間は、検索まわりとひと続きに見えるよう狭め(モバイル 24px / デスクトップ 32px)にする。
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
    <div className="mb-6 desktop:mb-8">
      <div className="flex flex-col gap-3 desktop:flex-row desktop:items-center desktop:justify-center desktop:gap-4">
        <div className="w-full min-w-0 desktop:max-w-[560px] desktop:flex-1">
          <SearchBar
            value={query}
            onValueChange={setQuery}
            onSearch={submitQuery}
            className="w-full"
          />
        </div>
        {/* 地域・検索・絞り込み・並び替えを同じ行に並べる。
            縦長比率では幅が足りなければ折り返して中央揃え、横長比率では入力欄に続けて1行で並べる */}
        <div className="flex w-full flex-wrap items-center justify-center gap-3 desktop:w-auto desktop:shrink-0 desktop:flex-nowrap">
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
