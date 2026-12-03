import type { ReactNode } from "react";

// ページ全面を淡い緑で塗る全幅コンテナ（#478 の追加済み・完了画面で使用）。
// (main) レイアウト main の px-4 pt-4 を打ち消して全幅に広げる。-mt-4 で
// ヘッダー直下まで緑が届くため、最小の高さはヘッダー分を引いた残りで
// ビューポートの下端まで塗れる。レイアウトの padding を変更するときは
// この打ち消しも合わせて更新する。
export function GuideFullBleedContainer({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-4 -mt-4 min-h-[calc(100dvh_-_var(--site-header-height))] bg-(--brand-green-soft)">
      {children}
    </div>
  );
}
