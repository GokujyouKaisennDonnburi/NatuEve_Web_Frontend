"use client";

import { getSiteHeaderHeight } from "@/utils/scroll";
import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

// 同じ向きへ続けてこの量(px)以上スクロールしたら、出す・隠すを切り替える。
// 指の小さな揺れで出たり消えたりしないための遊び
export const BACK_TO_SEARCH_SCROLL_THRESHOLD = 24;

// イベント一覧の「検索に戻る」ボタンを出すかどうかを返す。
// listStartRef(見出しと件数の行)の上端がヘッダーの下端より上に行ったら「一覧の中にいる」とみなし、
// その間だけ、上へ続けて閾値以上スクロールしたら出し、下へ続けて閾値以上スクロールしたら隠す。
// 一覧の中にいないとき(見出しと件数の行が見えている、またはそれより上)と、ページを開いた直後は隠す。
// scroll は passive で受け、処理は requestAnimationFrame で1フレームにまとめる。
// state は表示が変わるときだけ更新し、スクロールのたびに描画し直さないようにする。
//
// hideUntilAboveList は、ページ送りのように画面側が上へスクロールさせるときに呼ぶ。
// 呼んでから一覧より上に戻るまでは、上へのスクロールでも出さない。
// 呼ばないと、見出しと件数の行が見えるまでの上への移動を人の操作と区別できず、ボタンが一瞬出てすぐ消える。
export function useBackToSearchVisibility(
  listStartRef: RefObject<HTMLElement | null>,
): { visible: boolean; hideUntilAboveList: () => void } {
  const [visible, setVisible] = useState(false);
  // scroll の処理と hideUntilAboveList の両方から読み書きするため ref で持つ
  const isVisibleRef = useRef(false);
  const isSuppressedRef = useRef(false);

  const applyVisible = useCallback((next: boolean) => {
    if (next === isVisibleRef.current) {
      return;
    }
    isVisibleRef.current = next;
    setVisible(next);
  }, []);

  const hideUntilAboveList = useCallback(() => {
    isSuppressedRef.current = true;
    applyVisible(false);
  }, [applyVisible]);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    // 同じ向きへ続けて動いた量。下向きを正、上向きを負で数え、向きが変わったら 0 から数え直す
    let accumulated = 0;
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

      if (!isInList) {
        accumulated = 0;
        isSuppressedRef.current = false;
        applyVisible(false);
        return;
      }
      if (isSuppressedRef.current || delta === 0) {
        return;
      }
      if (accumulated !== 0 && Math.sign(delta) !== Math.sign(accumulated)) {
        accumulated = 0;
      }
      accumulated += delta;
      if (accumulated <= -BACK_TO_SEARCH_SCROLL_THRESHOLD) {
        applyVisible(true);
      } else if (accumulated >= BACK_TO_SEARCH_SCROLL_THRESHOLD) {
        applyVisible(false);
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
  }, [listStartRef, applyVisible]);

  return { visible, hideUntilAboveList };
}
