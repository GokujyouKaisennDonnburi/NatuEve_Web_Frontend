import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { pushHandlers } from "@/mocks/handlers/push";
import { MOCK_AUTH_SESSION } from "@/services/mockAuth";

// プッシュ通知の購読の登録・解除モックの挙動を検証する。
// ハンドラーを実際に HTTP で往復させ、画面が依存する POST /api/v1/push/subscriptions と
// POST /api/v1/push/subscriptions/unsubscribe の契約（NatuEve_API ADR-0059）を確認する。
const server = setupServer(...pushHandlers);

// MSW は相対パスのハンドラーを jsdom の location.origin 基準で解決するため、
// リクエストも同じ origin に合わせる。
const origin = () => window.location.origin;

const authHeaders = () => ({
  Authorization: `Bearer ${MOCK_AUTH_SESSION.token}`,
});

const subscribeEndpoint = "https://fcm.googleapis.com/fcm/send/abc:APA91bE";
const validSubscriptionBody = {
  endpoint: subscribeEndpoint,
  keys: {
    p256dh:
      "BEl62iUYgUivxIbad69zvqD2QfkD_Hc7y4WlY2pFQ0yYbBqTtBp4nJ9zWcBz4zQmFvXkLwPqRsTuVvWxYz0123",
    auth: "tBHItJI5svbpez7KI4CCXg",
  },
  expirationTime: null,
};

const postSubscribe = (
  body: unknown,
  headers: Record<string, string> = authHeaders(),
) =>
  fetch(`${origin()}/api/v1/push/subscriptions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

const postUnsubscribe = (
  body: unknown,
  headers: Record<string, string> = authHeaders(),
) =>
  fetch(`${origin()}/api/v1/push/subscriptions/unsubscribe`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });

beforeAll(() => {
  server.listen({ onUnhandledRequest: "error" });
});

afterAll(() => {
  server.close();
});

describe("モック: 購読の登録（POST /api/v1/push/subscriptions）", () => {
  it("許可リストの Push Service の endpoint は 201 で受け付ける（ボディなし）", async () => {
    const response = await postSubscribe(validSubscriptionBody);

    expect(response.status).toBe(201);
    await expect(response.text()).resolves.toBe("");
  });

  it("Firefox・Safari・Edge の Push Service の endpoint も受け付ける", async () => {
    for (const endpoint of [
      "https://updates.push.services.mozilla.com/push/v1/abc",
      "https://web.push.apple.com/abc",
      "https://abc.notify.windows.com/abc",
    ]) {
      const response = await postSubscribe({
        ...validSubscriptionBody,
        endpoint,
      });
      expect(response.status).toBe(201);
    }
  });

  it("Authorization ヘッダなしは 401 unauthorized", async () => {
    const response = await postSubscribe(validSubscriptionBody, {});

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "unauthorized" },
    });
  });

  it("未知のトークンは 401 unauthorized", async () => {
    const response = await postSubscribe(validSubscriptionBody, {
      Authorization: "Bearer unknown-token",
    });

    expect(response.status).toBe(401);
  });

  it("許可リスト外のホストの endpoint は 400 invalid_request", async () => {
    const response = await postSubscribe({
      ...validSubscriptionBody,
      endpoint: "https://example.com/push/abc",
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "invalid_request" },
    });
  });

  it("https 以外の endpoint は 400", async () => {
    const response = await postSubscribe({
      ...validSubscriptionBody,
      endpoint: "http://fcm.googleapis.com/fcm/send/abc",
    });

    expect(response.status).toBe(400);
  });

  it("443 以外のポートを含む endpoint は 400", async () => {
    const response = await postSubscribe({
      ...validSubscriptionBody,
      endpoint: "https://fcm.googleapis.com:8080/fcm/send/abc",
    });

    expect(response.status).toBe(400);
  });

  it("keys が欠けた・base64url でないボディは 400", async () => {
    const missingKeys = await postSubscribe({ endpoint: subscribeEndpoint });
    expect(missingKeys.status).toBe(400);

    const emptyP256dh = await postSubscribe({
      ...validSubscriptionBody,
      keys: { p256dh: "", auth: "tBHItJI5svbpez7KI4CCXg" },
    });
    expect(emptyP256dh.status).toBe(400);

    const invalidAuth = await postSubscribe({
      ...validSubscriptionBody,
      keys: {
        p256dh: "BEl62iUYgUivxIbad69zvqD2Q",
        auth: "not base64url +/",
      },
    });
    expect(invalidAuth.status).toBe(400);
  });

  it("JSON として解釈できないボディは 400", async () => {
    const response = await fetch(`${origin()}/api/v1/push/subscriptions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: "not-json",
    });

    expect(response.status).toBe(400);
  });

  it("VAPID 鍵が未設定の環境相当（vapid-unset の目印）は 503 push_unavailable", async () => {
    const response = await postSubscribe({
      ...validSubscriptionBody,
      endpoint: "https://fcm.googleapis.com/fcm/send/vapid-unset",
    });

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "push_unavailable" },
    });
  });
});

describe("モック: 購読の解除（POST /api/v1/push/subscriptions/unsubscribe）", () => {
  it("endpoint をボディで受け取り、204 を返す", async () => {
    const response = await postUnsubscribe({ endpoint: subscribeEndpoint });

    expect(response.status).toBe(204);
    await expect(response.text()).resolves.toBe("");
  });

  it("該当する購読がなくても 204 を返す", async () => {
    const first = await postUnsubscribe({ endpoint: subscribeEndpoint });
    expect(first.status).toBe(204);

    const second = await postUnsubscribe({ endpoint: subscribeEndpoint });
    expect(second.status).toBe(204);
  });

  it("endpoint を URL ではなくボディで受け取る（クエリに載せた場合は 400）", async () => {
    const response = await fetch(
      `${origin()}/api/v1/push/subscriptions/unsubscribe?endpoint=${encodeURIComponent(subscribeEndpoint)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({}),
      },
    );

    expect(response.status).toBe(400);
  });

  it("Authorization ヘッダなしは 401 unauthorized", async () => {
    const response = await postUnsubscribe({ endpoint: subscribeEndpoint }, {});

    expect(response.status).toBe(401);
  });

  it("許可リスト外の endpoint は 400 invalid_request", async () => {
    const response = await postUnsubscribe({
      endpoint: "https://example.com/push/abc",
    });

    expect(response.status).toBe(400);
  });

  it("VAPID 鍵が未設定の環境相当は 503 push_unavailable", async () => {
    const response = await postUnsubscribe({
      endpoint: "https://fcm.googleapis.com/fcm/send/vapid-unset",
    });

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toMatchObject({
      error: { code: "push_unavailable" },
    });
  });
});
