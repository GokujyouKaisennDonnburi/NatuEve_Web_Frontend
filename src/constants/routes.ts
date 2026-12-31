// このファイルは、アプリケーション内で使用されるルート（URLパス）を定義するための定数をまとめたものです。
// ルートを一元管理することで、URLの変更があった場合でも、コード全体での修正箇所を最小限に抑えることができます。
export const ROUTES = {
  HOME: "/event-list",
  EVENT_LIST: "/event-list",
  SIGNIN: "/signin",
  USERS: "/users",
  DOCS: "/docs",
  EVENT_POST: "/event-post",
  REPORT_POST: "/report-post",
  AUTH_CALLBACK: "/auth/callback",
  MYPAGE: "/mypage",
  ABOUT: "/about",
  ABOUT_TEAM: "/about-team",
  GUIDELINE: "/guideline",
  CONTACT: "/contact",
  ORGANIZER: "/for-organizers",
  GUIDE_SMARTPHONE: "/guide/smartphone",
  FAQ: "/faq",
  // Google Play とアプリに登録する URL のため、公開後は変えない（#550）。
  PRIVACY: "/privacy",

  COMING_SOON: "/coming-soon", // ダミーページ（開発中）
} as const;

// 投稿ガイドラインの「投稿前チェックリスト」へのページ内リンクに使う id
export const GUIDELINE_CHECKLIST_SECTION_ID = "checklist";

// よくある質問の「活動レポート」へのリンクに使う id
export const FAQ_REPORT_SECTION_ID = "report";

// 公開ルートと保護されたルートを定義
export const PUBLIC_ROUTES = [
  ROUTES.HOME,
  ROUTES.EVENT_LIST,
  ROUTES.SIGNIN,
  ROUTES.AUTH_CALLBACK,
  ROUTES.USERS,
  ROUTES.DOCS,
  ROUTES.ABOUT,
  ROUTES.ABOUT_TEAM,
  ROUTES.GUIDELINE,
  ROUTES.CONTACT,
  ROUTES.ORGANIZER,
  ROUTES.GUIDE_SMARTPHONE,
  ROUTES.FAQ,
  ROUTES.PRIVACY,
  ROUTES.COMING_SOON,
] as const;

// 保護されたルートを定義
export const PROTECTED_ROUTES = [
  ROUTES.EVENT_POST,
  ROUTES.REPORT_POST,
  ROUTES.MYPAGE,
] as const;
