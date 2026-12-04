"use client";

import { useScrollLock } from "@/hooks/useScrollLock";
import { useEffect, useRef, type RefObject } from "react";

type UseModalDialogOptions = {
  isOpen: boolean;
  // Escape 押下時に呼ばれる閉じる処理
  onClose: () => void;
  // ダイアログの容器要素。Tab のフォーカストラップ範囲として使う
  dialogRef: RefObject<HTMLElement | null>;
  // 開いた直後にフォーカスする要素(通常は閉じるボタン)。省略した場合は
  // ダイアログ自身へ当てる
  initialFocusRef?: RefObject<HTMLElement | null>;
};

// モーダル(dialog)共通の操作性を提供するフック。
// 表示中は背景スクロールをロックし、Escape での閉じる操作と Tab の
// フォーカストラップ(ダイアログ内での循環)を提供する。
// フォーカスの設定と復帰は「閉じている→開いている」「開いている→閉じている」の
// 遷移でのみ行う。開いている間に onClose などの依存が変わって effect が
// 再実行されてもフォーカスを動かさないため、呼び出し側は onClose の
// 参照の安定性を気にしなくてよい。
// 既存のモーダル(LegalDocumentModal)と同じ挙動。
export function useModalDialog({
  isOpen,
  onClose,
  dialogRef,
  initialFocusRef,
}: Readonly<UseModalDialogOptions>) {
  useScrollLock(isOpen);

  // 開く前のフォーカス位置。閉じたときに戻す先として保持する
  const previousFocusRef = useRef<HTMLElement | null>(null);
  // 前回レンダー時の isOpen。開閉の遷移を検出するために使う
  const previousOpenRef = useRef(false);

  // 開いた瞬間にフォーカスを設定し、閉じた瞬間に元の要素へ戻す
  useEffect(() => {
    const wasOpen = previousOpenRef.current;
    previousOpenRef.current = isOpen;

    if (isOpen && !wasOpen) {
      const previousFocus =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      previousFocusRef.current = previousFocus;
      previousFocus?.blur();
      (initialFocusRef?.current ?? dialogRef.current)?.focus();
    }

    if (wasOpen && !isOpen) {
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    }
  }, [isOpen, dialogRef, initialFocusRef]);

  // 開いている間だけ Escape と Tab のフォーカストラップを扱う。
  // onClose の参照が変わってもフォーカスへの影響はなく、リスナーの付け替えのみ行う
  useEffect(() => {
    if (!isOpen) return;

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
    };
  }, [isOpen, onClose, dialogRef]);
}
