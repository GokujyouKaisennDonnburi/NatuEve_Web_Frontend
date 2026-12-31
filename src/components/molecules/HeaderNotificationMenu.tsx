"use client";

import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { Bell, BellRing, ChevronRight, Smartphone, X } from "lucide-react";
import Link from "next/link";
import { Popover as PopoverPrimitive } from "radix-ui";
import { useId, useState } from "react";

type HeaderNotificationMenuProps = {
  // パネルは共通のまま、入口だけをPCの横並び／モバイルのメニュー幅に合わせる。
  className?: string;
  // 親が管理するメニューと、通知パネルの開閉状態を調整するために使う。
  onOpenChange?: (isOpen: boolean) => void;
  // ガイドへ移動するときは、パネルだけでなく親のメニューも閉じる。
  onNavigate?: () => void;
};

export function HeaderNotificationMenu({
  className,
  onOpenChange,
  onNavigate,
}: Readonly<HeaderNotificationMenuProps>) {
  // PC用とモバイル用が同時にDOMへ存在しても、ラベルや説明の参照先が混ざらないようにする。
  const titleId = useId();
  const settingId = useId();
  const descriptionId = useId();
  const previewId = useId();
  const historyId = useId();
  // #506 の接続前は表示確認だけに使い、権限要求・API通信・設定の保存は行わない。
  const [isPreviewEnabled, setIsPreviewEnabled] = useState(false);

  // 開閉時のフォーカス移動と、パネル外を押したときの終了処理はRadixに任せる。
  return (
    <PopoverPrimitive.Root onOpenChange={onOpenChange}>
      <PopoverPrimitive.Trigger asChild>
        <Button
          type="button"
          variant="ghost"
          className={cn(
            "h-8 cursor-pointer rounded-full px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-[#F2F7E8] hover:text-[#315E26] focus-visible:ring-emerald-500 data-[state=open]:bg-[#F2F7E8] data-[state=open]:text-[#315E26]",
            className,
          )}
        >
          通知
        </Button>
      </PopoverPrimitive.Trigger>

      {/* メニュー内のパネル操作を「メニュー外のクリック」と誤判定しないよう、Portal へ移さない。 */}
      <PopoverPrimitive.Content
        side="bottom"
        align="end"
        sideOffset={12}
        collisionPadding={12}
        aria-labelledby={titleId}
        // 親メニューまで一度に閉じず、通知パネルの入口へ戻れるようにする。
        onEscapeKeyDown={(event) => event.stopPropagation()}
        className="z-50 flex max-h-[var(--radix-popover-content-available-height)] w-[400px] max-w-[calc(100vw-40px)] flex-col overflow-hidden rounded-2xl border border-[#DCE5D3] bg-white text-slate-700 shadow-xl outline-none"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E8EDDF] px-5 py-3">
          <h2
            id={titleId}
            className="flex items-center gap-2 text-lg font-bold text-[#173315]"
          >
            <Bell className="size-5 text-[#597D37]" aria-hidden="true" />
            通知
          </h2>
          <PopoverPrimitive.Close asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="通知を閉じる"
              className="rounded-full text-slate-500 hover:bg-[#F2F7E8]"
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </PopoverPrimitive.Close>
        </div>

        {/* 小さい画面では本文だけをスクロールさせ、上部の閉じるボタンは残す。 */}
        <div className="min-h-0 overflow-y-auto overscroll-contain p-5">
          {/* 操作できる見た目でも未接続であることを、画面とスイッチの読み上げ説明に含める。 */}
          <p
            id={previewId}
            className="mb-4 rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600"
          >
            デザイン確認用：切り替えても実際の通知設定は変更されません。
          </p>

          <section
            aria-label="通知設定"
            className="rounded-xl border border-[#DCE5D3] bg-[#F7FAF2] p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor={settingId}
                className="min-w-0 cursor-pointer text-sm font-bold text-[#173315]"
              >
                この端末のリマインド通知
              </label>
              <div className="flex shrink-0 items-center gap-2">
                {/* 状態はSwitch自身が読み上げるため、この表示用テキストは重複して読ませない。 */}
                <span
                  aria-hidden="true"
                  className="text-xs font-medium text-[#315E26]"
                >
                  {isPreviewEnabled ? "オン" : "オフ"}
                </span>
                <Switch
                  id={settingId}
                  checked={isPreviewEnabled}
                  onCheckedChange={setIsPreviewEnabled}
                  aria-describedby={`${descriptionId} ${previewId}`}
                  className="cursor-pointer data-[state=checked]:bg-[#597D37] data-[state=unchecked]:bg-slate-300 [&_[data-slot=switch-thumb]]:bg-white"
                />
              </div>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              参加するイベントが近づいたらお知らせします。
            </p>
            <p
              id={descriptionId}
              className="mt-3 flex items-start gap-1.5 text-xs leading-relaxed text-slate-600"
            >
              <Smartphone
                className="mt-0.5 size-3.5 shrink-0"
                aria-hidden="true"
              />
              この設定はこの端末だけに適用され、他の端末には影響しません。
            </p>
          </section>

          {/* 未取得を「通知0件」と断定せず、履歴が表示される場所だけを示す。 */}
          <section aria-labelledby={historyId} className="mt-6">
            <h3 id={historyId} className="text-sm font-bold text-[#173315]">
              通知履歴
            </h3>
            <div className="flex flex-col items-center px-2 py-7 text-center">
              <div className="mb-3 flex size-12 items-center justify-center rounded-full bg-[#F2F7E8] text-[#7A925B]">
                <BellRing className="size-6" aria-hidden="true" />
              </div>
              <p className="text-sm font-medium text-slate-600">
                お知らせはここに表示されます
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                通知履歴の取得はまだ接続されていません。
              </p>
            </div>
          </section>

          <PopoverPrimitive.Close asChild>
            <Link
              href={ROUTES.GUIDE_SMARTPHONE}
              onClick={onNavigate}
              className="flex items-center justify-between gap-2 rounded-lg border-t border-[#E8EDDF] px-1 pt-4 text-xs font-medium text-[#315E26] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              スマートフォンでの利用方法
              <ChevronRight className="size-4 shrink-0" aria-hidden="true" />
            </Link>
          </PopoverPrimitive.Close>
        </div>
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Root>
  );
}
