// PWA 用の Service Worker（#437）。最小構成で、キャッシュ戦略・プッシュ通知は別 Issue。
// install で即座に新バージョンへ切り替え、activate で既存クライアントも制御対象にする。
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
