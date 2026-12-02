import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  usePwaInstall,
  usePwaInstallSheetSuppression,
} from "@/hooks/usePwaInstall";
import { PWA_INSTALL_SHEET_SUPPRESS_KEY } from "@/constants/pwa";

import {
  clearPwaInstallPrompt,
  resetPwaInstallStateForTest,
  verifyPwaInstalled,
} from "@/utils/pwaInstallStore";

// jsdom には window.matchMedia が無いため、常に非マッチのスタブに差し替える。
const originalMatchMedia = window.matchMedia;
const originalGetInstalledRelatedApps = (
  navigator as Navigator & {
    getInstalledRelatedApps?: () => Promise<unknown[]>;
  }
).getInstalledRelatedApps;

// getInstalledRelatedApps() は lib.dom に型が無いため、任意の値として差し替える。
function setGetInstalledRelatedApps(
  impl: (() => Promise<unknown[]>) | undefined,
) {
  Object.defineProperty(navigator, "getInstalledRelatedApps", {
    value: impl,
    configurable: true,
  });
}

beforeEach(() => {
  // ストアはモジュールレベルで保持するため、テスト間で状態を持ち越さない。
  clearPwaInstallPrompt();
  resetPwaInstallStateForTest();
  window.matchMedia = vi.fn(
    (query: string) =>
      ({
        media: query,
        matches: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
});

afterEach(() => {
  if (originalMatchMedia) {
    window.matchMedia = originalMatchMedia;
  } else {
    Reflect.deleteProperty(window, "matchMedia");
  }
  if (originalGetInstalledRelatedApps) {
    setGetInstalledRelatedApps(originalGetInstalledRelatedApps);
  } else {
    Reflect.deleteProperty(navigator, "getInstalledRelatedApps");
  }
  window.sessionStorage.clear();
});

type PwaInstallState = ReturnType<typeof usePwaInstall>;

function Probe({ renders }: { renders: PwaInstallState[] }) {
  const state = usePwaInstall();
  renders.push(state);
  return null;
}

// beforeinstallprompt のイベントは Chrome 独自のメンバーを持つため、
// 標準の Event にメンバーを後付けしたものを作る。
function createInstallPromptEvent(options?: {
  outcome?: "accepted" | "dismissed";
}): Event & {
  prompt: ReturnType<typeof vi.fn>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
} {
  const event = new Event("beforeinstallprompt") as Event & {
    prompt: ReturnType<typeof vi.fn>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
  };

  event.prompt = vi.fn().mockResolvedValue(undefined);
  event.userChoice = Promise.resolve({
    outcome: options?.outcome ?? "accepted",
  });

  return event;
}

describe("usePwaInstall", () => {
  it("beforeinstallprompt を受け取るとインストール可能になり、prompt を実行できる", async () => {
    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);

    expect(renders[0].canInstall).toBe(false);

    const event = createInstallPromptEvent();
    act(() => {
      window.dispatchEvent(event);
    });

    const state = renders[renders.length - 1];
    expect(state.canInstall).toBe(true);

    let result: string | undefined;
    await act(async () => {
      result = await state.promptInstall();
    });

    expect(event.prompt).toHaveBeenCalledOnce();
    expect(result).toBe("accepted");

    // 一度使ったイベントは再利用できないため、インストール可能状態が解除される。
    expect(renders[renders.length - 1].canInstall).toBe(false);
  });

  it("拒否された場合は dismissed を返す", async () => {
    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);

    act(() => {
      window.dispatchEvent(createInstallPromptEvent({ outcome: "dismissed" }));
    });

    let result: string | undefined;
    await act(async () => {
      result = await renders[renders.length - 1].promptInstall();
    });

    expect(result).toBe("dismissed");
  });

  it("prompt() が失敗しても、使えなくなったイベントは破棄される", async () => {
    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);

    const event = createInstallPromptEvent();
    event.prompt = vi.fn().mockRejectedValue(new Error("prompt failed"));
    act(() => {
      window.dispatchEvent(event);
    });

    let error: unknown;
    await act(async () => {
      error = await renders[renders.length - 1].promptInstall().catch((e) => e);
    });

    expect(error).toBeInstanceOf(Error);
    // 失敗したイベントを残すと、以後の押下も失敗し続けるため破棄されている。
    expect(renders[renders.length - 1].canInstall).toBe(false);
  });

  it("マウント前に発火した beforeinstallprompt も拾える", () => {
    // beforeinstallprompt はページ読み込みにつき 1 回しか発火しないため、
    // 別ページ表示中（= フックのマウント前）に発火したイベントも保持できていることの確認。
    window.dispatchEvent(createInstallPromptEvent());

    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);

    expect(renders[renders.length - 1].canInstall).toBe(true);
  });

  it("beforeinstallprompt が来ていないときは unavailable を返す", async () => {
    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);

    let result: string | undefined;
    await act(async () => {
      result = await renders[renders.length - 1].promptInstall();
    });

    expect(result).toBe("unavailable");
  });

  it("appinstalled を受け取ったらインストール可能状態を解除する", () => {
    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);

    act(() => {
      window.dispatchEvent(createInstallPromptEvent());
    });
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    expect(renders[renders.length - 1].canInstall).toBe(false);
  });

  it("appinstalled を受け取ったらインストール完了状態になる", () => {
    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);

    expect(renders[0].isInstalled).toBe(false);

    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    expect(renders[renders.length - 1].isInstalled).toBe(true);
  });

  it("プロンプトで承諾したらインストール完了状態になる", async () => {
    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);

    act(() => {
      window.dispatchEvent(createInstallPromptEvent());
    });

    // appinstalled の発火を待たずとも、承諾した時点で完了画面を出せる（#478）。
    await act(async () => {
      await renders[renders.length - 1].promptInstall();
    });

    expect(renders[renders.length - 1].isInstalled).toBe(true);
  });

  it("プロンプトで拒否した場合はインストール完了状態にならない", async () => {
    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);

    act(() => {
      window.dispatchEvent(createInstallPromptEvent({ outcome: "dismissed" }));
    });

    await act(async () => {
      await renders[renders.length - 1].promptInstall();
    });

    expect(renders[renders.length - 1].isInstalled).toBe(false);
  });
});

describe("verifyPwaInstalled", () => {
  // PWA の削除はイベントが発火しないため、appinstalled で完了状態にした後でも
  // 実際にインストール済みかを getInstalledRelatedApps() で検証する（#478）。
  it("完了状態のときにインストール済みなら完了状態を維持する", async () => {
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    setGetInstalledRelatedApps(() =>
      Promise.resolve([{ platform: "webapp", id: "/" }]),
    );

    expect(await verifyPwaInstalled()).toBe(true);
  });

  it("完了状態でも実際には未インストールなら完了状態を解除する", async () => {
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    setGetInstalledRelatedApps(() => Promise.resolve([]));

    expect(await verifyPwaInstalled()).toBe(false);

    const renders: PwaInstallState[] = [];
    render(<Probe renders={renders} />);
    expect(renders[renders.length - 1].isInstalled).toBe(false);
  });

  it("未完了状態では検証せず false を返す", async () => {
    const getInstalledRelatedApps = vi
      .fn()
      .mockResolvedValue([{ platform: "webapp", id: "/" }]);
    setGetInstalledRelatedApps(getInstalledRelatedApps);

    expect(await verifyPwaInstalled()).toBe(false);
    expect(getInstalledRelatedApps).not.toHaveBeenCalled();
  });

  it("getInstalledRelatedApps に対応していない環境では完了状態を維持する", async () => {
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    setGetInstalledRelatedApps(undefined);

    expect(await verifyPwaInstalled()).toBe(true);
  });

  it("getInstalledRelatedApps が失敗しても完了状態を維持する", async () => {
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    setGetInstalledRelatedApps(() => Promise.reject(new Error("failed")));

    expect(await verifyPwaInstalled()).toBe(true);
  });
});

describe("usePwaInstallSheetSuppression", () => {
  function SuppressionProbe({
    renders,
  }: {
    renders: ReturnType<typeof usePwaInstallSheetSuppression>[];
  }) {
    const state = usePwaInstallSheetSuppression();
    renders.push(state);
    return null;
  }

  it("記録がなければ抑制されず、suppressForSession を呼ぶとセッションストレージに記録される", () => {
    const renders: ReturnType<typeof usePwaInstallSheetSuppression>[] = [];
    render(<SuppressionProbe renders={renders} />);

    expect(renders[0].isSuppressed).toBe(false);

    act(() => {
      renders[0].suppressForSession();
    });

    expect(
      window.sessionStorage.getItem(PWA_INSTALL_SHEET_SUPPRESS_KEY),
    ).not.toBeNull();
    expect(renders[renders.length - 1].isSuppressed).toBe(true);
  });

  it("記録があるセッションでは、マウント時から抑制状態になる", () => {
    window.sessionStorage.setItem(PWA_INSTALL_SHEET_SUPPRESS_KEY, "1");

    const renders: ReturnType<typeof usePwaInstallSheetSuppression>[] = [];
    render(<SuppressionProbe renders={renders} />);

    expect(renders[renders.length - 1].isSuppressed).toBe(true);
  });
});
