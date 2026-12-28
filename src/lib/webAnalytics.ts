// Cloudflare Web Analytics（アクセス解析。#553）を使うかどうかの判定。
// proxy（src/proxy.ts）が文書のリクエストごとに 1 回だけ判定し、結果を CSP の connect-src と
// 計測タグ（src/components/layouts/WebAnalytics.tsx）の両方に使う。判定を 1 か所にして、タグと CSP がずれないようにする。

// 計測スクリプト。バージョンが固定されないため、SRI（integrity）は付けない
// （https://developers.cloudflare.com/web-analytics/faq/）。
export const WEB_ANALYTICS_SCRIPT_URL =
  "https://static.cloudflareinsights.com/beacon.min.js";

// 計測結果の送信先のオリジン。
export const WEB_ANALYTICS_CONNECT_ORIGIN = "https://cloudflareinsights.com";

// proxy から root layout へ、計測タグに付ける nonce を渡すリクエストヘッダー。計測しない文書では空文字にする。
// クライアントが同じ名前のヘッダーを送ってきても使わないよう、proxy は計測しないときも必ず上書きする。
export const WEB_ANALYTICS_NONCE_HEADER = "x-web-analytics-nonce";

// 参加確定ページ（/events/[id]/join/confirm）。URL に確認トークンが入るため、外部のスクリプト自体を動かさない。
const EXCLUDED_PATH_PATTERN = /^\/events\/[^/]+\/join\/confirm\/?$/;

// 本番のビルドにだけ設定する（.github/workflows/ci.yml の deploy-production）。
// NEXT_PUBLIC_* はビルド時に埋め込まれるため、proxy の実行時にもこの値になる。
export const getWebAnalyticsToken = (): string =>
  process.env.NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN?.trim() ?? "";

export function isWebAnalyticsEnabled({
  pathname,
  isDev,
}: {
  pathname: string;
  isDev: boolean;
}): boolean {
  return (
    !isDev &&
    process.env.NEXT_PUBLIC_USE_MSW !== "true" &&
    getWebAnalyticsToken() !== "" &&
    !EXCLUDED_PATH_PATTERN.test(pathname)
  );
}
