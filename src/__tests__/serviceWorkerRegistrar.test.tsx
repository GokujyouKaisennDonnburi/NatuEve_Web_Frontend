import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ServiceWorkerRegistrar } from "@/components/layouts/ServiceWorkerRegistrar";

const registerMock = vi.fn();

const stubServiceWorker = () => {
  registerMock.mockResolvedValue(undefined);
  vi.stubGlobal("navigator", {
    serviceWorker: {
      register: registerMock,
    },
  });
};

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  registerMock.mockReset();
});

describe("ServiceWorkerRegistrar", () => {
  it("本番ビルドで MSW が無効なら /sw.js を updateViaCache: none で登録する", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "false");
    stubServiceWorker();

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

  it("登録が失敗しても未処理の拒否にならない", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_USE_MSW", "false");
    registerMock.mockRejectedValue(new Error("register failed"));
    vi.stubGlobal("navigator", {
      serviceWorker: {
        register: registerMock,
      },
    });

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
