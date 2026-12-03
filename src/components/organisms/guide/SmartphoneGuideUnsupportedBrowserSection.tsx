"use client";

import { GuidePageHeader } from "@/components/molecules/guide/GuidePageHeader";
import { GuideStepList } from "@/components/molecules/guide/GuideStepList";
import { GuideUrlCopyCard } from "@/components/molecules/guide/GuideUrlCopyCard";
import {
  SMARTPHONE_GUIDE_URL,
  SMARTPHONE_GUIDE_URL_DISPLAY,
} from "@/constants/pwa";

// 開き直しの案内を出す対象プラットフォーム。
type UnsupportedGuidePlatform = "android" | "ios";

type SmartphoneGuideUnsupportedBrowserSectionProps = {
  platform: UnsupportedGuidePlatform;
  onSwitchToOther: () => void;
};

// 対応ブラウザで開き直してもらうまでの手順。ブラウザ名だけが違う（#487）。
const COPY_STEPS: Record<UnsupportedGuidePlatform, readonly string[]> = {
  android: [
    "URLをコピー",
    "Chromeを開き、アドレスバーに貼り付ける",
    "表示された手順で「追加」",
  ],
  ios: [
    "URLをコピー",
    "Safariを開き、アドレスバーに貼り付ける",
    "表示された手順で「追加」",
  ],
};

// Android・iPhone/iPad で対応ブラウザ（Chrome / Safari）以外を使っているときの
// 開き直し案内セクション（#487）。#475 のガイドの派生として表示する。
export function SmartphoneGuideUnsupportedBrowserSection({
  platform,
  onSwitchToOther,
}: Readonly<SmartphoneGuideUnsupportedBrowserSectionProps>) {
  const isAndroid = platform === "android";

  return (
    <div className="space-y-8">
      <GuidePageHeader
        badge={isAndroid ? "Android" : "iPhone・iPad"}
        title={isAndroid ? "Chromeで開いてください" : "Safariで開いてください"}
        lead={
          isAndroid
            ? "このブラウザでは、うまく追加できないことがあります。"
            : "このブラウザでは、ホーム画面に追加できないことがあります。"
        }
      />

      <GuideUrlCopyCard
        urlDisplay={SMARTPHONE_GUIDE_URL_DISPLAY}
        url={SMARTPHONE_GUIDE_URL}
      >
        <GuideStepList
          steps={COPY_STEPS[platform].map((title, index) => ({
            key: `${platform}-copy-step-${index + 1}`,
            title,
          }))}
        />
      </GuideUrlCopyCard>

      {isAndroid ? (
        // カンプの「このまま追加したいとき」。Samsung Internet などは
        // 追加操作自体はできる場合があるため、その手がかりを出す（#487）。
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            このまま追加したいとき
          </h2>
          <ul className="space-y-3">
            <li>
              <p className="font-bold text-slate-900">Samsung Internet</p>
              <p className="text-sm text-slate-600">
                アドレスバーにインストールのアイコンがあれば、タップします。
              </p>
            </li>
            <li>
              <p className="font-bold text-slate-900">Firefox など</p>
              <p className="text-sm text-slate-600">
                メニューに「ホーム画面に追加」などがあれば、そこから追加できます。
              </p>
            </li>
          </ul>
        </div>
      ) : (
        // カンプの「Safariでも見つからないとき」。iOS セクションと同じ水色のカード。
        <div className="space-y-1 rounded-2xl border border-(--info-line) bg-(--info-soft) p-5">
          <p className="text-sm font-bold text-slate-900">
            Safariでも見つからないとき
          </p>
          <p className="text-sm leading-relaxed text-slate-700">
            プライベートブラウズ中は表示されないことがあります。通常のタブで開き直してください。
          </p>
        </div>
      )}

      <div className="text-center">
        <button
          type="button"
          onClick={onSwitchToOther}
          className="text-sm font-bold text-emerald-700 underline underline-offset-2 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          {isAndroid ? "iPhone の方はこちら" : "Android の方はこちら"}
        </button>
      </div>
    </div>
  );
}
