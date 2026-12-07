"use client";

import { cn } from "@/lib/utils";
import { getSiteHeaderHeight } from "@/utils/scroll";
import { ArrowUp } from "lucide-react";
import type { RefObject } from "react";

// 戻った先の見出しの上端と、ヘッダーの下端との間に空ける余白(px)
const LANDING_GAP = 16;

type BackToSearchButtonProps = {
  // 戻り先の見出し。フォーカスを受け取れるよう tabIndex={-1} を付けておく
  targetRef: RefObject<HTMLElement | null>;
  // 出すかどうか。useBackToSearchVisibility の結果を渡す
  visible: boolean;
};

// イベント一覧を下まで見た人が、検索条件を変えるために見出し「イベントを探す」へ戻るための、
// 画面右下に固定したボタン。
// 隠すときは位置を動かさず opacity と pointer-events だけを切り替える。
// display や visibility では隠さず、隠れている間も Tab で到達でき、フォーカスが来たら表示する。
// PillButton・ui/button は配色や高さ・フォーカス枠が固定されていて上書きが多くなるため、素の button で作る。
export function BackToSearchButton({
  targetRef,
  visible,
}: Readonly<BackToSearchButtonProps>) {
  const handleClick = () => {
    const target = targetRef.current;
    if (!target) {
      return;
    }
    // ヘッダーは上に固定されているため、その高さと余白の分だけ手前で止める
    const top =
      target.getBoundingClientRect().top +
      window.scrollY -
      getSiteHeaderHeight() -
      LANDING_GAP;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: Math.max(0, top),
      // html に scroll-behavior: smooth を指定しているため、"auto" ではなく "instant" で一瞬で移動させる
      behavior: prefersReducedMotion ? "instant" : "smooth",
    });
    // 読み上げとキーボードの位置も見出しへ戻す。スクロールは上の scrollTo に任せる
    target.focus({ preventScroll: true });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "fixed right-4 bottom-[calc(16px+env(safe-area-inset-bottom))] z-30 inline-flex h-12 items-center gap-1.5 rounded-full border-2 border-white bg-[#4A661F] pr-[18px] pl-[14px] text-[15px] font-bold leading-none text-white shadow-[0_2px_6px_rgba(39,46,36,.18),0_8px_20px_rgba(39,46,36,.18)] transition-opacity duration-200 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
        "sm:right-8 sm:bottom-[calc(32px+env(safe-area-inset-bottom))] sm:h-[52px] sm:text-base",
        visible
          ? "opacity-100"
          : "pointer-events-none opacity-0 focus-visible:pointer-events-auto focus-visible:opacity-100",
      )}
    >
      <ArrowUp aria-hidden="true" className="size-5 shrink-0" />
      検索に戻る
    </button>
  );
}
