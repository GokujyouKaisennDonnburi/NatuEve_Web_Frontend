import { afterEach, describe, expect, it, vi } from "vitest";

// syncMockWorker はモジュール内に起動状態を持つため、テストごとにモジュールを再読み込みする。
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("isMockAuthEnabled", () => {
  it.each([
    "development",
    "test",
  ])("NODE_ENV=%s で NEXT_PUBLIC_USE_MSW=true なら有効にする", async (nodeEnv) => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");
    vi.stubEnv("NODE_ENV", nodeEnv);

    const { isMockAuthEnabled } = await import("@/services/mockAuth");

    expect(isMockAuthEnabled()).toBe(true);
  });

  // bun run preview で一覧（ブラウザの MSW）と詳細（SSR の実 API）のデータがずれないようにする（#477）。
  it("本番ビルドでは NEXT_PUBLIC_USE_MSW=true でも無効にする", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");
    vi.stubEnv("NODE_ENV", "production");

    const { isMockAuthEnabled } = await import("@/services/mockAuth");

    expect(isMockAuthEnabled()).toBe(false);
  });

  it("NEXT_PUBLIC_USE_MSW が true 以外なら無効にする", async () => {
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "false");
    vi.stubEnv("NODE_ENV", "development");

    const { isMockAuthEnabled } = await import("@/services/mockAuth");

    expect(isMockAuthEnabled()).toBe(false);
  });
});

const createRegistration = (scriptURL: string) =>
  ({
    active: { scriptURL },
    waiting: null,
    installing: null,
    unregister: vi.fn().mockResolvedValue(true),
  }) as unknown as ServiceWorkerRegistration;

const stubServiceWorker = (registrations: ServiceWorkerRegistration[]) => {
  vi.stubGlobal("navigator", {
    serviceWorker: {
      getRegistrations: vi.fn().mockResolvedValue(registrations),
    },
  });
};

describe("syncMockWorker", () => {
  // 再起動・リロード後は mockWorkerPromise がなく worker.stop() を呼べないため、
  // ブラウザに残った MSW の登録が実 API への通信を阻害しないよう解除する（#477）。
  it("無効化すると、以前に登録された MSW の Service Worker だけを解除する", async () => {
    const mockRegistration = createRegistration(
      "http://localhost:3000/mockServiceWorker.js",
    );
    const otherRegistration = createRegistration("http://localhost:3000/sw.js");
    stubServiceWorker([mockRegistration, otherRegistration]);

    const { syncMockWorker } = await import("@/services/mockAuth");
    await syncMockWorker(false);

    expect(mockRegistration.unregister).toHaveBeenCalledTimes(1);
    expect(otherRegistration.unregister).not.toHaveBeenCalled();
  });

  it("Service Worker に対応しないブラウザでも無効化で例外を投げない", async () => {
    vi.stubGlobal("navigator", {});

    const { syncMockWorker } = await import("@/services/mockAuth");

    await expect(syncMockWorker(false)).resolves.toBeUndefined();
  });
});
