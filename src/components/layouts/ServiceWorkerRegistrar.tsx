"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

// アプリ用の Service Worker（public/sw.js、#437）を登録するコンポーネント。
// MSW の mockServiceWorker.js と同じスコープ（/）を使うため、MSW が有効なビルドでは
// 登録しない。開発時（next dev）も HMR やキャッシュとの干渉を避けるため登録しない（#438）。
// プッシュ通知（#501）のタップ時は、Service Worker から遷移先 URL のメッセージを受けて
// ページ側で遷移する（client.navigate() は Chrome で動作しないため）。
export function ServiceWorkerRegistrar() {
  const router = useRouter();

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      process.env.NEXT_PUBLIC_USE_MSW === "true" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    // 通知タップの遷移先を Service Worker から受ける
    const onMessage = (event: MessageEvent) => {
      const data = event.data as { type?: string; url?: string } | null;
      if (data?.type !== "PUSH_NOTIFICATION_NAVIGATION") {
        return;
      }
      if (typeof data.url !== "string" || !data.url.startsWith("/")) {
        return;
      }
      router.push(data.url);
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => {
      // afterEach の unstub で Service Worker が消えた後に cleanup が走ることがあるため防御する
      if (typeof navigator.serviceWorker?.removeEventListener === "function") {
        navigator.serviceWorker.removeEventListener("message", onMessage);
      }
    };
  }, [router]);

  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      process.env.NEXT_PUBLIC_USE_MSW === "true" ||
      !("serviceWorker" in navigator)
    ) {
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
