import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PwaInstallBottomSheet } from "@/components/organisms/participation/PwaInstallBottomSheet";
import { ROUTES } from "@/constants/routes";
import { PWA_INSTALL_SHEET_SUPPRESS_KEY } from "@/constants/pwa";
import { clearPwaInstallPrompt } from "@/utils/pwaInstallStore";

const ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
const PC_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const pushMock = vi.fn();

// ボトムシートは iOS では案内ページへの遷移を使うため router をモックする。
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

// jsdom には window.matchMedia が無いため、常に非マッチのスタブに差し替える。
const originalMatchMedia = window.matchMedia;
const originalUserAgent = window.navigator.userAgent;

function setUserAgent(userAgent: string) {
  Object.defineProperty(window.navigator, "userAgent", {
    value: userAgent,
    configurable: true,
  });
}

beforeEach(() => {
  pushMock.mockClear();
  // インストールイベントのストアはモジュールレベルで保持するため、テスト間で持ち越さない。
  clearPwaInstallPrompt();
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
  Object.defineProperty(window.navigator, "userAgent", {
    value: originalUserAgent,
    configurable: true,
  });
  window.sessionStorage.clear();
});

describe("PwaInstallBottomSheet", () => {
  it("Android のブラウザでは完了画面でボトムシートを表示する", async () => {
    setUserAgent(ANDROID_UA);

    render(<PwaInstallBottomSheet />);

    expect(
      await screen.findByText("ホーム画面に追加しませんか？"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "ホーム画面に追加する" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "今はしない" }),
    ).toBeInTheDocument();
  });

  it("PC では表示しない", async () => {
    setUserAgent(PC_UA);

    render(<PwaInstallBottomSheet />);

    // プラットフォーム判定はマウント後に行われるため、確定するまで待ってから見る。
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("「今はしない」を選ぶと、そのセッション中は二度と表示しない", async () => {
    setUserAgent(ANDROID_UA);

    const { unmount } = render(<PwaInstallBottomSheet />);
    fireEvent.click(await screen.findByRole("button", { name: "今はしない" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      window.sessionStorage.getItem(PWA_INSTALL_SHEET_SUPPRESS_KEY),
    ).not.toBeNull();

    // 同じセッションで再度マウントしても抑制されたままになる。
    unmount();
    render(<PwaInstallBottomSheet />);

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("マウント時に「ホーム画面に追加する」ボタンへフォーカスを移す", async () => {
    setUserAgent(ANDROID_UA);

    render(<PwaInstallBottomSheet />);

    expect(
      await screen.findByRole("button", { name: "ホーム画面に追加する" }),
    ).toHaveFocus();
  });

  it("Android で「ホーム画面に追加する」を押すとインストールプロンプトを出し、承諾したら閉じる", async () => {
    setUserAgent(ANDROID_UA);
    const prompt = vi.fn().mockResolvedValue(undefined);

    render(<PwaInstallBottomSheet />);
    await screen.findByRole("dialog");

    // usePwaInstall が捕捉する beforeinstallprompt を後から流す。
    const event = new Event("beforeinstallprompt") as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
    };
    event.prompt = prompt;
    event.userChoice = Promise.resolve({ outcome: "accepted" });

    await act(async () => {
      window.dispatchEvent(event);
    });

    fireEvent.click(
      screen.getByRole("button", { name: "ホーム画面に追加する" }),
    );

    await waitFor(() => {
      expect(prompt).toHaveBeenCalledOnce();
    });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
    expect(pushMock).not.toHaveBeenCalled();
  });

  it("プロンプトの発火に失敗したら案内ページへフォールバックする", async () => {
    setUserAgent(ANDROID_UA);
    const prompt = vi.fn().mockRejectedValue(new Error("prompt failed"));

    render(<PwaInstallBottomSheet />);
    await screen.findByRole("dialog");

    const event = new Event("beforeinstallprompt") as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
    };
    event.prompt = prompt;
    event.userChoice = Promise.resolve({ outcome: "accepted" });

    await act(async () => {
      window.dispatchEvent(event);
    });

    fireEvent.click(
      screen.getByRole("button", { name: "ホーム画面に追加する" }),
    );

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith(ROUTES.GUIDE_SMARTPHONE);
    });
  });

  it("プロンプトが出ない環境(iOS など)では案内ページへ遷移する", async () => {
    setUserAgent(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    );

    render(<PwaInstallBottomSheet />);
    await screen.findByRole("dialog");

    fireEvent.click(
      screen.getByRole("button", { name: "ホーム画面に追加する" }),
    );

    expect(pushMock).toHaveBeenCalledWith(ROUTES.GUIDE_SMARTPHONE);
  });
});
