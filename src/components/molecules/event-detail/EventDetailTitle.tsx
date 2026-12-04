"use client";

import { AppTooltip } from "@/components/atoms/AppTooltip";
import { cn } from "@/lib/utils";
import { useLayoutEffect, useRef, useState } from "react";

// この行数までは省略せずに全文を表示する
const MAX_FULL_LINES = 3;
// 省略するときに見出しへ付けるクラス（2行で省略）
const CLAMPED_CLASS = "line-clamp-2";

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

export type EventDetailHeadingLevel = "h1" | "h2";

type EventDetailTitleProps = {
  title: string;
  // 見出しの階層。イベント詳細ではページの見出し（h1）、
  // 別の見出し（h1）を持つ画面（活動レポートの投稿など）に置くときは h2 にする。
  headingLevel?: EventDetailHeadingLevel;
};

// イベント詳細の見出しカードのタイトル。
// 3行に収まるときは全文を表示し、4行以上になるときは2行目の末尾を「…」にして、
// マウスオーバーで全文を吹き出し（AppTooltip）に出す。見た目だけの省略のため、読み上げは常に全文になる。
// 吹き出しはタッチ操作では出ず、見出しはフォーカスできないためキーボード操作でも出ない。
// スマホ・キーボードでは全文を見る手段が無いが、意図的に許容している。
export function EventDetailTitle({
  title,
  headingLevel = "h1",
}: Readonly<EventDetailTitleProps>) {
  const Heading = headingLevel;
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
      // 隠されている間（hidden・display:none）は高さが 0 になり行数を測れないため、判定を変えない。
      // 変えると、表示に戻ったときに省略していない高さで一度描画され、表示位置がずれる。
      if (el.scrollHeight === 0) {
        return;
      }
      const lineHeight = Number.parseFloat(getComputedStyle(el).lineHeight);
      const next = countTextLines(el.scrollHeight, lineHeight) > MAX_FULL_LINES;
      // state の反映は、同じ描画の layout effect がすべて終わった後になる。
      // 入力⇄プレビューの切替のように親の layout effect が高さを基に表示位置を合わせる画面で、
      // 省略前の高さで計算されないよう、省略のクラスはここで DOM に直接付け外しする
      // （再描画後の className も同じ値になる）。
      el.classList.toggle(CLAMPED_CLASS, next);
      setClamped(next);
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
    // ブラウザ標準の title 属性の吹き出しは小さく見にくいため、アプリ共通の吹き出しを使う。
    // 省略の有無で要素を作り直すと測定対象が入れ替わるため、常に包んで disabled で出し分ける
    <AppTooltip
      label={title}
      side="bottom"
      disabled={!clamped}
      className="max-w-[min(40rem,calc(100vw-2rem))] text-[15px] leading-relaxed [overflow-wrap:anywhere]"
    >
      <Heading
        ref={headingRef}
        className={cn(
          "text-2xl leading-8 font-extrabold text-slate-900 [overflow-wrap:anywhere] [word-break:auto-phrase] lg:text-[32px] lg:leading-10",
          clamped && CLAMPED_CLASS,
        )}
      >
        {title}
      </Heading>
    </AppTooltip>
  );
}
