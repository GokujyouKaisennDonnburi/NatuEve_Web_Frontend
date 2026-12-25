import { GUIDE_VIDEOS } from "@/constants/config";
import { ROUTES } from "@/constants/routes";

export const EVENT_LIST_HERO_AUTOPLAY_INTERVAL = 7000;

// 参加者向けスライドからイベント一覧へ移動する際のアンカー ID。
export const EVENT_LIST_CONTROLS_ID = "event-list";

// 参加者・主催者向けの案内スライド。
// 背景画像を差し替える際は文字色との明度差を確認すること。
// 縁取り(.hero-text-outline)は補助であり、淡い画像との組み合わせを前提とする。
export const EVENT_LIST_HERO_SLIDES = [
  {
    id: "participant",
    eyebrow: "参加したい方へ",
    // 背景画像。PC 用(横長)は幅 560px 以上、モバイル用(縦長)はそれ未満で表示される(globals.css の hero-wide バリアント)。
    backgroundImageDesktop: "/images/hero_participant_desktop.webp",
    // PC 用画像の縦の位置。中央(50%)だと右下の子どもが切れて網だけが残る。
    backgroundPositionYDesktop: "66%",
    backgroundImageMobile: "/images/hero_participant_mobile.webp",
    eyebrowColor: "#4A661F",
    title: "行ってみたいを、見つけよう",
    description:
      "地域・タグ・開催日から、気になるイベントを見つけて申し込めます。",
    backgroundColor: "#F6FAEE",
    primaryLabel: "イベント一覧を見る ↓",
    primaryHref: `#${EVENT_LIST_CONTROLS_ID}`,
    secondaryLinks: [
      {
        label: "説明を読む",
        ariaLabel: "説明を読む（参加者向け）",
        href: ROUTES.ABOUT,
        external: false,
      },
      {
        label: "動画で流れを見る",
        ariaLabel: "動画で流れを見る（YouTube）",
        href: GUIDE_VIDEOS.participant,
        external: true,
      },
    ],
  },
  {
    id: "organizer",
    eyebrow: "主催者の方へ",
    // 背景画像。PC 用(横長)は幅 560px 以上、モバイル用(縦長)はそれ未満で表示される(globals.css の hero-wide バリアント)。
    backgroundImageDesktop: "/images/hero_organizer_desktop.webp",
    backgroundPositionYDesktop: "48%",
    backgroundImageMobile: "/images/hero_organizer_mobile.webp",
    eyebrowColor: "#85570F",
    title: "あなたの活動で、人と自然をつなぐ",
    description:
      "地域やタグからイベントを探している人に、あなたの観察会や保全活動が見つかりやすくなります。",
    backgroundColor: "#FDF7EC",
    primaryLabel: "イベントを投稿する →",
    primaryHref: ROUTES.EVENT_POST,
    secondaryLinks: [
      {
        label: "説明を読む",
        ariaLabel: "説明を読む（主催者向け）",
        href: ROUTES.GUIDELINE,
        external: false,
      },
      {
        label: "動画で使い方を見る",
        ariaLabel: "動画で使い方を見る（YouTube）",
        href: GUIDE_VIDEOS.organizer,
        external: true,
      },
    ],
  },
] as const;
