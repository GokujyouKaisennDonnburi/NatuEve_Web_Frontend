"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useScrollLock } from "@/hooks/useScrollLock";
import { cn } from "@/lib/utils";
import { TriangleAlert } from "lucide-react";
import { type ReactNode, useCallback, useEffect, useId, useRef } from "react";

type ConfirmModalProps = {
  isOpen: boolean;
  title: string;
  // 見出しの下に出す説明
  children: ReactNode;
  confirmLabel: string;
  cancelLabel: string;
  // 背景（閉じるボタン）の読み上げ用の名前
  closeLabel: string;
  // 他のモーダルに重ねるときの z-index
  overlayClassName?: string;
  // 送信中かどうか。true の間は閉じさせない
  isSubmitting?: boolean;
  onConfirm: () => void;
  // cancelLabel のボタン・背景・Escape で呼ぶ
  onClose: () => void;
};

// 取り消せない操作の前に出す確認モーダル。
export function ConfirmModal({
  isOpen,
  title,
  children,
  confirmLabel,
  cancelLabel,
  closeLabel,
  overlayClassName = "z-[60]",
  isSubmitting = false,
  onConfirm,
  onClose,
}: Readonly<ConfirmModalProps>) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);

  // 送信中は閉じさせない。API の結果を受け取る前に確認画面が消えるのを防ぐ。
  const handleClose = useCallback(() => {
    if (isSubmitting) return;

    onClose();
  }, [isSubmitting, onClose]);

  // モーダル表示中は背景スクロールをロックする
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    dialogRef.current?.focus();

    // 閉じたあと、キーボードの操作を元の位置から続けられるようにする
    return () => {
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleClose();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;

      // 背景の要素へフォーカスが移らないよう、モーダルの中で循環させる
      const buttons = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not(:disabled)",
        ),
      );
      const edge = event.shiftKey ? buttons[0] : buttons.at(-1);
      const next = event.shiftKey ? buttons.at(-1) : buttons[0];
      const active = document.activeElement;
      const isInside =
        active !== dialogRef.current && dialogRef.current.contains(active);
      if (!isInside || active === edge) {
        event.preventDefault();
        (next ?? dialogRef.current).focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleClose]);

  // モーダルが閉じている場合は何も表示しない
  if (!isOpen) return null;

  return (
    <div
      className={cn(
        "fixed inset-0 flex h-screen items-center justify-center px-4",
        overlayClassName,
      )}
    >
      {/* 背景クリックで閉じる */}
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 cursor-default bg-black/50"
        onClick={handleClose}
        tabIndex={-1}
      />

      <div
        ref={dialogRef}
        // 開いた直後にフォーカスを受け取るためだけの tabIndex。
        // Tab の巡回順には入れず、プログラム側からのみフォーカスする。
        tabIndex={-1}
        className="relative w-full max-w-md outline-none"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <Card className="border-slate-200 bg-white shadow-xl">
          <CardContent className="space-y-5 px-8 py-2">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-(--danger-soft) text-(--danger)">
                <TriangleAlert className="h-6 w-6" />
              </div>

              <div className="space-y-0.5">
                <h2 id={titleId} className="text-lg font-bold text-slate-900">
                  {title}
                </h2>
                <p className="text-sm text-slate-600">{children}</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-3 pt-1">
              <Button
                type="button"
                disabled={isSubmitting}
                onClick={onConfirm}
                className="h-11 rounded-full bg-(--danger) px-8 font-semibold text-white hover:bg-(--danger-hover) disabled:opacity-60"
              >
                {isSubmitting ? "送信中…" : confirmLabel}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={isSubmitting}
                onClick={handleClose}
                className="h-11 rounded-full border-slate-300 px-8 font-semibold text-slate-700"
              >
                {cancelLabel}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
