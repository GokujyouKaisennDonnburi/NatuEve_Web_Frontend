import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";

import { FOCUS_RING_GREEN_CLASS } from "@/components/atoms/focusStyles";
import { cn } from "@/lib/utils";

type FaqItemProps = {
  question: string;
  defaultOpen?: boolean;
  children: ReactNode;
};

// 質問と答えの1組。閉じた状態でも答えが HTML に入り、
// JavaScript なしで開けるよう details を使う。
export function FaqItem({
  question,
  defaultOpen,
  children,
}: Readonly<FaqItemProps>) {
  return (
    <details
      open={defaultOpen}
      className="group border-b border-(--brand-line)"
    >
      <summary
        className={cn(
          "group/summary flex min-h-[76px] cursor-pointer list-none items-center justify-between gap-[18px] py-4 text-[17px] leading-[1.6] font-bold hover:text-(--brand-green-deep) min-[1000px]:min-h-[90px] min-[1000px]:py-[23px] min-[1000px]:text-[20px] [&::-webkit-details-marker]:hidden",
          FOCUS_RING_GREEN_CLASS,
        )}
      >
        <span>{question}</span>
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--brand-green-tile) text-(--brand-green-deep) group-open:bg-(--brand-green-deep) group-open:text-white group-not-open:group-hover/summary:bg-(--brand-green-tile-hover) min-[1000px]:size-[42px]"
        >
          <Plus className="size-6 group-open:hidden" strokeLinecap="butt" />
          <Minus
            className="hidden size-6 group-open:block"
            strokeLinecap="butt"
          />
        </span>
      </summary>
      <div className="grid gap-3 pb-[26px] text-pretty text-(--ink-soft) min-[1000px]:pr-[72px] min-[1000px]:pb-[34px]">
        {children}
      </div>
    </details>
  );
}
