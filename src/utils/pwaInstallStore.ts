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
  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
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
