"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { useId } from "react";

type SearchBarProps = {
  // 入力値。検索ボタンが容器の外にいるため、入力値は親が管理する
  value: string;
  onValueChange: (value: string) => void;
  // 検索の確定(Enter 押下)で呼ばれる。前後の空白の除去は呼び出し側が行う
  onSearch: (query: string) => void;
  placeholder?: string;
  className?: string;
};

// キーワード検索の入力欄のみのピル。検索ボタン・地域ボタンは
// イベント一覧のコントロール帯(EventListControls)が隣に並べて描画する。
export function SearchBar({
  value,
  onValueChange,
  onSearch,
  placeholder = "キーワード・主催者名・場所で探す（例: ホタル、干潟）",
  className = "",
}: Readonly<SearchBarProps>) {
  const inputId = useId();

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      onSearch(value);
    }
  };

  return (
    // 高さは globals.css の --search-bar-height が単一のソース。
    // TSX のクラスと二重管理しないため直接の数値指定はしない。
    // 入力欄自体の枠は消しているため、フォーカスの枠はピル側に出す
    <div
      className={cn(
        "flex items-center h-(--search-bar-height) w-full bg-white border border-[#E3E8DF] shadow-[0_6px_18px_rgba(60,90,60,0.14)] rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#5F8530]",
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
          // right-[10px] が無視され、テキストボックスがピルの右端まで
          // 広がりすぎてネイティブのクリアボタン(×)が枠に食い込むための余白
          className="absolute left-[47px] right-[10px] w-auto top-1/2 -translate-y-1/2 h-[23px] text-ellipsis border-0 bg-transparent p-0 text-[15px] leading-[22px] text-[#757575] placeholder:text-[#757575] shadow-none focus-visible:ring-0 [&::-webkit-search-decoration]:hidden"
          autoComplete="off"
        />
      </div>
    </div>
  );
}
