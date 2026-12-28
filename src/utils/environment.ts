// アプリ用の Service Worker（public/sw.js、#437）を登録・利用してよい環境かどうか。
// MSW の mockServiceWorker.js はアプリ用 SW と同じスコープ（/）を使うため、
// MSW が有効なビルドでは登録しない。開発時（next dev）も HMR やキャッシュとの
// 干渉を避けるため登録しない（#438）。
// Service Worker の登録（ServiceWorkerRegistrar）とプッシュ通知の購読（#506）が
// 同じ判定を使うため、ここに集約する。
export function isAppServiceWorkerEnabled(): boolean {
  return (
    process.env.NODE_ENV === "production" &&
    process.env.NEXT_PUBLIC_USE_MSW !== "true" &&
    typeof window !== "undefined" &&
    "serviceWorker" in navigator
  );
}
