"use client";

import { cn } from "@/lib/utils";
import { ArrowUpDown } from "lucide-react";

export type SortOption = {
  value: string;
  label: string;
};

type SortButtonProps = {
  options: SortOption[];
  value: string;
  onChange: (value: string) => void;
  label?: string;
  // true のとき、縦長比率(desktop バリアント以外)では選択中のラベルを隠し、アイコンだけの丸いボタンにする。
  // 選択中の並び順は呼び出し側で別の場所に表示する想定
  iconOnlyBelowDesktop?: boolean;
  className?: string;
};

export function SortButton({
  options,
  value,
  onChange,
  label,
  iconOnlyBelowDesktop = false,
  className,
}: Readonly<SortButtonProps>) {
  const selectedLabel =
    options.find((option) => option.value === value)?.label ?? "";

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      {label && (
        <span className="text-[13px] leading-[19px] text-[#838C7D] font-normal">
          {label}
        </span>
      )}
      {/* select 自体は透過でフォーカス位置が視認できないため、
          選択中の select にフォーカスが当たった際は :has() 経由で
          コンテナ側にフォーカスリングを表示する */}
      <div
        className={cn(
          "relative inline-flex items-center h-[52px] bg-white border border-[#CDD4C8] rounded-full px-[17px] gap-2 transition-shadow hover:shadow-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-(--brand-green)/30",
          iconOnlyBelowDesktop &&
            "w-[52px] justify-center px-0 desktop:w-auto desktop:justify-start desktop:px-[17px]",
        )}
      >
        <ArrowUpDown
          className={cn(
            "h-[14px] w-[14px] text-[#3A4237] shrink-0",
            // アイコンだけのときは押せる場所だとわかるよう少し大きくする
            iconOnlyBelowDesktop && "h-5 w-5 desktop:h-[14px] desktop:w-[14px]",
          )}
        />
        {/* 選択中の値は透過 select の下に表示テキストとして描画する */}
        <span
          className={cn(
            "text-sm font-bold leading-5 text-[#3A4237]",
            iconOnlyBelowDesktop && "hidden desktop:inline",
          )}
        >
          {selectedLabel}
        </span>
        {/* ネイティブ select はクリック判定がセレクト要素自体にしかないため、
            透過 select をボタン全体に被せてボタン全体をクリック可能にしている */}
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label={label ?? "並び替え"}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
