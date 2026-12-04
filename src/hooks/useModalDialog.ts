"use client";

import { useScrollLock } from "@/hooks/useScrollLock";
import { useEffect, type RefObject } from "react";

type UseModalDialogOptions = {
  isOpen: boolean;
  // Escape 押下時に呼ばれる閉じる処理。
  // 新しい参照を渡すと開いている間に effect が再実行されてフォーカスが
  // 再設定されるため、呼び出し側で useCallback などにより安定参照を保つこと。
  onClose: () => void;
  // ダイアログの容器要素。Tab のフォーカストラップ範囲として使う
  dialogRef: RefObject<HTMLElement | null>;
  // 開いた直後にフォーカスする要素(通常は閉じるボタン)。省略した場合は
  // ダイアログ自身へ当てる
  initialFocusRef?: RefObject<HTMLElement | null>;
};

// モーダル(dialog)共通の操作性を提供するフック。
// 表示中は背景スクロールをロックし、Escape での閉じる操作と Tab の
// フォーカストラップ(ダイアログ内での循環)を提供し、閉じた際に
// 開く前の要素へフォーカスを戻す。
// 既存のモーダル(LegalDocumentModal)や FilterDrawer のオーバーレイと同じ挙動。
export function useModalDialog({
  isOpen,
  onClose,
  dialogRef,
  initialFocusRef,
}: Readonly<UseModalDialogOptions>) {
  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    previousFocus?.blur();
    (initialFocusRef?.current ?? dialogRef.current)?.focus();

    const getFocusableElements = () => {
      if (!dialogRef.current) return [];

      return Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      );
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = getFocusableElements();
      if (focusableElements.length === 0) return;

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      const activeElement = document.activeElement;
      const isInsideDialog =
        activeElement instanceof HTMLElement &&
        dialogRef.current?.contains(activeElement) === true;

      if (!isInsideDialog) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, onClose, dialogRef, initialFocusRef]);
}
