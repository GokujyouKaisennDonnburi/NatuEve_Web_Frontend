// beforeinstallprompt は Chrome がページ読み込みにつき 1 回しか発火せず、
// クライアント遷移では再発火しないため、フックのマウント後に登録した
// リスナーでは取りこぼす（#475 レビュー）。
// そこでモジュール読み込み時にアプリ全体で 1 回だけリスナーを登録し、
// 捕捉したイベントをここに保持して useSyncExternalStore 経由で公開する。

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

let deferredPrompt: BeforeInstallPromptEvent | null = null;
// インストールが完了したかどうか。appinstalled の捕捉と prompt() 承諾の
// 両方をここに記録し、ページをまたいでも同じセッション中は状態を保持する。
// 完了画面（#478）はこのフラグで表示を切り替える。
let isInstalled = false;
const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    // ブラウザ既定のミニインフォバーを出さず、自前の案内に統一するため preventDefault する。
    event.preventDefault();
    deferredPrompt = event as BeforeInstallPromptEvent;
    emitChange();
  });

  // インストール済み環境では再プロンプトできないため、保持していたイベントを捨てる。
  // 同時に完了状態を記録し、メニューからの手動追加（#478）も完了画面に反映させる。
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    isInstalled = true;
    emitChange();
  });
}

// useSyncExternalStore 用の購読。スナップショットはイベントが変わった時だけ
// 参照が変わるため、購読者には変化時のみ通知される。
export function subscribePwaInstall(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

export function getPwaInstallPrompt(): BeforeInstallPromptEvent | null {
  return deferredPrompt;
}

// prompt() 実行後は同じイベントを再利用できないため、成功/失敗に関わらず破棄する。
export function clearPwaInstallPrompt(): void {
  if (deferredPrompt === null) {
    return;
  }
  deferredPrompt = null;
  emitChange();
}

export function getPwaInstalled(): boolean {
  return isInstalled;
}

// prompt() の結果が accepted のときに完了状態へ移す（#478）。
// appinstalled はインストール完了のタイミングで発火するが、
// 完了画面は承諾した時点で出したいため、プロンプト経由ではここで記録する。
export function markPwaInstalled(): void {
  if (isInstalled) {
    return;
  }
  isInstalled = true;
  emitChange();
}

// テスト間でモジュールレベルの状態を持ち越さないためのリセット。
// ストアはモジュール読み込み時にリスナーを登録する仕様上、本番コードでは使わない。
export function resetPwaInstallStateForTest(): void {
  deferredPrompt = null;
  isInstalled = false;
}

// getInstalledRelatedApps() の戻り値。lib.dom に型が無いため、
// 使うメンバーだけを最小限に定義する。
type InstalledRelatedApp = {
  platform: string;
};

// インストール完了状態が実際のインストール状況と一致しているか検証する（#478）。
// PWA の削除（アンインストール）はイベントが発火しないため、インストールした
// タブを開きっぱなしのまま削除されると完了状態が残ってしまう。そこで
// getInstalledRelatedApps()（Chrome 80+）で実際にインストール済みか確かめ、
// 見つからなければ完了状態を解除して案内に戻せるようにする。
// 未対応環境・取得失敗時は判定できず、誤って案内を消さないよう現状維持する。
export async function verifyPwaInstalled(): Promise<boolean> {
  if (!isInstalled) {
    return false;
  }

  const getInstalledRelatedApps = (
    navigator as Navigator & {
      getInstalledRelatedApps?: () => Promise<InstalledRelatedApp[]>;
    }
  ).getInstalledRelatedApps;

  if (!getInstalledRelatedApps) {
    return true;
  }

  try {
    const relatedApps = await getInstalledRelatedApps.call(navigator);
    if (relatedApps.length === 0) {
      isInstalled = false;
      emitChange();
      return false;
    }
    return true;
  } catch (error) {
    console.error("インストール状態の確認に失敗しました:", error);
    return true;
  }
}
