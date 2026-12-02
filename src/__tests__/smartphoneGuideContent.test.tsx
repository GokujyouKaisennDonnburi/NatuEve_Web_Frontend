import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SmartphoneGuideContent } from "@/components/organisms/guide/SmartphoneGuideContent";
import { ROUTES } from "@/constants/routes";
import { resetPwaInstallStateForTest } from "@/utils/pwaInstallStore";

import {
  restoreGetInstalledRelatedApps,
  stubGetInstalledRelatedApps,
} from "./pwaTestHelpers";

const ANDROID_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
const PC_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const originalMatchMedia = window.matchMedia;
const originalUserAgent = window.navigator.userAgent;

function setUserAgent(userAgent: string) {
  Object.defineProperty(window.navigator, "userAgent", {
    value: userAgent,
    configurable: true,
  });
}

// jsdom には window.matchMedia が無いため、スタブに差し替える。
// standalone はスタンドアロン表示の判定結果として渡す。
function setMatchMedia(matchesStandalone: boolean) {
  window.matchMedia = vi.fn(
    (query: string) =>
      ({
        media: query,
        matches: matchesStandalone && query === "(display-mode: standalone)",
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
}

beforeEach(() => {
  // ストアはモジュールレベルで保持するため、テスト間で状態を持ち越さない。
  resetPwaInstallStateForTest();
  setUserAgent(ANDROID_UA);
  setMatchMedia(false);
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
  restoreGetInstalledRelatedApps();
});

describe("SmartphoneGuideContent の表示切替（#478）", () => {
  it("スタンドアロン表示では追加済み画面を出す", async () => {
    setMatchMedia(true);

    render(<SmartphoneGuideContent initialView="android" />);

    expect(await screen.findByText("追加済みです")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "イベントを探す" }),
    ).toHaveAttribute("href", ROUTES.EVENT_LIST);
    expect(
      screen.getByRole("link", { name: "マイページを見る" }),
    ).toHaveAttribute("href", ROUTES.MYPAGE);
    // 追加案内は出さない。
    expect(
      screen.queryByText("ホーム画面に追加しました"),
    ).not.toBeInTheDocument();
  });

  it("スタンドアロンでなければ従来の案内を出す", async () => {
    setUserAgent(PC_UA);

    render(<SmartphoneGuideContent initialView="pc" />);

    // プラットフォーム判定はマウント後に行われるため、確定するまで待ってから見る。
    expect(
      await screen.findByText(
        "スマホのカメラでQRコードを読み取ってください。開いたページから、ホーム画面に追加できます。",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText("追加済みです")).not.toBeInTheDocument();
    expect(
      screen.queryByText("ホーム画面に追加しました"),
    ).not.toBeInTheDocument();
  });

  it("appinstalled を捕捉したら完了画面を出す", async () => {
    render(<SmartphoneGuideContent initialView="android" />);

    await act(async () => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    // メニューからの手動追加でも完了画面に反映される（#478）。
    expect(
      await screen.findByText("ホーム画面に追加しました"),
    ).toBeInTheDocument();
    expect(
      screen.getByText("ホーム画面にないときは、アプリ一覧を見てください。"),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "イベントを探す" }),
    ).toHaveAttribute("href", ROUTES.EVENT_LIST);
  });

  it("PC では完了状態になっても完了画面を出さない", async () => {
    setUserAgent(PC_UA);

    render(<SmartphoneGuideContent initialView="pc" />);

    await act(async () => {
      window.dispatchEvent(new Event("appinstalled"));
    });

    // PC Chrome でも appinstalled は発火するが、完了画面は Android 前提の
    // 文言を持つため、Android 判定のときに限って出す（#478 レビュー）。
    expect(
      await screen.findByText(
        "スマホのカメラでQRコードを読み取ってください。開いたページから、ホーム画面に追加できます。",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("ホーム画面に追加しました"),
    ).not.toBeInTheDocument();
  });

  it("プロンプトで承諾したら完了画面を出す", async () => {
    render(<SmartphoneGuideContent initialView="android" />);

    // usePwaInstall が捕捉する beforeinstallprompt を後から流す。
    const event = new Event("beforeinstallprompt") as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
    };
    event.prompt = vi.fn().mockResolvedValue(undefined);
    event.userChoice = Promise.resolve({ outcome: "accepted" });
    await act(async () => {
      window.dispatchEvent(event);
    });

    fireEvent.click(
      screen.getByRole("button", { name: "ホーム画面に追加する" }),
    );

    expect(
      await screen.findByText("ホーム画面に追加しました"),
    ).toBeInTheDocument();
  });

  it("プロンプトで拒否した場合は従来の案内のままになる", async () => {
    render(<SmartphoneGuideContent initialView="android" />);

    const event = new Event("beforeinstallprompt") as Event & {
      prompt: () => Promise<void>;
      userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
    };
    event.prompt = vi.fn().mockResolvedValue(undefined);
    event.userChoice = Promise.resolve({ outcome: "dismissed" });
    await act(async () => {
      window.dispatchEvent(event);
    });

    fireEvent.click(
      screen.getByRole("button", { name: "ホーム画面に追加する" }),
    );

    // 拒否されたため案内に戻る。再プロンプトはできないが、手順は引き続き見られる。
    expect(
      await screen.findByText(
        "表示はChromeのバージョンや使用しているブラウザによって少し違うことがあります。",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("ホーム画面に追加しました"),
    ).not.toBeInTheDocument();
  });

  it("マウント時に未インストールと確認できたら完了状態を解除して案内へ戻す", async () => {
    // インストールしたタブを開きっぱなしのまま削除されたケース。
    // 削除のイベントは存在しないため、マウント時の検証で古い完了状態を解消する（#478）。
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    stubGetInstalledRelatedApps(() => Promise.resolve([]));

    render(<SmartphoneGuideContent initialView="android" />);

    // 検証完了まで完了画面が出たあと、案内へ戻る。
    expect(
      await screen.findByText(
        "表示はChromeのバージョンや使用しているブラウザによって少し違うことがあります。",
      ),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("ホーム画面に追加しました"),
    ).not.toBeInTheDocument();
  });

  it("マウント時にインストール済みと確認できたら完了画面を出し続ける", async () => {
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    stubGetInstalledRelatedApps(() =>
      Promise.resolve([{ platform: "webapp", id: "/" }]),
    );

    render(<SmartphoneGuideContent initialView="android" />);

    expect(
      await screen.findByText("ホーム画面に追加しました"),
    ).toBeInTheDocument();
  });
});
