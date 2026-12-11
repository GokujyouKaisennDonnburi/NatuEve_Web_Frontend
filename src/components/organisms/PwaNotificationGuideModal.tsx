"use client";

import { useAuthContext } from "@/components/layouts/AuthProvider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PWA_NOTIFICATION_GUIDE_SEEN_KEY } from "@/constants/pwa";
import { useModalDialog } from "@/hooks/useModalDialog";
import { isStandaloneDisplay } from "@/utils/platform";
import { Bell, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";

export function PwaNotificationGuideModal() {
  const { isAuthenticated, isSessionLoading } = useAuthContext();
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  useModalDialog({
    isOpen,
    onClose: handleClose,
    dialogRef,
    initialFocusRef: closeButtonRef,
  });

  useEffect(() => {
    if (isSessionLoading || !isAuthenticated || !isStandaloneDisplay()) {
      return;
    }

    try {
      if (
        window.localStorage.getItem(PWA_NOTIFICATION_GUIDE_SEEN_KEY) !== null
      ) {
        return;
      }

      window.localStorage.setItem(PWA_NOTIFICATION_GUIDE_SEEN_KEY, "1");
    } catch (error) {
      console.error("PWA通知案内の表示状態を保存できませんでした:", error);
    }

    setIsOpen(true);
  }, [isAuthenticated, isSessionLoading]);

  if (!isOpen) {
    return null;
  }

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
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="relative w-full max-w-md"
      >
        <Card className="relative flex flex-col items-center gap-5 rounded-3xl border-slate-200 bg-white p-6 text-center shadow-xl sm:p-8">
          <Button
            ref={closeButtonRef}
            type="button"
            variant="outline"
            size="icon"
            aria-label="通知案内を閉じる"
            onClick={handleClose}
            className="absolute top-3 right-3 size-11 rounded-full border-slate-200 bg-white text-slate-600 shadow-md hover:bg-slate-50"
          >
            <X aria-hidden="true" className="size-5" />
          </Button>

          <span
            aria-hidden="true"
            className="flex size-14 items-center justify-center rounded-2xl bg-(--brand-green-soft) text-(--brand-green-text)"
          >
            <Bell className="size-6" />
          </span>

          <div className="space-y-2">
            <h2
              id={titleId}
              className="text-xl font-bold tracking-tight text-slate-950"
            >
              通知をオンにしませんか？
            </h2>
            <p id={descriptionId} className="text-sm leading-6 text-slate-600">
              通知はマイページの通知ボタンからオンにできます。
            </p>
          </div>

          <Button
            type="button"
            onClick={handleClose}
            className="w-full rounded-full bg-(--brand-green) py-3 text-base font-bold text-slate-900 hover:opacity-80"
          >
            閉じる
          </Button>
        </Card>
      </div>
    </div>
  );
}
