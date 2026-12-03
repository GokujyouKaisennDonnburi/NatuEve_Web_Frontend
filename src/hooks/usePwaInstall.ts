"use client";

import { PWA_INSTALL_SHEET_SUPPRESS_KEY } from "@/constants/pwa";
import { isStandaloneDisplay } from "@/utils/platform";
import {
  clearPwaInstallPrompt,
  getPwaInstallPrompt,
  getPwaInstalled,
  markPwaInstalled,
  subscribePwaInstall,
} from "@/utils/pwaInstallStore";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

export type { BeforeInstallPromptEvent } from "@/utils/pwaInstallStore";

export type PwaInstallPromptResult = "accepted" | "dismissed" | "unavailable";

// ストアに保持したインストールプロンプトとスタンドアロン表示の状態を公開するフック（#475）。
// イベントの捕捉は utils/pwaInstallStore.ts がアプリ全体で 1 回だけ行うため、
// このフックがマウントする前のイベントも取りこぼさず、ここでは購読だけする。
export function usePwaInstall() {
  // サーバー描画時はイベントを捕捉していないため null で固定する。
  const installEvent = useSyncExternalStore(
    subscribePwaInstall,
    getPwaInstallPrompt,
    () => null,
  );

  // インストール完了状態。appinstalled の捕捉はストア側で行うため、
  // マウント前の完了（メニューからの手動追加など）も取りこぼさない（#478）。
  const isInstalled = useSyncExternalStore(
    subscribePwaInstall,
    getPwaInstalled,
    () => false,
  );

  const [isStandalone, setIsStandalone] = useState(false);

  // ホーム画面から開いた状態では追加案内を出さないため、表示モードを追跡する。
  useEffect(() => {
    setIsStandalone(isStandaloneDisplay());
    const standaloneQuery = window.matchMedia("(display-mode: standalone)");
    const handleStandaloneChange = () => setIsStandalone(isStandaloneDisplay());
    standaloneQuery.addEventListener("change", handleStandaloneChange);

    return () => {
      standaloneQuery.removeEventListener("change", handleStandaloneChange);
    };
  }, []);

  const promptInstall =
    useCallback(async (): Promise<PwaInstallPromptResult> => {
      const installEvent = getPwaInstallPrompt();
      if (!installEvent) {
        return "unavailable";
      }

      try {
        await installEvent.prompt();
        const { outcome } = await installEvent.userChoice;
        if (outcome === "accepted") {
          // 承諾した時点で完了画面を出せるよう、先に完了状態へ移す（#478）。
          markPwaInstalled();
        }
        return outcome;
      } finally {
        // prompt() 実行後は同じイベントを再利用できないため、
        // prompt() が失敗した場合も含めて必ず破棄する。
        clearPwaInstallPrompt();
      }
    }, []);

  return {
    canInstall: installEvent !== null,
    promptInstall,
    isStandalone,
    isInstalled,
  };
}

// 申し込み完了後のボトムシートで「今はしない」を選んだ場合の表示抑制（#475）。
// sessionStorage（= タブを閉じるまで有効）に記録し、そのセッション中は出さない。
export function usePwaInstallSheetSuppression() {
  const [isSuppressed, setIsSuppressed] = useState(false);

  useEffect(() => {
    // SSR やハイドレーション中に sessionStorage を参照しないよう、マウント後に確認する。
    setIsSuppressed(readSuppressedFromSessionStorage());
  }, []);

  const suppressForSession = useCallback(() => {
    writeSuppressedToSessionStorage();
    setIsSuppressed(true);
  }, []);

  return { isSuppressed, suppressForSession };
}

// sessionStorage へのアクセス自体が SecurityError を投げる環境（Safari で
// すべての Cookie をブロックした場合など）があるため、抑制は補助機能として
// 失敗しても「抑制なし」で続行する。
function readSuppressedFromSessionStorage(): boolean {
  try {
    return (
      window.sessionStorage.getItem(PWA_INSTALL_SHEET_SUPPRESS_KEY) !== null
    );
  } catch (error) {
    console.error("セッションストレージの読み取りに失敗しました:", error);
    return false;
  }
}

function writeSuppressedToSessionStorage(): void {
  try {
    window.sessionStorage.setItem(PWA_INSTALL_SHEET_SUPPRESS_KEY, "1");
  } catch (error) {
    console.error("セッションストレージへの記録に失敗しました:", error);
  }
}
