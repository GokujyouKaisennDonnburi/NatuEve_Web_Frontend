// PWA 用の Service Worker（#437）。最小構成で、キャッシュ戦略・プッシュ通知は別 Issue。
// install で即座に新バージョンへ切り替え、activate で既存クライアントも制御対象にする。
// キャッシュを導入する際は、skipWaiting の即時適用とキャッシュバージョンの整合（古いアセットで
// 描画されたページと新しいキャッシュの不整合）を再検討する。
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
