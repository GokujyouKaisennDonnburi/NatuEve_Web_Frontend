"use client";

import { cn } from "@/lib/utils";
import { useLayoutEffect, useRef, useState } from "react";

// この行数までは省略せずに全文を表示する
const MAX_FULL_LINES = 3;

// 文字の高さと行の高さから、折り返し後の行数を求める。
// 小数の誤差で行数がずれないよう四捨五入する。行の高さが取れないときは 0 を返す。
export const countTextLines = (
  scrollHeight: number,
  lineHeight: number,
): number => {
  if (!(lineHeight > 0)) {
    return 0;
  }
  return Math.round(scrollHeight / lineHeight);
};

type EventDetailTitleProps = {
  title: string;
};

// イベント詳細の見出しカードのタイトル。
// 3行に収まるときは全文を表示し、4行以上になるときは2行目の末尾を「…」にして、
// マウスオーバーで全文を出す（title 属性）。見た目だけの省略のため、読み上げは常に全文になる。
// title 属性はタッチ操作・キーボード操作では出ないため、スマホでは全文を見る手段が無い（意図的に許容している）。
export function EventDetailTitle({ title }: Readonly<EventDetailTitleProps>) {
  const [clamped, setClamped] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // useLayoutEffect で描画前に省略の有無を決め、全文表示が一瞬見えるのを減らす
  useLayoutEffect(() => {
    const el = headingRef.current;
    if (!el || !title) {
      return;
    }

    // line-clamp で隠れた行も scrollHeight には含まれるため、省略中でも全文の行数を測れる
    const update = () => {
      const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight);
      setClamped(countTextLines(el.scrollHeight, lineHeight) > MAX_FULL_LINES);
    };

    update();

    // 折り返しの位置はビューポートの変更(リサイズ・回転)で変わるため、変化のたびに測り直す
    if (typeof ResizeObserver === "undefined") {
      return;
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [title]);

  return (
    <h1
      ref={headingRef}
      title={clamped ? title : undefined}
      className={cn(
        "text-2xl leading-8 font-extrabold text-slate-900 [overflow-wrap:anywhere] [word-break:auto-phrase] lg:text-[32px] lg:leading-10",
        clamped && "line-clamp-2",
      )}
    >
      {title}
    </h1>
  );
}
