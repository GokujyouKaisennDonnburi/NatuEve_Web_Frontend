"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { useId, type ReactNode } from "react";

type SearchBarProps = {
  // 入力値。検索ボタンを容器の外に置けるよう、入力値は親が管理する
  value: string;
  onValueChange: (value: string) => void;
  // 検索の確定(検索ボタン押下 / Enter)で呼ばれる。前後の空白の除去は呼び出し側が行う
  onSearch: (query: string) => void;
  placeholder?: string;
  // 入力欄と検索ボタンの間に差し込む要素(イベント一覧では「地域」ボタン)。
  // 省略した場合は検索ボタンのみの従来の見た目になる
  actions?: ReactNode;
  className?: string;
};

export function SearchBar({
  value,
  onValueChange,
  onSearch,
  placeholder = "キーワード・主催者名・場所で探す（例: ホタル、干潟）",
  actions,
  className = "",
}: Readonly<SearchBarProps>) {
  const inputId = useId();

  const submitSearch = () => {
    onSearch(value);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submitSearch();
    }
  };

  return (
    // 高さは globals.css の --search-bar-height が単一のソース。
    // TSX のクラスと二重管理しないため直接の数値指定はしない
    <div
      className={cn(
        "flex items-center h-(--search-bar-height) w-full bg-white border border-[#E3E8DF] shadow-[0px_1px_2px_rgba(39,46,36,0.05)] rounded-full",
        className,
      )}
    >
      <div className="relative flex-1 h-full">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-[19px] top-1/2 -translate-y-1/2 h-[18px] w-[18px] text-[#A8B1A2]"
        />
        <label htmlFor={inputId} className="sr-only">
          {placeholder}
        </label>
        <Input
          id={inputId}
          type="search"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          // w-auto で ui/input の w-full を打ち消さないと absolute 時に
          // right-[10px] が無視され、テキストボックスが後続の要素(地域ボタン・
          // 検索ボタン)の下まで重なって押せなくなる。
          // right-[10px] はテキストボックス右端(= ネイティブのクリアボタン
          // (×)の描画位置)と後続の要素の間の余白
          className="absolute left-[47px] right-[10px] w-auto top-1/2 -translate-y-1/2 h-[23px] border-0 bg-transparent p-0 text-[15px] leading-[22px] text-[#757575] placeholder:text-[#757575] shadow-none focus-visible:ring-0 [&::-webkit-search-decoration]:hidden"
          autoComplete="off"
        />
      </div>
      {/* actions は検索ボタンと同じく幅を固定するため、入力欄はflex-1の範囲で縮む */}
      {actions && (
        <div className="mr-[10px] flex shrink-0 items-center">{actions}</div>
      )}
      <Button
        type="button"
        onClick={submitSearch}
        className="shrink-0 mr-[17px] h-[38px] px-6 bg-[#97C459] hover:bg-[#97C459]/90 rounded-full text-[15px] font-bold leading-[22px] text-[#1E2C10]"
      >
        検索
      </Button>
    </div>
  );
}
