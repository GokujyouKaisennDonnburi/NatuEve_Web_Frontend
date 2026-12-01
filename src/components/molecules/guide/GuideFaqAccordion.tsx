"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, type ReactNode } from "react";

export type GuideFaqItem = {
  key: string;
  question: string;
  answer: ReactNode;
};

// shadcn/ui に Accordion が無いため、既存の開閉 UI と同じく自前で実装する（#475）。
// details/summary ではなく open 状態を持たせるのは、「質問をすべて見る」で
// 全項目をまとめて開閉できるようにするため。
export function GuideFaqAccordion({ items }: { items: GuideFaqItem[] }) {
  const [openKeys, setOpenKeys] = useState<string[]>([]);

  const toggle = (key: string) => {
    setOpenKeys((keys) =>
      keys.includes(key) ? keys.filter((k) => k !== key) : [...keys, key],
    );
  };

  const allOpen = items.every((item) => openKeys.includes(item.key));

  return (
    <div>
      <div className="divide-y divide-slate-200 border-y border-slate-200">
        {items.map((item) => {
          const isOpen = openKeys.includes(item.key);

          return (
            <div key={item.key}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggle(item.key)}
                className="flex w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-bold text-slate-900 transition-colors hover:text-(--brand-green-text) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                {item.question}
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200",
                    isOpen && "rotate-180",
                  )}
                />
              </button>
              {isOpen ? (
                <div className="pb-4 text-sm leading-relaxed text-slate-600">
                  {item.answer}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      <div className="mt-3 text-right">
        <button
          type="button"
          onClick={() => {
            setOpenKeys(allOpen ? [] : items.map((item) => item.key));
          }}
          className="text-sm font-bold text-emerald-700 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          {allOpen ? "質問を閉じる" : "質問をすべて見る"}
        </button>
      </div>
    </div>
  );
}
