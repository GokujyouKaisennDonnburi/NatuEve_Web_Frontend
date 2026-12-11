// PWA 用の Service Worker（#437）。プッシュ通知の受信・表示は #501。
// install で即座に新バージョンへ切り替え、activate で既存クライアントも制御対象にする。
// キャッシュを導入する際は、skipWaiting の即時適用とキャッシュバージョンの整合（古いアセットで
// 描画されたページと新しいキャッシュの不整合）を再検討する。
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// プッシュ通知の受信（#501）。ペイロードは ADR-0059（NatuEve_API）の
// title / body / url の JSON。受信の登録・解除は #506、オン・オフの切り替えは #507 が扱う。
self.addEventListener("push", (event) => {
  event.waitUntil(showNotification(event));
});

async function showNotification(event) {
  let payload = {};
  try {
    payload = event.data ? await event.data.json() : {};
  } catch {
    // ペイロードが JSON でない場合も、通知自体は既定値で出す
  }
  // JSON として正当でも null のことがあるため、オブジェクトでなければ既定値にする
  if (typeof payload !== "object" || payload === null) {
    payload = {};
  }
  const title =
    typeof payload.title === "string" && payload.title
      ? payload.title
      : "なちゅいべ";
  const url = toAppUrl(payload.url);
  await self.registration.showNotification(title, {
    body: typeof payload.body === "string" ? payload.body : "",
    icon: "/icons/pwa-icon-192.png",
    data: { url },
  });
}

// ペイロードの url をアプリ内（同一オリジン）の遷移先に限定する
function toAppUrl(value) {
  if (typeof value !== "string" || value.length === 0) {
    return "/";
  }
  try {
    const url = new URL(value, self.location.origin);
    if (url.origin !== self.location.origin) {
      return "/";
    }
    return url.href;
  } catch {
    return "/";
  }
}

// 通知のタップ（#501）。既存のウィンドウがあればそこで遷移させ、なければ新規で開く。
self.addEventListener("notificationclick", (event) => {
  const url = event.notification.data?.url || "/";
  event.notification.close();
  event.waitUntil(focusOrOpenPage(url));
});

async function focusOrOpenPage(url) {
  // includeUncontrolled: true で、SW 更新直後など制御外になったウィンドウも探す
  const clientList = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });
  // すでに遷移先を開いているウィンドウがあればそのままフォーカスする
  const samePageClient = clientList.find((client) => client.url === url);
  if (samePageClient) {
    await samePageClient.focus();
    return;
  }
  // 遷移させるウィンドウは可視のものを優先する（matchAll の返却順は仕様上保証されないため）
  const windowClient =
    clientList.find((client) => client.visibilityState === "visible") ??
    clientList[0];
  if (windowClient) {
    // client.navigate() は Chrome で遷移が固まる・無視されることがあるため、
    // ページ側（ServiceWorkerRegistrar）に遷移を依頼してフォーカスだけする。
    // メッセージタイプは src/constants/pwa.ts の PUSH_NOTIFICATION_NAVIGATION_MESSAGE
    // と対で管理する。url は通知に保持した同一オリジンのもので、ページ側のガードに
    // 合わせてパスだけを渡す
    const target = new URL(url, self.location.origin);
    await windowClient.focus();
    windowClient.postMessage({
      type: "PUSH_NOTIFICATION_NAVIGATION",
      url: target.pathname + target.search + target.hash,
    });
    return;
  }
  await self.clients.openWindow(url);
}
