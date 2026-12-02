"use client";

// beforeinstallprompt の捕捉はページのライフサイクルと独立している。
// この import で utils/pwaInstallStore.ts が読み込まれ、アプリ全体で
// 1 回だけグローバルリスナーが登録される（#475 レビュー）。
import "@/utils/pwaInstallStore";

// 表示は何もしない。捕捉したイベントは usePwaInstall が購読する。
export function PwaInstallEventKeeper() {
  return null;
}
