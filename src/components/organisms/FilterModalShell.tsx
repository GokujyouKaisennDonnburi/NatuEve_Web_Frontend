"use client";

import { X } from "lucide-react";
import { useCallback, useId, useRef, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useModalDialog } from "@/hooks/useModalDialog";
import { cn } from "@/lib/utils";

type FilterModalShellProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  title: string;
  // 「クリア」押下: 表示中の条件のドラフトと適用済みをリセットする
  onClear: () => void;
  // 「絞り込み」押下: ドラフトを適用済みへ反映してモーダルを閉じる
  onApply: () => void;
  children: ReactNode;
};

// イベント一覧の絞り込み系モーダル(地域選択・絞り込み)の共通容器。
// タイトル+閉じるのヘッダー、その直下に「クリア」「絞り込み」のボタン行、
// その下にスクロールする本文(children)を持ち、
// 中身の選択は「絞り込み」押下までドラフトとして保持される
// (「絞り込み」を押さずに閉じても未適用の選択はモーダル内に残る)。
// 閉じている間も children をアンマウントせず非表示のみ切り替える
// (旧 FilterDrawer の常時描画と同じ方針)。モーダルを閉じても
// TagFilter の検索チップや入力途中のテキストなど本文内部の状態が失われないようにするため。
// 非表示は display:none ではなく visibility で行う。display:none だとレイアウトが
// 消滅して TagFilter の「もっと見る」判定(offsetTop の測定)が閉じている間に壊れるため
export function FilterModalShell({
  isOpen,
  onOpenChange,
  title,
  onClear,
  onApply,
  children,
}: Readonly<FilterModalShellProps>) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const handleClose = useCallback(() => onOpenChange(false), [onOpenChange]);

  useModalDialog({
    isOpen,
    onClose: handleClose,
    dialogRef,
    initialFocusRef: closeButtonRef,
  });

  return (
    <div
      // 閉じている間はスクリーンリーダーと操作の対象外にする
      aria-hidden={!isOpen}
      className={cn(
        "fixed inset-0 z-50 flex h-screen items-center justify-center px-4 py-6",
        !isOpen && "invisible",
      )}
      inert={!isOpen}
    >
      {/* 背景の押下で閉じる。操作可能な要素ではないためフォーカス対象外にする */}
      <button
        type="button"
        aria-hidden="true"
        className="absolute inset-0 cursor-default bg-black/50"
        onClick={handleClose}
        tabIndex={-1}
      />

      <div
        ref={dialogRef}
        className="relative w-full max-w-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <Card className="flex max-h-[85vh] flex-col gap-0 overflow-hidden rounded-[16px] border-[#E3E8DF] bg-white py-0 shadow-[0px_2px_6px_rgba(39,46,36,0.08),0px_12px_28px_rgba(39,46,36,0.1)]">
          <div className="relative flex h-[62px] shrink-0 items-center justify-center border-b border-[#F1F4EE] px-5">
            <h2
              id={titleId}
              className="text-[17px] font-bold leading-[25px] text-[#272E24]"
            >
              {title}
            </h2>
            <Button
              ref={closeButtonRef}
              type="button"
              variant="outline"
              size="icon"
              aria-label={`${title}を閉じる`}
              onClick={handleClose}
              className="absolute top-2.5 right-4 size-11 rounded-full border-[#CDD4C8] bg-white text-[#3A4237] shadow-none hover:bg-[#F1F4EE] hover:text-[#3A4237]"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>

          {/* クリアと絞り込みのボタン行は本文より上(タイトル直下)に置く。
              以下の本文が折り返しの下端につながるよう区切り線は下辺に引く */}
          <div className="flex h-[77px] shrink-0 items-center gap-3 border-b border-[#F1F4EE] px-5">
            <button
              type="button"
              onClick={onClear}
              className="h-11 w-20 shrink-0 cursor-pointer rounded-full border border-[#CDD4C8] bg-white text-center text-sm font-bold leading-5 text-[#3A4237]"
            >
              クリア
            </button>
            <button
              type="button"
              onClick={onApply}
              className="h-11 flex-1 cursor-pointer rounded-full bg-[#97C459] text-center text-[15px] font-bold leading-[22px] text-[#1E2C10]"
            >
              絞り込み
            </button>
          </div>

          {/* 本文。ダイアログ自体に aria-labelledby があるため、ここでは名前を付けない
              (同じ名前のランドマークを入れ子にするとスクリーンリーダーが同名を繰り返す) */}
          <div className="min-h-0 flex-1 overflow-y-auto px-[21px] py-5">
            {children}
          </div>
        </Card>
      </div>
    </div>
  );
}
