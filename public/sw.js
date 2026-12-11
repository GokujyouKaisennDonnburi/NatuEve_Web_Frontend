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
  let raw = null;
  let payload = {};
  let parseFailed = false;
  try {
    raw = event.data ? event.data.text() : "(no data)";
    payload = JSON.parse(raw);
  } catch {
    parseFailed = true;
  }
  const url = toAppUrl(payload.url);
  console.log("[sw-debug] push raw:", raw, "url:", url);
  await self.registration.showNotification(
    parseFailed ? "sw-debug: PARSE FAILED" : payload.title || "なちゅいべ",
    {
      body: parseFailed ? `raw=${raw}` : payload.body || "(body empty)",
      icon: "/icons/pwa-icon-192.png",
      data: { url },
    },
  );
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
  console.log("[sw-debug] notificationclick: url =", url);
  event.notification.close();
  event.waitUntil(focusOrOpenPage(url));
});

async function focusOrOpenPage(url) {
  // includeUncontrolled: true で、SW 更新直後など制御外になったウィンドウも探す
  const clientList = await self.clients.matchAll({
    type: "window",
    includeUncontrolled: true,
  });
  console.log(
    "[sw-debug] clients:",
    JSON.stringify(clientList.map((client) => client.url)),
  );
  // すでに遷移先を開いているウィンドウがあればそのままフォーカスする
  const samePageClient = clientList.find((client) => client.url === url);
  if (samePageClient) {
    await samePageClient.focus();
    return;
  }
  const windowClient = clientList[0];
  if (windowClient) {
    if (typeof windowClient.navigate === "function") {
      try {
        // focus を先に呼ぶと navigate が始まらない・固まることがあるため、先に遷移させる
        await windowClient.navigate(url);
        await windowClient.focus();
        return;
      } catch {
        // navigate に失敗した（制御外のウィンドウなど）ときは新規で開く
      }
    }
  }
  await self.clients.openWindow(url);
}
