"use client";

import { getSiteHeaderHeight } from "@/utils/scroll";
import { type RefObject, useEffect, useState } from "react";

// 同じ向きへ続けてこの量(px)以上スクロールしたら、出す・隠すを切り替える。
// 指の小さな揺れで出たり消えたりしないための遊び
export const BACK_TO_SEARCH_SCROLL_THRESHOLD = 24;

// イベント一覧の「検索に戻る」ボタンを出すかどうかを返す。
// listStartRef(件数表示の行)の上端がヘッダーの下端より上に行ったら「一覧の中にいる」とみなし、
// その間だけ、上へ続けて閾値以上スクロールしたら出し、下へ続けて閾値以上スクロールしたら隠す。
// 一覧の中にいないとき(件数表示が見えている、またはそれより上)と、ページを開いた直後は隠す。
// scroll は passive で受け、処理は requestAnimationFrame で1フレームにまとめる。
// state は表示が変わるときだけ更新し、スクロールのたびに描画し直さないようにする。
export function useBackToSearchVisibility(
  listStartRef: RefObject<HTMLElement | null>,
): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    // 同じ向きへ続けて動いた量。下向きを正、上向きを負で数え、向きが変わったら 0 から数え直す
    let accumulated = 0;
    let isVisible = false;
    // 1フレーム分の処理を予約済みか。予約中の scroll はまとめて1回の update で扱う
    let ticking = false;
    let frameId = 0;

    const update = () => {
      ticking = false;
      const scrollY = window.scrollY;
      const delta = scrollY - lastScrollY;
      lastScrollY = scrollY;

      const listStart = listStartRef.current;
      const isInList =
        listStart !== null &&
        listStart.getBoundingClientRect().top < getSiteHeaderHeight();

      let next = isVisible;
      if (!isInList) {
        accumulated = 0;
        next = false;
      } else if (delta !== 0) {
        if (accumulated !== 0 && Math.sign(delta) !== Math.sign(accumulated)) {
          accumulated = 0;
        }
        accumulated += delta;
        if (accumulated <= -BACK_TO_SEARCH_SCROLL_THRESHOLD) {
          next = true;
        } else if (accumulated >= BACK_TO_SEARCH_SCROLL_THRESHOLD) {
          next = false;
        }
      }

      if (next !== isVisible) {
        isVisible = next;
        setVisible(next);
      }
    };

    const handleScroll = () => {
      if (ticking) {
        return;
      }
      ticking = true;
      frameId = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (ticking) {
        cancelAnimationFrame(frameId);
      }
    };
  }, [listStartRef]);

  return visible;
}
