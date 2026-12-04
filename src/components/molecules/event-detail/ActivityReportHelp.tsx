"use client";

import { ROUTES } from "@/constants/routes";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { CircleHelp } from "lucide-react";
import Link from "next/link";
import { Popover as PopoverPrimitive } from "radix-ui";

type ActivityReportHelpProps = {
  // よくある質問へのリンクを新しいタブで開く。
  // 投稿画面のプレビューでは、同じタブで移動すると入力中の内容が消えるため true にする。
  openLinkInNewTab?: boolean;
};

// 「活動レポートとは」の説明を開く？ボタンと吹き出し。
// イベント詳細のタブの右に置き、初めて見る人に活動レポートが何かを伝える。
// Esc・外側のクリックで閉じ、閉じたらフォーカスを？ボタンへ戻す（Radix Popover）。
// PC はボタンの右、狭い画面は右端が切れないようボタンの下に右端そろえで出す。
export function ActivityReportHelp({
  openLinkInNewTab = false,
}: Readonly<ActivityReportHelpProps>) {
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  return (
    <PopoverPrimitive.Root>
      <PopoverPrimitive.Trigger
        aria-label="活動レポートとは"
        className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-(--brand-green-soft) hover:text-(--brand-green-text) focus-visible:ring-2 focus-visible:ring-(--brand-green)/40 focus-visible:outline-none data-[state=open]:bg-(--brand-green-soft) data-[state=open]:text-(--brand-green-text)"
      >
        <CircleHelp className="size-[22px]" aria-hidden="true" />
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side={isDesktop ? "right" : "bottom"}
          align={isDesktop ? "start" : "end"}
          sideOffset={8}
          collisionPadding={16}
          aria-label="活動レポートとは"
          className="z-50 w-[300px] max-w-[calc(100vw-32px)] rounded-xl border border-slate-200 bg-white p-4 shadow-[0_10px_15px_-3px_rgba(15,23,42,0.1)] outline-none"
        >
          <p className="mb-1 text-sm font-bold text-[#1E2C10]">
            活動レポートとは
          </p>
          <p className="mb-3 text-[13px] leading-[1.7] text-slate-700">
            イベントの開催後に、主催者が当日の様子や活動の成果を写真や文章などで報告するものです。参加しなかった人も、どんな活動だったかを後から見られます。
          </p>
          {/* よくある質問のページができるまでは、フッターの「よくある質問」と同じ準備中ページへつなぐ */}
          <Link
            href={ROUTES.COMING_SOON}
            {...(openLinkInNewTab
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="text-[13px] font-bold text-[#3868A3] underline underline-offset-[3px] hover:opacity-80"
          >
            よくある質問で詳しく見る
            {openLinkInNewTab ? (
              <span className="sr-only">（新しいタブで開きます）</span>
            ) : null}
          </Link>
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
