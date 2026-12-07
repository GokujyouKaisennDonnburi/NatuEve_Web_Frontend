// ページ最下部までスクロールしているか。端数で届かないことがあるため 2px の余裕を持たせる。
// 目次（PageToc）の現在地と表示切替時の位置合わせ（scrollSync）で、同じ判定を使う。
export const isScrolledToBottom = (): boolean =>
  window.innerHeight + window.scrollY >=
  document.documentElement.scrollHeight - 2;

// 上に固定されているサイトヘッダーの高さ(px)。globals.css の --site-header-height を読む。
// 幅で値が変わる(スマホ 108px / 幅 640px 以上 56px)ため、使うたびに読み直す。
// 変数が読めない環境(テストなど)では 0 とみなす。
export const getSiteHeaderHeight = (): number => {
  const value = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue(
      "--site-header-height",
    ),
  );
  return Number.isNaN(value) ? 0 : value;
};
