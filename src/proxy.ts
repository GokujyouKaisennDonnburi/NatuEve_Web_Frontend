// ドキュメント応答に CSP ヘッダーを付ける proxy（Next.js 16 で middleware から改名）。
// nonce を毎リクエスト生成し、CSP を request ヘッダーに乗せると Next.js が
// レンダリングする script / style に同じ nonce を付けてくれる
// （docs: 01-app/02-guides/content-security-policy.md の「Adding a nonce with Proxy」）。

import { buildCspHeader, buildTrustedTypesCspHeader } from "@/lib/csp";
import {
  WEB_ANALYTICS_NONCE_HEADER,
  isWebAnalyticsEnabled,
} from "@/lib/webAnalytics";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Report-Only かどうか。request / response のヘッダー名と buildCspHeader に渡し、
// Report-Only では無視される upgrade-insecure-requests を外すのに使う。
// 本番・検証環境とも "false"（enforce。#412）で、障害のときに Report-Only へ戻せるよう残している。
// Next.js の nonce 抽出は Report-Only のヘッダーも対象である（node_modules/next/
// dist/server/app-render/get-script-nonce-from-header.js の getScriptNonceFromHeaders が
// content-security-policy を、なければ content-security-policy-report-only を読む）ため、
// Report-Only 時でも script に nonce が付く。ただし content-security-policy を先に読むため、
// nonce のない CSP を別に付けると nonce が付かない（Workers では OpenNext が応答ヘッダーを
// リクエストにも写すため）。CSP を付けるのはこの proxy だけにしている（next.config.ts）。
const isReportOnly = () => process.env.CSP_REPORT_ONLY === "true";

const getCspHeaderKey = (reportOnly: boolean) =>
  reportOnly
    ? "Content-Security-Policy-Report-Only"
    : "Content-Security-Policy";

export function proxy(request: NextRequest) {
  const isDev = process.env.NODE_ENV === "development";
  // uuid（16 進数とハイフン）を base64 に変換し、CSP の nonce 構文に合う文字列にする。
  const nonce = btoa(crypto.randomUUID());
  const reportOnly = isReportOnly();
  const isAnalyticsEnabled = isWebAnalyticsEnabled({
    pathname: request.nextUrl.pathname,
    isDev,
  });
  const cspHeader = buildCspHeader({
    nonce,
    isDev,
    isReportOnly: reportOnly,
    isWebAnalyticsEnabled: isAnalyticsEnabled,
  });
  const headerKey = getCspHeaderKey(reportOnly);
  // Trusted Types（#415）は nonce の CSP と別のヘッダーで、常に Report-Only にして観察する。
  // enforce の CSP に含めないのは、Turbopack のランタイムが Trusted Types に対応しておらず
  // （vercel/next.js#101261）、強制するとページ間の移動・先読みが止まるため。
  // dev では buildTrustedTypesCspHeader が null を返し、ヘッダーを付けない。
  const trustedTypesCsp = buildTrustedTypesCspHeader({ isDev });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(headerKey, cspHeader);
  // 計測タグ（#553）を出すかどうかと、その nonce を root layout に伝える。
  requestHeaders.set(
    WEB_ANALYTICS_NONCE_HEADER,
    isAnalyticsEnabled ? nonce : "",
  );

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
  response.headers.set(headerKey, cspHeader);
  // set ではなく append にする。CSP_REPORT_ONLY=true のときは nonce の CSP も同じ
  // ヘッダー名になるため、上書きすると観察中の CSP を消してしまう。最終の応答では
  // 同じ名前のヘッダーはカンマ区切りで 1 行に連結されて届き（ローカルの preview で実測）、
  // ブラウザはカンマ区切りの CSP を別々のポリシーとして両方とも Report-Only で評価する。
  if (trustedTypesCsp !== null) {
    response.headers.append(
      "Content-Security-Policy-Report-Only",
      trustedTypesCsp,
    );
  }

  return response;
}

export const config = {
  matcher: [
    {
      // ドキュメント以外（画像最適化・メタデータルート・MSW の Service Worker スクリプト・
      // PWA 用の Service Worker スクリプト）には CSP が不要なため除外する。存在しないパスを文書として開くと 404 の HTML になり CSP が
      // 要るため、前方一致ではなく完全一致だけを除外する（#461）。
      // _next/static・api・favicon.ico も同じ理由で除外しない（api と favicon.ico は実体がない。
      // api は開発時だけ next.config.ts の rewrites で API サーバーへ転送する）。
      // 実在する静的アセットは Workers の assets レイヤが Worker をバイパスするため、
      // 本番ではそもそも proxy を通らない（next dev・next start では通り、CSP も付く）。
      source:
        "/((?!_next/image$|robots\\.txt$|sitemap\\.xml$|manifest\\.webmanifest$|mockServiceWorker\\.js$|sw\\.js$).*)",
      // next/link の prefetch 応答はドキュメントではないため除外する（docs の推奨）。
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
