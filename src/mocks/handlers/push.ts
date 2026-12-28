// このファイルは、プッシュ通知の購読の登録・解除モックエンドポイントを定義する（#506）。
// どちらも認証必須。NatuEve_API ADR-0059 の契約に合わせる。
// - POST /api/v1/push/subscriptions: 成功時は 201（ボディなし）。endpoint の重複は上書き。
// - POST /api/v1/push/subscriptions/unsubscribe: 成功時は 204（該当がなくても 204）。
// - endpoint は https の URL で、Push Service の許可リストに一致するホストだけを受け付ける。
// - VAPID 鍵が未設定の環境では API が 503（push_unavailable）を返すため、
//   その挙動を確認できるよう endpoint に "vapid-unset" を含めた場合に 503 を返す。
import { HttpResponse, http } from "msw";

import {
  getBearerToken,
  TOKEN_TO_PROFILE_ID,
  unauthorizedResponse,
} from "@/mocks/handlers/events/auth";

// endpoint のホストの許可リスト（NatuEve_API ADR-0059 の初期値）。
// `*` から始まる項目は、`.notify.windows.com` で終わるホスト名に一致させる。
const ALLOWED_PUSH_SERVICE_HOSTS = [
  "fcm.googleapis.com",
  "updates.push.services.mozilla.com",
  "web.push.apple.com",
  "*.notify.windows.com",
];

type PushSubscriptionRequestBody = {
  endpoint?: unknown;
  keys?: {
    p256dh?: unknown;
    auth?: unknown;
  };
  expirationTime?: unknown;
};

type UnsubscribeRequestBody = {
  endpoint?: unknown;
};

const invalidRequestBody = (message: string) =>
  HttpResponse.json(
    { error: { code: "invalid_request", message } },
    { status: 400 },
  );

// base64url のみで構成された文字列かどうか。keys の値の検証に使う。
const isBase64Url = (value: string): boolean =>
  value.length > 0 && /^[A-Za-z0-9_-]+$/.test(value);

// endpoint が許可リストの Push Service に一致する https の URL かどうか。
// ホスト名は小文字にし、末尾のドットを除いてから比べる（NatuEve_API ADR-0059）。
const isAllowedEndpoint = (value: string): boolean => {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" || url.username || url.password) {
    return false;
  }
  if (url.port && url.port !== "443") {
    return false;
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  return ALLOWED_PUSH_SERVICE_HOSTS.some((allowed) => {
    if (allowed.startsWith("*")) {
      const suffix = allowed.slice(1); // ".notify.windows.com"
      return host.endsWith(suffix);
    }
    return host === allowed;
  });
};

export const pushHandlers = [
  http.post("/api/v1/push/subscriptions", async ({ request }) => {
    // 既知トークン以外は 401（events/auth.ts のモックの認証方針に揃える）
    const token = getBearerToken(request.headers.get("authorization"));
    if (!(token in TOKEN_TO_PROFILE_ID)) {
      return unauthorizedResponse();
    }

    let body: PushSubscriptionRequestBody | undefined;
    try {
      body = (await request.json()) as PushSubscriptionRequestBody;
    } catch {
      body = undefined;
    }
    if (typeof body !== "object" || body === null) {
      return invalidRequestBody("リクエストボディが不正です");
    }

    const { endpoint, keys, expirationTime } = body;
    if (typeof endpoint !== "string") {
      return invalidRequestBody("endpoint は必須です");
    }
    // VAPID 鍵が未設定の環境の 503（push_unavailable）を再現する。
    // 実際の API は鍵の有無で挙動が変わるため、モックでは endpoint の目印で切り替える。
    if (endpoint.includes("vapid-unset")) {
      return HttpResponse.json(
        {
          error: {
            code: "push_unavailable",
            message: "この環境ではプッシュ通知を利用できません",
          },
        },
        { status: 503 },
      );
    }
    if (!isAllowedEndpoint(endpoint)) {
      return invalidRequestBody("endpoint が不正です");
    }
    if (
      typeof keys !== "object" ||
      keys === null ||
      typeof keys.p256dh !== "string" ||
      !isBase64Url(keys.p256dh) ||
      typeof keys.auth !== "string" ||
      !isBase64Url(keys.auth)
    ) {
      return invalidRequestBody("keys が不正です");
    }
    if (
      expirationTime !== undefined &&
      expirationTime !== null &&
      typeof expirationTime !== "number"
    ) {
      return invalidRequestBody("expirationTime が不正です");
    }

    return new HttpResponse(null, { status: 201 });
  }),

  http.post("/api/v1/push/subscriptions/unsubscribe", async ({ request }) => {
    // 既知トークン以外は 401（events/auth.ts のモックの認証方針に揃える）
    const token = getBearerToken(request.headers.get("authorization"));
    if (!(token in TOKEN_TO_PROFILE_ID)) {
      return unauthorizedResponse();
    }

    let body: UnsubscribeRequestBody | undefined;
    try {
      body = (await request.json()) as UnsubscribeRequestBody;
    } catch {
      body = undefined;
    }
    if (typeof body !== "object" || body === null) {
      return invalidRequestBody("リクエストボディが不正です");
    }

    const { endpoint } = body;
    if (typeof endpoint !== "string") {
      return invalidRequestBody("endpoint は必須です");
    }
    if (endpoint.includes("vapid-unset")) {
      return HttpResponse.json(
        {
          error: {
            code: "push_unavailable",
            message: "この環境ではプッシュ通知を利用できません",
          },
        },
        { status: 503 },
      );
    }
    if (!isAllowedEndpoint(endpoint)) {
      return invalidRequestBody("endpoint が不正です");
    }

    // 該当する購読がなくても 204 を返す（ADR-0059）。
    return new HttpResponse(null, { status: 204 });
  }),
];
