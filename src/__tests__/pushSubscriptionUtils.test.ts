import { afterEach, describe, expect, it, vi } from "vitest";

import { MOCK_PUSH_ENDPOINT_STORAGE_KEY } from "@/constants/push";
import {
  getCurrentPushEndpoint,
  getPushPermission,
  getVapidPublicKey,
  isPushFlowEnabled,
  isPushSupported,
  subscribePushNotifications,
  unsubscribePushNotifications,
  unsubscribePushSubscriptionQuietly,
  urlBase64ToUint8Array,
} from "@/utils/pushSubscription";

// プッシュ通知の購読まわりのユーティリティを検証する。
// jsdom には PushManager・Notification・Service Worker がないため、
// 未対応環境での壊れない動作と、MSW モードのダミー購読の流れを中心に見る。

vi.mock("@/services/pushSubscription", () => ({
  registerPushSubscription: vi.fn(),
  unregisterPushSubscription: vi.fn(),
}));

const { unregisterPushSubscription } = await import(
  "@/services/pushSubscription"
);
const mockUnregister = vi.mocked(unregisterPushSubscription);

afterEach(() => {
  vi.unstubAllEnvs();
  window.localStorage.removeItem(MOCK_PUSH_ENDPOINT_STORAGE_KEY);
  vi.clearAllMocks();
});

describe("urlBase64ToUint8Array", () => {
  it("base64url をバイト列に変換する", () => {
    // バイト列 [0, 255, 1] の base64 は "AP8B"（パディング不要）
    const bytes = urlBase64ToUint8Array("AP8B");
    expect(Array.from(bytes)).toEqual([0, 255, 1]);
  });

  it("パディングが省略された base64url も変換する", () => {
    // バイト列 [255] の base64 は "/w=="。base64url では "_w"
    const bytes = urlBase64ToUint8Array("_w");
    expect(Array.from(bytes)).toEqual([255]);
  });

  it("- と _ を + と / に戻して変換する", () => {
    // base64 の "/f++"（base64url では "_f--"）はバイト列 [253, 255, 190]
    const bytes = urlBase64ToUint8Array("_f--");
    expect(Array.from(bytes)).toEqual([253, 255, 190]);
  });
});

describe("未対応環境（jsdom）での動作", () => {
  it("isPushSupported は false を返す", () => {
    expect(isPushSupported()).toBe(false);
  });

  it("getPushPermission は null を返す", () => {
    expect(getPushPermission()).toBeNull();
  });
});

describe("getVapidPublicKey", () => {
  it("NEXT_PUBLIC_VAPID_PUBLIC_KEY の値を返す", () => {
    vi.stubEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", "BEl62iUYgUivxIbad69zvqD2Q");

    expect(getVapidPublicKey()).toBe("BEl62iUYgUivxIbad69zvqD2Q");
  });

  it("未設定のときは空文字を返す", () => {
    vi.stubEnv("NEXT_PUBLIC_VAPID_PUBLIC_KEY", "");

    expect(getVapidPublicKey()).toBe("");
  });
});

describe("isPushFlowEnabled", () => {
  it("MSW モードでは有効", () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");

    expect(isPushFlowEnabled()).toBe(true);
  });

  it("本番ビルド（NEXT_PUBLIC_USE_MSW が false）では有効", () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "false");
    vi.stubEnv("NODE_ENV", "production");

    expect(isPushFlowEnabled()).toBe(true);
  });

  it("本番ビルドで MSW が有効な組み合わせは無効", () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");
    vi.stubEnv("NODE_ENV", "production");

    expect(isPushFlowEnabled()).toBe(false);
  });

  it("開発時の実 API モード（next dev）では無効", () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "false");
    vi.stubEnv("NODE_ENV", "development");

    expect(isPushFlowEnabled()).toBe(false);
  });
});

describe("MSW モードのダミー購読の流れ", () => {
  it("subscribePushNotifications はダミーの購読情報を生成し、endpoint を保存する", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");

    const payload = await subscribePushNotifications();

    expect(payload.endpoint).toMatch(/^https:\/\/fcm\.googleapis\.com\//);
    expect(payload.keys.p256dh).not.toBe("");
    expect(payload.keys.auth).not.toBe("");
    expect(window.localStorage.getItem(MOCK_PUSH_ENDPOINT_STORAGE_KEY)).toBe(
      payload.endpoint,
    );
  });

  it("getCurrentPushEndpoint は保存した endpoint を返す", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");

    const payload = await subscribePushNotifications();

    await expect(getCurrentPushEndpoint()).resolves.toBe(payload.endpoint);
  });

  it("unsubscribePushNotifications は保存した endpoint で解除 API を呼び、保存を消す", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");

    const payload = await subscribePushNotifications();
    await unsubscribePushNotifications();

    expect(mockUnregister).toHaveBeenCalledWith(payload.endpoint);
    expect(
      window.localStorage.getItem(MOCK_PUSH_ENDPOINT_STORAGE_KEY),
    ).toBeNull();
  });

  it("購読が無い場合の unsubscribePushNotifications は解除 API を呼ばない", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");

    await unsubscribePushNotifications();

    expect(mockUnregister).not.toHaveBeenCalled();
  });

  it("解除に失敗しても unsubscribePushSubscriptionQuietly は例外にしない", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");
    mockUnregister.mockRejectedValueOnce(new Error("503 push_unavailable"));
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    await subscribePushNotifications();
    await expect(unsubscribePushSubscriptionQuietly()).resolves.toBeUndefined();
    expect(warnSpy).toHaveBeenCalled();

    warnSpy.mockRestore();
  });
});
