import { SOCIAL_LINKS } from "@/constants/config";
import { ROUTES } from "@/constants/routes";

export const EVENT_LIST_HERO_AUTOPLAY_INTERVAL = 7000;

export const EVENT_LIST_HERO_SLIDES = [
  {
    id: "participant",
    eyebrow: "参加したい方へ",
    eyebrowColor: "#4A661F",
    title: "近くの自然観察会を、探してみよう。",
    description:
      "地域・タグ・開催日から、気になるイベントを見つけて申し込めます。",
    backgroundColor: "#F6FAEE",
    borderColor: "rgba(133,169,40,0.35)",
    primaryLabel: "イベント一覧を見る ↓",
    primaryHref: "#event-list",
    secondaryLinks: [
      {
        label: "参加者向けの説明を見る →",
        href: ROUTES.COMING_SOON,
      },
      {
        label: "YouTubeで参加の流れを見る →",
        href: SOCIAL_LINKS.youtube参加者,
        external: true,
      },
    ],
  },
  {
    id: "organizer",
    eyebrow: "主催者の方へ",
    eyebrowColor: "#85570F",
    title: "自然観察会を、届けたい人へ。",
    description:
      "地域やタグからイベントを探している人に、あなたの観察会や保全活動が見つかりやすくなります。",
    backgroundColor: "#FDF7EC",
    borderColor: "rgba(240,180,71,0.45)",
    primaryLabel: "イベントを投稿する →",
    primaryHref: ROUTES.EVENT_POST,
    secondaryLinks: [
      {
        label: "主催者向けの説明を見る →",
        href: ROUTES.GUIDELINE,
      },
      {
        label: "YouTubeで使い方を見る →",
        href: SOCIAL_LINKS.youtube主催者,
        external: true,
      },
    ],
  },
] as const;
