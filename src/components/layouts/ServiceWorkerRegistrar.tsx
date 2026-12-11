"use client";

import { useEffect } from "react";

// アプリ用の Service Worker（public/sw.js、#437）を登録するコンポーネント。
// MSW の mockServiceWorker.js と同じスコープ（/）を使うため、MSW が有効なビルドでは
// 登録しない。開発時（next dev）も HMR やキャッシュとの干渉を避けるため登録しない（#438）。
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (
      process.env.NODE_ENV !== "production" ||
      process.env.NEXT_PUBLIC_USE_MSW === "true" ||
      !("serviceWorker" in navigator)
    ) {
      return;
    }

    // updateViaCache: "none" で sw.js 自体が HTTP キャッシュから配信されないようにする
    void navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .catch(() => undefined);
  }, []);

  return null;
}
