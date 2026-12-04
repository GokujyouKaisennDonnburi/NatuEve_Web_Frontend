"use client";

import { cn } from "@/lib/utils";

// イベント詳細画面のタブ種別。
export type EventDetailTab = "detail" | "report";

// タブの id。タブパネル側（EventDetail）が aria-labelledby で参照する。
//
// 逆方向（タブ → パネル）の aria-controls は付けない。
// パネルはアクティブなタブの分だけを条件レンダリングしており、
// 非アクティブなタブから参照すると存在しない id を指してしまうため。
export const eventDetailTabId = (tab: EventDetailTab): string =>
  `event-detail-tab-${tab}`;

type EventDetailTabsProps = {
  activeTab: EventDetailTab;
  onTabChange: (tab: EventDetailTab) => void;
  // 「活動レポート」の横に出す公開状況（開催後に公開 / 投稿待ち / 公開中）。
  reportBadge: string;
  className?: string;
};

// イベント詳細画面のタブ（詳細 / 活動レポート）。
// 白いピルの中で、選択中のタブを若葉色で塗って示す（デザイン案③-2）。
// レポートが未投稿でも押せるようにし、公開状況はタブ内のバッジで伝える。
// 押せないタブは壊れているように見え、何のタブかも分からないため。
// 狭い画面では横幅いっぱいに広げ、「活動レポート」側を伸ばす。
export function EventDetailTabs({
  activeTab,
  onTabChange,
  reportBadge,
  className,
}: Readonly<EventDetailTabsProps>) {
  const tabs = [
    { value: "detail", label: "詳細" },
    { value: "report", label: "活動レポート" },
  ] as const;

  return (
    <div
      role="tablist"
      aria-label="イベント詳細の表示切り替え"
      className={cn(
        "flex min-w-0 gap-1 rounded-full border border-slate-200/80 bg-white p-1 shadow-[0_1px_3px_rgba(226,232,240,0.6)]",
        className,
      )}
    >
      {tabs.map((tab) => {
        const isActive = tab.value === activeTab;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            id={eventDetailTabId(tab.value)}
            aria-selected={isActive}
            onClick={() => onTabChange(tab.value)}
            className={cn(
              "flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full text-sm font-bold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-(--brand-green)/40 focus-visible:outline-none lg:gap-2 lg:px-7 lg:text-[15px]",
              tab.value === "detail"
                ? "shrink-0 px-[18px]"
                : "min-w-0 flex-1 px-3 lg:flex-none",
              isActive
                ? "bg-(--brand-green) text-[#1E2C10] shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                : "bg-transparent text-slate-600 hover:text-slate-900",
            )}
          >
            {tab.label}
            {tab.value === "report" ? (
              <span className="inline-flex h-[18px] items-center rounded-full bg-[#1E2C10]/8 px-1.5 text-[10px] font-bold text-[#1E2C10] lg:h-5 lg:px-2 lg:text-[11px]">
                {reportBadge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
