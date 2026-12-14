import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ServiceWorkerRegistrar } from "@/components/layouts/ServiceWorkerRegistrar";
import { PUSH_NOTIFICATION_NAVIGATION_MESSAGE } from "@/constants/pwa";

const registerMock = vi.fn();
const addEventListenerMock = vi.fn();
const removeEventListenerMock = vi.fn();
const routerPushMock = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: routerPushMock }),
}));

const stubServiceWorker = () => {
  registerMock.mockResolvedValue(undefined);
  vi.stubGlobal("navigator", {
    serviceWorker: {
      register: registerMock,
      addEventListener: addEventListenerMock,
      removeEventListener: removeEventListenerMock,
    },
  });
};

const emitMessage = (data: unknown) => {
  const handler = addEventListenerMock.mock.calls.find(
    ([type]) => type === "message",
  )?.[1];
  // リスナーの登録自体が壊れても pass しないように、ハンドラの存在を検証する
  expect(handler).toBeDefined();
  handler({ data });
};

// 本番ビルドで MSW が無効のときに SW 関係が有効になる共通セットアップ
const setupEnabled = () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_USE_MSW", "false");
  stubServiceWorker();
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  registerMock.mockReset();
  addEventListenerMock.mockReset();
  removeEventListenerMock.mockReset();
  routerPushMock.mockReset();
});

describe("ServiceWorkerRegistrar", () => {
  it("本番ビルドで MSW が無効なら /sw.js を updateViaCache: none で登録する", () => {
    setupEnabled();

    render(<ServiceWorkerRegistrar />);

    expect(registerMock).toHaveBeenCalledWith("/sw.js", {
      updateViaCache: "none",
    });
  });

  it("MSW が有効なビルドでは登録しない", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "true");
    stubServiceWorker();

    render(<ServiceWorkerRegistrar />);

    expect(registerMock).not.toHaveBeenCalled();
  });

  it("開発時（next dev）は HMR やキャッシュとの干渉を避けるため登録しない", () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "false");
    stubServiceWorker();

    render(<ServiceWorkerRegistrar />);

    expect(registerMock).not.toHaveBeenCalled();
  });

  it("Service Worker に対応しないブラウザでも例外を投げない", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "false");
    vi.stubGlobal("navigator", {});

    expect(() => render(<ServiceWorkerRegistrar />)).not.toThrow();
    expect(registerMock).not.toHaveBeenCalled();
  });

  it("通知タップの遷移メッセージを受けたらその URL に遷移する", () => {
    setupEnabled();

    render(<ServiceWorkerRegistrar />);
    emitMessage({
      type: PUSH_NOTIFICATION_NAVIGATION_MESSAGE,
      url: "/event/event-1",
    });

    expect(routerPushMock).toHaveBeenCalledWith("/event/event-1");
  });

  it("通知タップの遷移メッセージでも相対パスでない URL は無視する", () => {
    setupEnabled();

    render(<ServiceWorkerRegistrar />);
    emitMessage({
      type: PUSH_NOTIFICATION_NAVIGATION_MESSAGE,
      url: "https://example.com/event/event-1",
    });

    expect(routerPushMock).not.toHaveBeenCalled();
  });

  it("通知タップの遷移メッセージでもプロトコル相対 URL は無視する", () => {
    setupEnabled();

    render(<ServiceWorkerRegistrar />);
    emitMessage({
      type: PUSH_NOTIFICATION_NAVIGATION_MESSAGE,
      url: "//example.com/event/event-1",
    });

    expect(routerPushMock).not.toHaveBeenCalled();
  });

  it("通知タップの遷移メッセージでもバックスラッシュ形式の URL は無視する", () => {
    setupEnabled();

    render(<ServiceWorkerRegistrar />);
    emitMessage({
      type: PUSH_NOTIFICATION_NAVIGATION_MESSAGE,
      url: "/\\example.com/event/event-1",
    });

    expect(routerPushMock).not.toHaveBeenCalled();
  });

  it("既知のメッセージタイプ以外は無視する", () => {
    setupEnabled();

    render(<ServiceWorkerRegistrar />);
    emitMessage({ type: "UNKNOWN", url: "/event/event-1" });

    expect(routerPushMock).not.toHaveBeenCalled();
  });

  it("登録が失敗しても未処理の拒否にならない", async () => {
    setupEnabled();
    registerMock.mockRejectedValue(new Error("register failed"));

    const rejections: unknown[] = [];
    const onUnhandledRejection = (reason: unknown) => {
      rejections.push(reason);
    };
    const warnSpy = vi
      .spyOn(console, "warn")
      .mockImplementation(() => undefined);
    process.on("unhandledRejection", onUnhandledRejection);
    try {
      render(<ServiceWorkerRegistrar />);
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(rejections).toEqual([]);
      expect(warnSpy).toHaveBeenCalledWith(
        "Service Worker の登録に失敗しました",
        expect.any(Error),
      );
    } finally {
      process.off("unhandledRejection", onUnhandledRejection);
      warnSpy.mockRestore();
    }
  });
});

describe("public/sw.js と pwa.ts のメッセージタイプの対管理", () => {
  it("sw.js は PUSH_NOTIFICATION_NAVIGATION_MESSAGE と同じリテラルを送る", () => {
    // sw.js は TS 定数を import できないため、リテラルが一致することを機械的に検証する
    const swSource = readFileSync(
      join(process.cwd(), "public", "sw.js"),
      "utf8",
    );
    expect(swSource).toContain(
      `type: "${PUSH_NOTIFICATION_NAVIGATION_MESSAGE}"`,
    );
  });
});
