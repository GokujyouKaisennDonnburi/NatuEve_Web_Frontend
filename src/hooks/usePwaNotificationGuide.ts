"use client";

import { useAuthContext } from "@/components/layouts/AuthProvider";
import { PWA_NOTIFICATION_GUIDE_SEEN_KEY } from "@/constants/pwa";
import { isStandaloneDisplay } from "@/utils/platform";
import { useCallback, useEffect, useState } from "react";

export function usePwaNotificationGuide() {
  const { isAuthenticated, isSessionLoading } = useAuthContext();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isSessionLoading || !isAuthenticated || !isStandaloneDisplay()) {
      return;
    }

    let hasBeenSeen: boolean;

    try {
      hasBeenSeen =
        window.localStorage.getItem(PWA_NOTIFICATION_GUIDE_SEEN_KEY) !== null;
    } catch (error) {
      console.error("PWA通知案内の表示状態を読み込めませんでした:", error);
      setIsOpen(true);
      return;
    }

    if (hasBeenSeen) {
      return;
    }

    try {
      window.localStorage.setItem(PWA_NOTIFICATION_GUIDE_SEEN_KEY, "1");
    } catch (error) {
      console.error("PWA通知案内の表示状態を保存できませんでした:", error);
    }

    setIsOpen(true);
  }, [isAuthenticated, isSessionLoading]);

  const close = useCallback(() => {
    setIsOpen(false);
  }, []);

  return { isOpen, close };
}
