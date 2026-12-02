"use client";

import { Ellipsis, Info, Share, SquarePlus } from "lucide-react";
import type { ReactNode } from "react";

import { ScreenExamplePlaceholder } from "@/components/atoms/guide/ScreenExamplePlaceholder";
import guideStep1Image from "@/assets/images/guideimage1.png";
import guideStep2Image from "@/assets/images/guideimage2.png";
import guideStep3Image from "@/assets/images/guideimage3.png";
import guideStep4Image from "@/assets/images/guideimage4.png";
import { Switch } from "@/components/ui/switch";
import {
  GuideFaqAccordion,
  type GuideFaqItem,
} from "@/components/molecules/guide/GuideFaqAccordion";
import { GuidePageHeader } from "@/components/molecules/guide/GuidePageHeader";
import { GuideStepList } from "@/components/molecules/guide/GuideStepList";

// 各手順でタップする対象を示す小さなチップ。
// 画面例と並べて、探すべきボタンの形を伝える（#475）。
function GuideKeyChip({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden="true"
      className="mt-2 inline-flex h-10 w-12 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700"
    >
      {children}
    </span>
  );
}

const STEPS = [
  {
    key: "ellipsis",
    title: (
      <>
        アドレスバー横の「…」をタップ
        <br />
        <GuideKeyChip>
          <Ellipsis className="h-5 w-5" />
        </GuideKeyChip>
      </>
    ),
    example: (
      <ScreenExamplePlaceholder
        src={guideStep1Image}
        alt="アドレスバー横のメニュー（…）ボタンのある画面"
      />
    ),
  },
  {
    key: "share",
    title: (
      <>
        「共有」をタップ
        <br />
        <GuideKeyChip>
          <Share className="h-5 w-5" />
        </GuideKeyChip>
      </>
    ),
    example: (
      <ScreenExamplePlaceholder
        src={guideStep2Image}
        alt="アドレスバーのメニューから「共有」を選んだ画面"
      />
    ),
  },
  {
    key: "add-to-home",
    title: (
      <>
        下にスクロールして
        <br />
        「ホーム画面に追加」をタップ
        <br />
        <GuideKeyChip>
          <SquarePlus className="h-5 w-5" />
        </GuideKeyChip>
      </>
    ),
    example: (
      <ScreenExamplePlaceholder
        src={guideStep3Image}
        alt="共有メニューの「ホーム画面に追加」を選んだ画面"
      />
    ),
  },
  {
    key: "web-app",
    title: (
      <>
        「Webアプリとして開く」はオンのまま「追加」をタップ
        <br />
        <span className="mt-2 inline-flex items-center gap-2">
          <Switch aria-hidden="true" checked disabled />
          <span className="text-xs text-slate-500">オンのまま</span>
        </span>
      </>
    ),
    example: (
      <ScreenExamplePlaceholder
        src={guideStep4Image}
        alt="「Webアプリとして開く」がオンのままのホーム画面に追加の確認画面"
      />
    ),
  },
];

const FAQ_ITEMS: GuideFaqItem[] = [
  {
    key: "menu-not-found",
    question: "「ホーム画面に追加」が見つからない",
    answer:
      "Safariで開いているか確認してください。Chromeなど別のブラウザで開いているときは、Safariで開き直すとメニューから選べます。",
  },
  {
    key: "signin-again",
    question: "ログインし直す必要はありますか？",
    answer:
      "はい。ホーム画面のアイコンから開くと、Safariとは別のセッションになるため、最初にもう一度サインインが必要です。",
  },
  {
    key: "remove",
    question: "削除したいときは？",
    answer:
      "ホーム画面のアイコンを長押しして「アプリを削除」を選ぶと削除できます。",
  },
];

// iPhone / iPad（Safari）向けの案内セクション（#475）。
// iOS にはインストールプロンプト API がないため、共有メニューからの手順を示す。
export function SmartphoneGuideIosSection({
  onSwitchToAndroid,
}: {
  onSwitchToAndroid: () => void;
}) {
  return (
    <div className="space-y-8">
      <GuidePageHeader
        badge="iPhone・iPad"
        title={
          <>
            なちゅいべを
            <br />
            ホーム画面に追加
          </>
        }
        lead="Safariの共有メニューから追加します。料金はかかりません。"
      />

      <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-base font-bold text-slate-900">追加の手順</h2>
          <p className="text-xs text-slate-500">Safari（iOS 26以降）</p>
        </div>
        <GuideStepList steps={STEPS} />
      </div>

      <div className="space-y-1 rounded-2xl border border-(--info-line) bg-(--info-soft) p-5">
        <p className="text-sm font-bold text-slate-900">
          共有ボタンが画面に見えているとき
        </p>
        <p className="text-sm leading-relaxed text-slate-700">
          そのままタップして、手順3へ進んでください。Chromeで開いているときや、iOS
          18以前、Safariのレイアウトが「下」「上」のときです。
        </p>
      </div>

      <div className="space-y-1 rounded-2xl border border-(--brand-green-line) bg-(--brand-green-soft) p-5">
        <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Info
            aria-hidden="true"
            className="h-4 w-4 text-(--brand-green-text)"
          />
          最初にもう一度ログインしてください
        </p>
        <p className="text-sm leading-relaxed text-slate-700">
          ホーム画面のアイコンから開くと、Safariとは別にログインが必要です。
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">よくある質問</h2>
        <GuideFaqAccordion items={FAQ_ITEMS} />
      </section>

      <div className="text-center">
        <button
          type="button"
          onClick={onSwitchToAndroid}
          className="text-sm font-bold text-emerald-700 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          Androidの方はこちら
        </button>
      </div>
    </div>
  );
}
