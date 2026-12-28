import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  resetPushPermissionPromptForTest,
  usePushPermissionPrompt,
} from "@/hooks/usePushPermissionPrompt";

// プッシュ通知の許可を促すトーストの流れ（#506）を検証する。
// PushManager や Supabase に依存させないため、ユーティリティと Service を差し替える。

vi.mock("sonner", () => ({
  toast: Object.assign(vi.fn(), {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
  }),
}));

vi.mock("@/services/pushSubscription", () => ({
  registerPushSubscription: vi.fn(),
  unregisterPushSubscription: vi.fn(),
}));

vi.mock("@/utils/pushSubscription", () => ({
  getPushPermission: vi.fn(),
  getVapidPublicKey: vi.fn(),
  hasActivePushSubscription: vi.fn(),
  isPushFlowEnabled: vi.fn(),
  isPushSupported: vi.fn(),
  subscribePushNotifications: vi.fn(),
}));

import { registerPushSubscription } from "@/services/pushSubscription";
import { toast } from "sonner";
import { PushSubscriptionError } from "@/types/push";
import {
  getPushPermission,
  getVapidPublicKey,
  hasActivePushSubscription,
  isPushFlowEnabled,
  isPushSupported,
  subscribePushNotifications,
} from "@/utils/pushSubscription";

const mockToast = vi.mocked(toast);
const mockToastSuccess = vi.mocked(toast.success);
const mockToastError = vi.mocked(toast.error);
const mockRegister = vi.mocked(registerPushSubscription);
const mockIsPushFlowEnabled = vi.mocked(isPushFlowEnabled);
const mockIsPushSupported = vi.mocked(isPushSupported);
const mockGetVapidPublicKey = vi.mocked(getVapidPublicKey);
const mockGetPushPermission = vi.mocked(getPushPermission);
const mockHasActivePushSubscription = vi.mocked(hasActivePushSubscription);
const mockSubscribe = vi.mocked(subscribePushNotifications);

const SUBSCRIPTION_PAYLOAD = {
  endpoint: "https://fcm.googleapis.com/fcm/send/mock-abc",
  keys: { p256dh: "p256dh-key", auth: "auth-key" },
  expirationTime: null,
};

// 「受け取る」「後で」ボタンに設定された onClick を取り出す
type PromptOptions = {
  action: { label: string; onClick: () => void };
  cancel: { label: string; onClick: () => void };
};

const promptOptions = (callIndex = 0): PromptOptions | undefined =>
  mockToast.mock.calls[callIndex]?.[1] as PromptOptions | undefined;

const acceptAction = (callIndex = 0) => promptOptions(callIndex)?.action;
const cancelAction = (callIndex = 0) => promptOptions(callIndex)?.cancel;

const renderPrompt = () => renderHook(() => usePushPermissionPrompt());

const prompt = async (hook: ReturnType<typeof renderPrompt>) => {
  await act(async () => {
    await hook.result.current.promptIfPossible();
  });
};

beforeEach(() => {
  vi.clearAllMocks();
  window.sessionStorage.clear();
  resetPushPermissionPromptForTest();

  // 既定では「導線を出せる環境・許可が未決定・未購読」とする
  mockIsPushFlowEnabled.mockReturnValue(true);
  mockIsPushSupported.mockReturnValue(true);
  mockGetVapidPublicKey.mockReturnValue("vapid-public-key");
  mockGetPushPermission.mockReturnValue("default");
  mockHasActivePushSubscription.mockResolvedValue(false);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("導線を出さないケース", () => {
  it("導線を出せるビルドでない場合は何もしない", async () => {
    mockIsPushFlowEnabled.mockReturnValue(false);
    const hook = renderPrompt();

    await prompt(hook);

    expect(mockToast).not.toHaveBeenCalled();
  });

  it("プッシュ通知に未対応の環境では何もしない", async () => {
    mockIsPushSupported.mockReturnValue(false);
    const hook = renderPrompt();

    await prompt(hook);

    expect(mockToast).not.toHaveBeenCalled();
  });

  it("VAPID 公開鍵が未設定の環境では導線を出さない", async () => {
    mockGetVapidPublicKey.mockReturnValue("");
    const hook = renderPrompt();

    await prompt(hook);

    expect(mockToast).not.toHaveBeenCalled();
  });

  it("許可を拒否している環境では何もしない", async () => {
    mockGetPushPermission.mockReturnValue("denied");
    const hook = renderPrompt();

    await prompt(hook);

    expect(mockToast).not.toHaveBeenCalled();
  });

  it("同じセッションで「後で」を選んでいる場合は出さない", async () => {
    window.sessionStorage.setItem("natueve:push-permission-suppressed", "1");
    const hook = renderPrompt();

    await prompt(hook);

    expect(mockToast).not.toHaveBeenCalled();
  });

  it("すでに購読済みの場合は何もしない", async () => {
    mockHasActivePushSubscription.mockResolvedValue(true);
    const hook = renderPrompt();

    await prompt(hook);

    expect(mockToast).not.toHaveBeenCalled();
    expect(mockSubscribe).not.toHaveBeenCalled();
  });
});

describe("許可を促すトースト", () => {
  it("許可が未決定のときにトーストを出し、連続して呼んでも 1 つにする", async () => {
    const hook = renderPrompt();

    await prompt(hook);
    await prompt(hook);

    expect(mockToast).toHaveBeenCalledTimes(1);
    expect(mockToast.mock.calls[0]?.[0]).toBe(
      "イベントのリマインドをプッシュ通知で受け取りますか？",
    );
  });

  it("「後で」を選ぶとセッション中は再度出さない", async () => {
    const hook = renderPrompt();

    await prompt(hook);
    cancelAction()?.onClick();

    await prompt(hook);

    expect(mockToast).toHaveBeenCalledTimes(1);
    expect(
      window.sessionStorage.getItem("natueve:push-permission-suppressed"),
    ).toBe("1");
  });

  it("「受け取る」を押すと許可を求め、許可されると購読して API に登録する", async () => {
    const requestPermission = vi.fn().mockResolvedValue("granted");
    vi.stubGlobal("Notification", { requestPermission });
    mockSubscribe.mockResolvedValueOnce(SUBSCRIPTION_PAYLOAD);
    const hook = renderPrompt();

    await prompt(hook);
    expect(mockToast).toHaveBeenCalledTimes(1);

    acceptAction()?.onClick();
    await vi.waitFor(() => expect(mockRegister).toHaveBeenCalled());

    expect(requestPermission).toHaveBeenCalledTimes(1);
    expect(mockSubscribe).toHaveBeenCalledTimes(1);
    expect(mockRegister).toHaveBeenCalledWith(SUBSCRIPTION_PAYLOAD);
    expect(mockToastSuccess).toHaveBeenCalledTimes(1);
  });

  it("「受け取る」で拒否された場合は購読せず、セッション中は再度出さない", async () => {
    const requestPermission = vi.fn().mockResolvedValue("denied");
    vi.stubGlobal("Notification", { requestPermission });
    const hook = renderPrompt();

    await prompt(hook);

    acceptAction()?.onClick();
    await vi.waitFor(() => expect(requestPermission).toHaveBeenCalled());

    expect(mockSubscribe).not.toHaveBeenCalled();
    expect(mockRegister).not.toHaveBeenCalled();
    expect(
      window.sessionStorage.getItem("natueve:push-permission-suppressed"),
    ).toBe("1");
  });

  it("すでに許可済みで購読が無い場合は、確認なしで購読して登録する", async () => {
    mockGetPushPermission.mockReturnValue("granted");
    mockSubscribe.mockResolvedValueOnce(SUBSCRIPTION_PAYLOAD);
    const hook = renderPrompt();

    await prompt(hook);

    expect(mockToast).not.toHaveBeenCalled();
    expect(mockSubscribe).toHaveBeenCalledTimes(1);
    expect(mockRegister).toHaveBeenCalledWith(SUBSCRIPTION_PAYLOAD);
    expect(mockToastSuccess).toHaveBeenCalledTimes(1);
  });

  it("API が 503 push_unavailable を返したら、その旨を伝える", async () => {
    const requestPermission = vi.fn().mockResolvedValue("granted");
    vi.stubGlobal("Notification", { requestPermission });
    mockSubscribe.mockResolvedValueOnce(SUBSCRIPTION_PAYLOAD);
    mockRegister.mockRejectedValueOnce(
      new PushSubscriptionError(
        "push_unavailable",
        "この環境ではプッシュ通知を利用できません",
        503,
      ),
    );
    const hook = renderPrompt();

    await prompt(hook);
    acceptAction()?.onClick();

    await vi.waitFor(() =>
      expect(mockToastError).toHaveBeenCalledWith(
        "この環境ではプッシュ通知を利用できません。",
      ),
    );
  });

  it("その他の失敗は再試行を促すメッセージを伝える", async () => {
    const requestPermission = vi.fn().mockResolvedValue("granted");
    vi.stubGlobal("Notification", { requestPermission });
    mockSubscribe.mockRejectedValueOnce(new Error("network error"));
    const hook = renderPrompt();

    await prompt(hook);
    acceptAction()?.onClick();

    await vi.waitFor(() =>
      expect(mockToastError).toHaveBeenCalledWith(
        "プッシュ通知の設定に失敗しました。時間をおいて再度お試しください。",
      ),
    );
  });
});
