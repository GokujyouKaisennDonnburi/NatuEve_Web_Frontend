"use client";

import { useEffect } from "react";

import { useNavigationGuard } from "@/hooks/useNavigationGuard";
import { PUSH_NOTIFICATION_NAVIGATION_MESSAGE } from "@/constants/pwa";

// アプリ用の Service Worker（public/sw.js、#437）を登録するコンポーネント。
// MSW の mockServiceWorker.js と同じスコープ（/）を使うため、MSW が有効なビルドでは
// 登録しない。開発時（next dev）も HMR やキャッシュとの干渉を避けるため登録しない（#438）。
// プッシュ通知（#501）のタップ時は、Service Worker から遷移先 URL のメッセージを受けて
// ページ側で遷移する（client.navigate() は Chrome で動作しないため）。
function isServiceWorkerEnabled() {
  return (
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PUBLIC_USE_MSW !== "true" &&
    "serviceWorker" in navigator
  );
}

export function ServiceWorkerRegistrar() {
  const navigationGuard = useNavigationGuard();

  useEffect(() => {
    if (!isServiceWorkerEnabled()) {
      return;
    }
    const { serviceWorker } = navigator;

    // 通知タップの遷移先を Service Worker から受ける。外部から届くメッセージなので
    // unknown から絞り込み、相対パスだけを受け付ける。プロトコル相対 URL（//）と
    // バックスラッシュ形式（/\。WHATWG URL パーサーは \ を / と同等に扱う）も
    // 外部遷移になり得るため弾く多層防御
    const onMessage = (event: MessageEvent) => {
      const data: unknown = event.data;
      if (typeof data !== "object" || data === null) {
        return;
      }
      const { type, url } = data as { type?: unknown; url?: unknown };
      if (type !== PUSH_NOTIFICATION_NAVIGATION_MESSAGE) {
        return;
      }
      if (
        typeof url !== "string" ||
        !url.startsWith("/") ||
        url.startsWith("//") ||
        url.startsWith("/\\")
      ) {
        return;
      }
      navigationGuard.push(url);
    };
    serviceWorker.addEventListener("message", onMessage);
    return () => serviceWorker.removeEventListener("message", onMessage);
  }, [navigationGuard]);

  useEffect(() => {
    if (!isServiceWorkerEnabled()) {
      return;
    }

    // updateViaCache: "none" で sw.js 自体が HTTP キャッシュから配信されないようにする
    // 登録失敗は PWA 機能が無効になるだけで致命的ではない。本番でのみ発生するため、原因はログで追えるようにする（#438 レビュー）
    void navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .catch((error: unknown) => {
        console.warn("Service Worker の登録に失敗しました", error);
      });
  }, []);

  return null;
}
