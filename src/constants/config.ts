import type { EventListSort } from "@/types/event";

export const APP_NAME = "なちゅいべ";
// manifest.ts と layout.tsx の themeColor に使用。globals.css の --surface-strong と同じ値にし、変更時は同期する。
export const THEME_COLOR = "#ffffff";

// 検索されやすい語を含めた説明文の共通部分（#398）。APP_DESCRIPTION とイベント一覧の description で共有する。
export const EVENT_SEARCH_DESCRIPTION =
  "生き物観察会や自然観察、生態系の保全活動など、自然や生物に関わるイベント";

export const APP_DESCRIPTION = `なちゅいべは、${EVENT_SEARCH_DESCRIPTION}を「探したい人」と「開催したい人」をつなぐイベントサイトです。`;

// イベント一覧の見出し（h1）。ヘッダーのメニュー名（NAVIGATION_LABELS.EVENT_LIST）とは別の文言にする（#530）。
export const EVENT_LIST_HEADING = "イベント一覧";

// /about 専用の description（#525）。
export const ABOUT_DESCRIPTION = `${APP_NAME}の使い方と目的を紹介します。散らばった自然・生き物のイベントをひとつに集め、参加したい人と主催者をつなぎます。`;

// /about-team 専用の description（#549）。
export const ABOUT_TEAM_DESCRIPTION = `${APP_NAME}を運営する団体「NatuPortal」の紹介です。団体の概要、これからの運営方針、お問い合わせ先をまとめました。`;

// /for-organizers 専用の description（#528）。
export const ORGANIZER_DESCRIPTION = `${APP_NAME}では、自然・生き物のイベントを無料で掲載できます。載せられるイベント、投稿の流れ、準備するもの、投稿前の確認をまとめました。`;

// /faq 専用の description（#556）。
export const FAQ_DESCRIPTION = `${APP_NAME}のよくある質問です。料金や登録、申し込みと取り消し、イベントの掲載、活動レポート、個人情報、セキュリティについてお答えします。`;

// /privacy 専用の description（#550）。
export const PRIVACY_DESCRIPTION = `${APP_NAME}のWebサイトとAndroidアプリのプライバシーポリシーです。取得する情報、利用目的、外部サービスの利用、開示・削除などの請求方法を記載しています。`;

// サイトの公開 URL。metadataBase に使う。
// 検証環境でも本番の URL を出す（canonical を本番に寄せるため）。
export const SITE_URL = "https://natueve-web.natuportal.org";

// 既定の OGP 画像。
export const DEFAULT_OG_IMAGE = {
  url: "/images/og-default.png",
  width: 1200,
  height: 630,
  alt: APP_NAME,
};

export const API_BASE_URL = "/api";

// お問い合わせ用のメールアドレス。
export const CONTACT_EMAIL = "natueve-info@natuportal.org";

// 公式 SNS アカウントの URL。フッターのアイコンリンクから遷移する。
export const SOCIAL_LINKS = {
  x: "https://x.com/Natu_Eve",
  youtube: "https://www.youtube.com/channel/UC-tztLjUpGufYYRqAmHUJYw",
} as const;

// ヒーローセクションから案内する参加者・主催者向けの説明動画URL
export const GUIDE_VIDEOS = {
  participant: "https://youtu.be/5kplyxWwgtM?si=f2c1HNxrFSbnU93x",
  organizer: "https://youtu.be/UuDstPFLQdk?si=6qPvoKo5W8tcPuqD",
} as const;

// 「主催者の方へ」ページ（#528）から案内する動画URL。
// GUIDE_VIDEOS.organizer はイベント一覧のヒーローで使う別の動画のため、分けて持つ。
export const ORGANIZER_PAGE_VIDEOS = {
  overview: "https://www.youtube.com/watch?v=FAv3_o5Gfao",
  playlist: "https://youtube.com/playlist?list=PLLNQxiP4zvhM",
  eventPost: "https://youtube.com/shorts/Sosiewe0pNg",
  reportPost: "https://youtube.com/shorts/PCDPhAcqMH0",
} as const;

// イベント投稿画面のタグ入力欄の上限値。
// バックエンド(MSW)のサーバー側バリデーションと一致させる。
export const MAX_TAG_COUNT = 10;
export const MAX_TAG_LENGTH = 30;

// テキスト入力の共通上限。バックエンドの255文字制限に合わせる。
export const MAX_TEXT_LENGTH = 255;

// 1イベントに添付できるPDFの上限。
export const MAX_EVENT_PDF_COUNT = 3;

// API の ADR-0051 に合わせる。実際の送信枠は端末ではなく API がイベント単位で管理する。
export const MAX_EVENT_NOTIFICATION_SENDS = 5;
export const EVENT_NOTIFICATION_WINDOW_HOURS = 24;

// API の ADR-0051 が引き継ぐ ADR-0007 の宛先数上限。1申込を1宛先と数える。
export const MAX_EVENT_NOTIFICATION_RECIPIENTS = 100;
// API の validateNotificationContent と同じ、前後の空白を除いた文字数上限。
export const MAX_NOTIFICATION_SUBJECT_LENGTH = 255;
export const MAX_NOTIFICATION_BODY_LENGTH = 10_000;

// 1回の参加申し込みで入力できる合計人数の上限。
// モーダルの入力制限・バックエンド(MSW)・API側のバリデーションで共通に使う。
export const MAX_PARTICIPATION_PARTY_SIZE = 10;

// 「期限間近」と判定する申込期限までの残り日数（判定は applicationDeadline 基準）。
export const DAYS_BEFORE_DEADLINE = 7;

// お問い合わせの詳細入力の上限。
// バックエンド(NatuEve_API internal/service/contact.go)の contactMessageMaxLength と一致させる。
export const MAX_CONTACT_MESSAGE_LENGTH = 2000;

// ページ内で「今見ている所」とみなす画面上部の帯。
// 上端は画面上端からの距離（px。固定ヘッダーに隠れる部分を除くための値）、下端は画面の上からの割合（%）。
// 目次（PageToc）のハイライトと、投稿画面（イベント・レポート）の入力→プレビュー切替の位置合わせで
// 同じ判定にそろえる。
export const CURRENT_SECTION_BAND_TOP_PX = 96;
export const CURRENT_SECTION_BAND_BOTTOM_PERCENT = 30;

// イベント一覧（/event-list）の 1 ページの件数と、最初の並び順。サーバーでの描画とブラウザでの取得で共有する。
export const EVENT_LIST_PAGE_SIZE = 15;
export const EVENT_LIST_DEFAULT_SORT: EventListSort = "event_date";

// マイページ・プロフィールのイベント一覧取得の1ページあたりの件数。
// バックエンドのページネーション上限（NatuEve_API internal/service/event_query.go の
// maxLimit=100）に合わせ、limit 未指定時の defaultLimit=20 による取りこぼしを避ける。
export const EVENT_LIST_FETCH_PAGE_SIZE = 100;

// Tailwind の sm ブレークポイント(640px)。
// イベントカードのように sm で横並びレイアウトに切り替わる箇所の JS 判定に使う。
export const SM_MEDIA_QUERY = "(min-width: 640px)";
