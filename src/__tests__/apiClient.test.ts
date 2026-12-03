import { afterEach, describe, expect, it, vi } from "vitest";

// NEXT_PUBLIC_* はモジュール読み込み時に取り込まれるため、テストごとにモジュールを再読み込みする。
afterEach(() => {
  vi.doUnmock("@/services/mockAuth");
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("apiFetch", () => {
  it("サーバー側で NEXT_PUBLIC_API_BASE_URL が未設定なら例外を投げる", async () => {
    const fetchMock = vi.fn();
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "false");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "");
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("fetch", fetchMock);
    vi.resetModules();

    const { apiFetch } = await import("@/services/apiClient");

    await expect(apiFetch("/api/v1/events/1", { auth: false })).rejects.toThrow(
      "NEXT_PUBLIC_API_BASE_URL",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("開発時のサーバー側 MSW は固定オリジンの絶対 URL に変換する", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({}),
    } as Response);
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "");
    vi.stubEnv("NODE_ENV", "development");
    vi.stubGlobal("window", undefined);
    vi.stubGlobal("fetch", fetchMock);
    vi.resetModules();

    const { apiFetch } = await import("@/services/apiClient");

    await apiFetch("/api/v1/events/1", { auth: false });

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:3000/api/v1/events/1",
      expect.objectContaining({
        headers: expect.any(Headers),
      }),
    );
  });

  // 初回描画の auth: false のリクエストが Service Worker の起動前に MSW を素通りしないようにする（#477）。
  it.each([
    true,
    false,
  ])("ブラウザでモック有効時は auth: %s でも Service Worker の起動完了を待ってから fetch する", async (auth) => {
    const calls: string[] = [];
    let resolveWorker: () => void = () => undefined;
    const syncMockWorker = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          resolveWorker = () => {
            calls.push("worker-started");
            resolve();
          };
        }),
    );
    vi.doMock("@/services/mockAuth", () => ({
      isMockAuthEnabled: () => true,
      getMockAuthSession: () => null,
      syncMockWorker,
    }));
    const fetchMock = vi.fn(async () => {
      calls.push("fetch");
      return new Response("{}");
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.resetModules();

    const { apiFetch } = await import("@/services/apiClient");

    const pending = apiFetch("/api/v1/tags", { auth });
    await vi.waitFor(() => expect(syncMockWorker).toHaveBeenCalledWith(true));
    expect(fetchMock).not.toHaveBeenCalled();

    resolveWorker();
    await pending;

    expect(calls).toEqual(["worker-started", "fetch"]);
    // MSW がインターセプトできるよう、相対パスのまま fetch する。
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/tags",
      expect.objectContaining({ headers: expect.any(Headers) }),
    );
  });

  it("モック有効時に Service Worker を起動できなければ、auth: false でも fetch せず例外にする", async () => {
    vi.doMock("@/services/mockAuth", () => ({
      isMockAuthEnabled: () => true,
      getMockAuthSession: () => null,
      syncMockWorker: vi.fn().mockRejectedValue(new Error("worker failed")),
    }));
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    vi.resetModules();

    const { apiFetch } = await import("@/services/apiClient");

    await expect(apiFetch("/api/v1/tags", { auth: false })).rejects.toThrow(
      "worker failed",
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("モック無効時は Service Worker を待たずに実 API へ fetch する", async () => {
    const syncMockWorker = vi.fn();
    vi.doMock("@/services/mockAuth", () => ({
      isMockAuthEnabled: () => false,
      getMockAuthSession: () => null,
      syncMockWorker,
    }));
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:8085");
    const fetchMock = vi.fn(async () => new Response("{}"));
    vi.stubGlobal("fetch", fetchMock);
    vi.resetModules();

    const { apiFetch } = await import("@/services/apiClient");

    await apiFetch("/api/v1/tags", { auth: false });

    expect(syncMockWorker).not.toHaveBeenCalled();
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8085/api/v1/tags",
      expect.objectContaining({ headers: expect.any(Headers) }),
    );
  });
});
