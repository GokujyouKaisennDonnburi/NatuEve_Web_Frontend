"use client";

import { PWA_INSTALL_SHEET_SUPPRESS_KEY } from "@/constants/pwa";
import { isStandaloneDisplay } from "@/utils/platform";
import { useCallback, useEffect, useState } from "react";

// beforeinstallprompt イベントで渡されるインストールプロンプト。
// 標準の Event 型に Chrome 独自のメンバーが生えているため、独自に型定義する。
// any は使わないため、標準の lib.dom に無い型はこの形で補う。
export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export type PwaInstallPromptResult = "accepted" | "dismissed" | "unavailable";

// beforeinstallprompt の捕捉とインストール実行を担うフック（#475）。
// ネイティブのインストールプロンプトは beforeinstallprompt でしか捉えられず、
// 一度 prompt() を呼ぶと使い捨てになるため、UI 側で状態を持たずにここへ隠蔽する。
export function usePwaInstall() {
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // ブラウザ既定のミニインフォバーを出さず、自前の案内に統一するため preventDefault する。
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallEvent(event as BeforeInstallPromptEvent);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // インストール済み環境では再プロンプトできないため、保持していたイベントを捨てる。
    const handleAppInstalled = () => setInstallEvent(null);
    window.addEventListener("appinstalled", handleAppInstalled);

    // ホーム画面から開いた状態では追加案内を出さないため、表示モードを追跡する。
    setIsStandalone(isStandaloneDisplay());
    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const handleStandaloneChange = () => setIsStandalone(isStandaloneDisplay());
    standaloneQuery.addEventListener("change", handleStandaloneChange);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
      standaloneQuery.removeEventListener("change", handleStandaloneChange);
    };
  }, []);

  const promptInstall =
    useCallback(async (): Promise<PwaInstallPromptResult> => {
      if (!installEvent) {
        return "unavailable";
      }

      await installEvent.prompt();
      const { outcome } = await installEvent.userChoice;

      // prompt() 実行後は同じイベントを再利用できないため、必ず破棄する。
      setInstallEvent(null);

      return outcome;
    }, [installEvent]);

  return { canInstall: installEvent !== null, promptInstall, isStandalone };
}

// 申し込み完了後のボトムシートで「今はしない」を選んだ場合の表示抑制（#475）。
// sessionStorage（= タブを閉じるまで有効）に記録し、そのセッション中は出さない。
export function usePwaInstallSheetSuppression() {
  const [isSuppressed, setIsSuppressed] = useState(false);

  useEffect(() => {
    // SSR やハイドレーション中に sessionStorage を参照しないよう、マウント後に確認する。
    setIsSuppressed(
      window.sessionStorage.getItem(PWA_INSTALL_SHEET_SUPPRESS_KEY) !== null,
    );
  }, []);

  const suppressForSession = useCallback(() => {
    window.sessionStorage.setItem(PWA_INSTALL_SHEET_SUPPRESS_KEY, "1");
    setIsSuppressed(true);
  }, []);

  return { isSuppressed, suppressForSession };
}
