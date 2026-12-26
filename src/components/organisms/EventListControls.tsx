"use client";

import { FilterPillButton } from "@/components/atoms/FilterPillButton";
import { SortButton, type SortOption } from "@/components/atoms/SortButton";
import { SearchBar } from "@/components/molecules/SearchBar";
import { Button } from "@/components/ui/button";
import { type Ref, useState } from "react";

type EventListControlsProps = {
  id?: string;
  // 「検索に戻る」の戻り先として、スクロール位置の計算とフォーカスに使う
  ref?: Ref<HTMLElement>;
  searchInitialValue: string;
  onSearch: (query: string) => void;
  // 「地域」ボタンの押下で地域選択モーダルを開く
  onRegionClick: () => void;
  // 地域ボタンの表示ラベル(未選択「地域」/ 1件「地域：北海道」/ 複数「地域（2）」)
  regionFilterLabel: string;
  // 「活動レポートあり」での絞り込みが有効か。押下のたびに onHasReportToggle で切り替える
  hasReport: boolean;
  onHasReportToggle: () => void;
  sortOptions: SortOption[];
  sortValue: SortOption["value"];
  onSortChange: (value: string) => void;
  // 「絞り込み」ボタンの押下で絞り込みモーダルを開く
  onFilterClick: () => void;
  // 絞り込みボタンの表示ラベル(未選択「絞り込み」/ 1件「絞り込み：ホタル」/ 複数「絞り込み（2）」)
  conditionFilterLabel: string;
};

// イベント一覧のコントロール(検索バー・地域/検索/活動レポートあり/絞り込み/並び替えの各ボタン)を並べる容器。
// スクロールには追従させず、ページの流れの中に置く。
// 入力欄→検索→地域→活動レポートあり→絞り込み→並び替えの順に並べる。入力欄と検索ボタンはどの画面サイズでも必ず隣り合わせる。
// 縦長比率では「入力欄＋検索」の行とそれ以外のボタンの行の2行にし、どちらの行も画面幅いっぱいに広げる。
// 横長比率(desktop バリアント)では1行に収め、入力欄に最大幅を付けて行全体を中央に揃える。
// ただし幅の狭い横長画面(スマホの横向きなど)で入力欄が潰れないよう、「入力欄＋検索」に最小幅を付け、
// 1行に収まらないときはそれ以外のボタンを次の行へ折り返して中央に揃える。
// ヒーローの下端に入力欄の高さの半分だけ重ね、重なった部分も押せるようヒーローより手前に置く。固定ヘッダー(z-40)よりは奥にする。
// 縦長比率で地域・活動レポートあり・絞り込みボタンを行の幅いっぱいに等分するための上書き。
// スマホ幅(sm 未満)では等分すると短いラベルのボタンにも同じ幅を取られて「レポートあり」が収まらないため、
// 左右の余白を詰め、ラベルの長さに応じた幅を基準に残りの幅を分け合う。
// 文字は 14px を基本とし、画面幅 390px 未満では幅に合わせて縮める(下限 12px。344px で 12px になる)。
// 344px 未満では 12px でも収まらず、末尾が「…」で省略される。
// 並び替えボタン(高さ 52px)と高さを揃え、長いラベルは末尾を「…」で省略する。
// 横長比率では FilterPillButton 本来の見た目(高さ 38px・余白 19px・14px・ラベル幅)に戻す
const STRETCH_PILL_CLASS =
  "block h-[52px] min-w-0 flex-auto shrink truncate px-2.5 text-center text-[clamp(12px,calc(5.7vw-7.6px),14px)] leading-[50px] sm:flex-1 sm:px-[19px] sm:text-sm desktop:inline-flex desktop:h-[38px] desktop:flex-none desktop:shrink-0 desktop:px-[19px] desktop:text-sm desktop:leading-5";

export function EventListControls({
  id,
  ref,
  searchInitialValue,
  onSearch,
  onRegionClick,
  regionFilterLabel,
  hasReport,
  onHasReportToggle,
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
    // 「検索に戻る」でフォーカスを受け取るため tabIndex={-1} を付ける。操作できる要素ではないため、フォーカス枠は出さない。
    // scroll-margin は、ヒーローの「イベント一覧を見る」で移動したときに固定ヘッダーへ隠れないようにするため
    <search
      id={id}
      ref={ref}
      tabIndex={-1}
      aria-label="イベントの検索と絞り込み"
      className="relative z-10 -mt-[calc(var(--search-bar-height)/2)] mb-3.5 block scroll-mt-[calc(var(--site-header-height)+16px)] outline-none sm:mb-5 desktop:mb-[22px]"
    >
      <div className="flex flex-col gap-2.5 sm:gap-3 desktop:flex-row desktop:flex-wrap desktop:items-center desktop:justify-center desktop:gap-4">
        {/* 入力欄と検索ボタンはセットで扱い、どの画面サイズでも折り返さず横に並べる。
            縦長比率では検索ボタンの高さを入力欄に揃える */}
        <div className="flex w-full min-w-0 items-center gap-3 desktop:min-w-[400px] desktop:max-w-[640px] desktop:flex-1">
          <div className="min-w-0 flex-1">
            <SearchBar
              value={query}
              onValueChange={setQuery}
              onSearch={submitQuery}
              className="w-full"
            />
          </div>
          <Button
            type="button"
            onClick={() => submitQuery(query)}
            className="h-(--search-bar-height) shrink-0 px-6 desktop:h-[38px] bg-[#97C459] hover:bg-[#97C459]/90 rounded-full text-[15px] font-bold leading-[22px] text-[#1E2C10]"
          >
            検索
          </Button>
        </div>
        {/* 地域・活動レポートあり・絞り込み・並び替えを同じ行に並べる。
            縦長比率では地域・活動レポートあり・絞り込みを等幅で伸ばして行の幅いっぱいに広げ(スマホ幅ではラベルの長さに応じて伸ばす)、
            横長比率では検索ボタンに続けて1行で並べる */}
        <div className="flex w-full items-center gap-1.5 sm:gap-3 desktop:w-auto desktop:shrink-0">
          <FilterPillButton
            label={regionFilterLabel}
            onClick={onRegionClick}
            className={STRETCH_PILL_CLASS}
          />
          {/* スマホ幅ではボタンの行に収まるよう「レポートあり」と短く表示する */}
          <FilterPillButton
            label="活動レポートあり"
            shortLabel="レポートあり"
            pressed={hasReport}
            onClick={onHasReportToggle}
            className={STRETCH_PILL_CLASS}
          />
          <FilterPillButton
            label={conditionFilterLabel}
            onClick={onFilterClick}
            className={STRETCH_PILL_CLASS}
          />
          {/* 見出しの「並び替え」は表示しない。読み上げ名は SortButton 側の既定値「並び替え」が使われる。
              縦長比率ではアイコンだけにし、選択中の並び順はページ側で件数の横に表示する */}
          <SortButton
            iconOnlyBelowDesktop
            className="shrink-0"
            options={sortOptions}
            value={sortValue}
            onChange={onSortChange}
          />
        </div>
      </div>
    </search>
  );
}
