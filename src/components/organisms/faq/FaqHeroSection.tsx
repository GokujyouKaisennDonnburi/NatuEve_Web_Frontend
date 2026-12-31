import { ChevronDown } from "lucide-react";

import { FOCUS_RING_GREEN_CLASS } from "@/components/atoms/focusStyles";
import { FAQ_CATEGORIES } from "@/components/organisms/faq/faqCategories";
import { cn } from "@/lib/utils";

const TOC_LINK_CLASS = cn(
  "flex items-center font-bold text-(--brand-green-deep) hover:underline",
  FOCUS_RING_GREEN_CLASS,
);

// 見出しと目次。ヘッダー画像は飾りのため、読み上げの対象にならない CSS の背景で表示する。
// 目次は、7つの分類が1行に収まる 1000px 以上では横に並べる。
// 1000px 未満では1行に収まらないため、押すと縦に並ぶ形にする。
export function FaqHeroSection() {
  return (
    <>
      <div className="bg-(--brand-green-mist) bg-[url('/images/faq/header.webp')] bg-size-[auto_168px] bg-position-[right_-56px_top_8px] bg-no-repeat min-[1000px]:bg-size-[auto_250px] min-[1000px]:bg-position-[right_0_top_8px]">
        <h1 className="mx-auto flex h-[136px] max-w-[1320px] items-center px-5 text-[32px] leading-[1.35] font-bold tracking-[-0.02em] min-[1000px]:h-[200px] min-[1000px]:px-10 min-[1000px]:text-[52px] min-[1000px]:leading-[1.2]">
          よくある質問
        </h1>
      </div>
      <nav
        aria-label="質問の種類"
        className="border-b border-(--brand-line) bg-white"
      >
        <div className="mx-auto max-w-[1320px] px-5 min-[1000px]:px-10">
          <ul className="hidden justify-between min-[1000px]:flex">
            {FAQ_CATEGORIES.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={cn(
                    TOC_LINK_CLASS,
                    "min-h-[68px] text-[16px] whitespace-nowrap max-[1300px]:text-[14px]",
                  )}
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
          <details className="group min-[1000px]:hidden">
            <summary
              className={cn(
                "flex min-h-[76px] cursor-pointer list-none items-center justify-between gap-[18px] text-[16px] font-bold hover:text-(--brand-green-deep) [&::-webkit-details-marker]:hidden",
                FOCUS_RING_GREEN_CLASS,
              )}
            >
              質問の種類を選ぶ
              <ChevronDown
                aria-hidden="true"
                className="size-6 shrink-0 text-(--brand-green-deep) group-open:rotate-180"
              />
            </summary>
            <ul className="pb-3">
              {FAQ_CATEGORIES.map(({ id, title }) => (
                <li key={id}>
                  <a href={`#${id}`} className={cn(TOC_LINK_CLASS, "min-h-11")}>
                    {title}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </nav>
    </>
  );
}
