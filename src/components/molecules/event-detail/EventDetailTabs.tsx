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
  className?: string;
};

// イベント詳細画面のタブ（詳細 / 活動レポート）。
// 白いピルの中で、選択中のタブを若葉色で塗って示す（デザイン案③-2）。
// 2つのタブは PC・スマホとも同じ幅にそろえる（スマホは横幅いっぱいを半分ずつ、PC は長い方の幅に合わせる）。
// タブが2つしかないため、スイッチのようにどこを押してももう片方へ切り替える
// （選択中のタブを押しても反対側へ移る）。
// レポートが未投稿でも押せるようにする。押せないタブは壊れているように見え、何のタブかも分からないため。
// 公開状況は、タブを開いた先の予告（EventReportList）で伝える。
export function EventDetailTabs({
  activeTab,
  onTabChange,
  className,
}: Readonly<EventDetailTabsProps>) {
  const tabs = [
    { value: "detail", label: "詳細" },
    { value: "report", label: "活動レポート" },
  ] as const;
  const otherTab: EventDetailTab = activeTab === "detail" ? "report" : "detail";

  return (
    <div
      role="tablist"
      aria-label="イベント詳細の表示切り替え"
      className={cn(
        // grid の 1fr は中身の長い方の幅にそろうため、PC の w-fit でも2つのタブが同じ幅になる
        "grid min-w-0 grid-cols-[1fr_1fr] gap-1 rounded-full border border-slate-200/80 bg-white p-1 shadow-[0_1px_3px_rgba(226,232,240,0.6)] lg:w-fit",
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
            onClick={() => onTabChange(otherTab)}
            className={cn(
              "flex h-10 min-w-0 cursor-pointer items-center justify-center rounded-full px-3 text-sm font-bold whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-(--brand-green)/40 focus-visible:outline-none lg:px-7 lg:text-[15px]",
              isActive
                ? "bg-(--brand-green) text-[#1E2C10] shadow-[0_1px_2px_rgba(15,23,42,0.08)]"
                : "bg-transparent text-slate-600 hover:text-slate-900",
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
