import { SITE_URL } from "@/constants/config";
import { ROUTES } from "@/constants/routes";

// PWA のホーム画面追加の案内（#475）に関わる定数。

// 案内ページ（/guide/smartphone）の絶対 URL。PC 向けの QR コードが指す URL。
// 対応ブラウザで開き直してもらう案内（#487）でも、この URL を表示・コピーする。
// アプリ内ブラウザ向けのコピー URL は、開いたページをそのまま渡すため
// window.location.href を使う（SmartphoneGuideInAppSection）。
export const SMARTPHONE_GUIDE_URL = `${SITE_URL}${ROUTES.GUIDE_SMARTPHONE}`;

// QR コードの下などに人に読める形で出すため、先頭のスキームを除いた URL。
export const SMARTPHONE_GUIDE_URL_DISPLAY = SMARTPHONE_GUIDE_URL.replace(
  /^https?:\/\//,
  "",
);

// 申し込み完了後のボトムシートで「今はしない」を選んだあと、
// そのセッション中は再表示しないための sessionStorage キー。
// 「しばらくの間」でよい方針（#475）のため localStorage は使わない。
export const PWA_INSTALL_SHEET_SUPPRESS_KEY =
  "natueve:pwa-install-sheet-suppressed";

// sw.js の notificationclick が送る遷移依頼のメッセージタイプ（#501）。
// sw.js は TS 定数を import できないため、public/sw.js と対で管理する。
export const PUSH_NOTIFICATION_NAVIGATION_MESSAGE =
  "PUSH_NOTIFICATION_NAVIGATION";
