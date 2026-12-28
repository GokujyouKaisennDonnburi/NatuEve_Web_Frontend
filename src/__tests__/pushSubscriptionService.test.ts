import { afterEach, describe, expect, it, vi } from "vitest";

import { apiFetch } from "@/services/apiClient";
import {
  registerPushSubscription,
  unregisterPushSubscription,
} from "@/services/pushSubscription";
import type { PushSubscriptionPayload } from "@/types/push";
import { PushSubscriptionError } from "@/types/push";

// 購読 API の Service を検証する。認証まわり（Supabase）に依存させず、
// apiFetch への渡し方（パス・メソッド・ボディ）とエラーの変換だけを見る。

vi.mock("@/services/apiClient", () => ({ apiFetch: vi.fn() }));

const mockApiFetch = vi.mocked(apiFetch);

afterEach(() => {
  vi.clearAllMocks();
});

const payload: PushSubscriptionPayload = {
  endpoint: "https://fcm.googleapis.com/fcm/send/abc:APA91bE",
  keys: {
    p256dh: "BEl62iUYgUivxIbad69zvqD2QfkD_Hc7y4WlY2pFQ0yYbBqTtBp4nJ9zWcBz4zQ",
    auth: "tBHItJI5svbpez7KI4CCXg",
  },
  expirationTime: null,
};

const jsonResponse = (status: number, body: unknown) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }) as unknown as Response;

describe("registerPushSubscription", () => {
  it("POST /api/v1/push/subscriptions に購読情報を JSON で送る", async () => {
    mockApiFetch.mockResolvedValueOnce(jsonResponse(201, undefined));

    await expect(registerPushSubscription(payload)).resolves.toBeUndefined();

    expect(apiFetch).toHaveBeenCalledWith("/api/v1/push/subscriptions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  });

  it("503 push_unavailable は PushSubscriptionError（code: push_unavailable）になる", async () => {
    mockApiFetch.mockResolvedValueOnce(
      jsonResponse(503, {
        error: {
          code: "push_unavailable",
          message: "この環境ではプッシュ通知を利用できません",
        },
      }),
    );

    const error = await registerPushSubscription(payload).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(PushSubscriptionError);
    expect((error as PushSubscriptionError).code).toBe("push_unavailable");
    expect((error as PushSubscriptionError).status).toBe(503);
    expect((error as PushSubscriptionError).message).toBe(
      "この環境ではプッシュ通知を利用できません",
    );
  });

  it("エラーボディが JSON でない場合はステータス由来のメッセージで失敗する", async () => {
    mockApiFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => {
        throw new Error("not json");
      },
    } as unknown as Response);

    const error = await registerPushSubscription(payload).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(PushSubscriptionError);
    expect((error as PushSubscriptionError).status).toBe(500);
    expect((error as PushSubscriptionError).message).toContain(
      "プッシュ通知の購読の登録に失敗しました",
    );
  });
});

describe("unregisterPushSubscription", () => {
  it("POST /api/v1/push/subscriptions/unsubscribe に endpoint をボディで送る", async () => {
    mockApiFetch.mockResolvedValueOnce(jsonResponse(204, undefined));

    await expect(
      unregisterPushSubscription(payload.endpoint),
    ).resolves.toBeUndefined();

    expect(apiFetch).toHaveBeenCalledWith(
      "/api/v1/push/subscriptions/unsubscribe",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint: payload.endpoint }),
      },
    );
  });

  it("401 unauthorized は PushSubscriptionError（code: unauthorized）になる", async () => {
    mockApiFetch.mockResolvedValueOnce(
      jsonResponse(401, {
        error: { code: "unauthorized", message: "認証が必要です" },
      }),
    );

    const error = await unregisterPushSubscription(payload.endpoint).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(PushSubscriptionError);
    expect((error as PushSubscriptionError).code).toBe("unauthorized");
    expect((error as PushSubscriptionError).status).toBe(401);
  });
});
