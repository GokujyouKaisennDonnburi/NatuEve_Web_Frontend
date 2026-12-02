import type { ReactNode } from "react";

// ページ全面を淡い緑で塗る全幅コンテナ（#478 の追加済み・完了画面で使用）。
// (main) レイアウト main の px-4 pt-4 を打ち消して全幅に広げ、
// ヘッダーの高さ（--site-header-height）を引いた高さを最小値とすることで
// ビューポートの下端まで緑で埋める。レイアウトの padding を変更するときは
// この打ち消しも合わせて更新する。
export function GuideFullBleedContainer({ children }: { children: ReactNode }) {
  return (
    <div className="-mx-4 -mt-4 min-h-[calc(100dvh_-_var(--site-header-height)_+_1rem)] bg-(--brand-green-soft)">
      {children}
    </div>
  );
}
