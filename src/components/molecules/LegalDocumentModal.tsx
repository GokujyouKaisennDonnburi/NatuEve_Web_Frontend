"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

import { LegalDocumentBody } from "@/components/molecules/LegalDocumentBody";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useScrollLock } from "@/hooks/useScrollLock";
import type { LegalDocumentContent } from "@/types/legalDocument";

type LegalDocumentModalProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  content: LegalDocumentContent;
  titleId: string;
  closeLabel: string;
  bodyLabel: string;
};

// 利用規約・プライバシーポリシーで共通利用する長文モーダル
export function LegalDocumentModal({
  isOpen,
  onOpenChange,
  content,
  titleId,
  closeLabel,
  bodyLabel,
}: Readonly<LegalDocumentModalProps>) {
  const handleClose = useCallback(() => {
    onOpenChange(false);
  }, [onOpenChange]);

  useScrollLock(isOpen);

  const scrollRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }

    const previousFocus =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    previousFocus?.blur();
    closeButtonRef.current?.focus();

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
        handleClose();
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
  }, [isOpen, handleClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex h-screen items-center justify-center px-4 py-6">
      <button
        type="button"
        aria-hidden="true"
        className="absolute inset-0 cursor-default bg-black/50"
        onClick={handleClose}
        tabIndex={-1}
      />

      <div
        ref={dialogRef}
        className="relative w-full max-w-2xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <Card className="flex max-h-[85vh] flex-col overflow-hidden rounded-3xl border-slate-200 bg-white shadow-xl">
          <div className="relative shrink-0 py-4 pr-20 pl-5 sm:px-20">
            <h2
              id={titleId}
              className="text-center text-xl font-bold tracking-tight break-keep text-slate-950 max-[360px]:text-lg sm:text-3xl"
            >
              {content.title}
            </h2>

            <Button
              ref={closeButtonRef}
              type="button"
              variant="outline"
              size="icon"
              aria-label={closeLabel}
              onClick={handleClose}
              className="absolute top-3 right-4 size-11 rounded-full border-slate-200 bg-white text-slate-600 shadow-md hover:bg-slate-50 sm:right-6"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </div>

          <section
            ref={scrollRef}
            aria-label={bodyLabel}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: 長文を矢印キー等でスクロールできるようにするため
            tabIndex={0}
            className="min-h-0 space-y-10 overflow-x-hidden overflow-y-auto px-5 pb-12 focus-visible:outline-none sm:px-10"
          >
            <LegalDocumentBody content={content} headingLevel={3} />
          </section>
        </Card>
      </div>
    </div>
  );
}
