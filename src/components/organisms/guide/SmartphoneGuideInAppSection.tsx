"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { ROUTES } from "@/constants/routes";
import { GuidePageHeader } from "@/components/molecules/guide/GuidePageHeader";
import { GuideUrlCopyCard } from "@/components/molecules/guide/GuideUrlCopyCard";

const COPY_STEPS = [
  "URLをコピー",
  "iPhoneはSafari、AndroidはChromeを開く",
  "アドレスバーに貼り付ける",
];

// アプリ内ブラウザ（X・LINE など）向けの案内セクション（#475）。
// ホストアプリの WebView では追加操作ができないため、通常ブラウザで開き直してもらう。
export function SmartphoneGuideInAppSection() {
  const [url, setUrl] = useState("");

  // 表示中の URL はクライアントでしか分からないため、マウント後に確定させる。
  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  return (
    <div className="space-y-8">
      <GuidePageHeader
        badge="アプリ内ブラウザ"
        badgeTone="orange"
        title={
          <>
            SafariかChromeで
            <br />
            開いてください
          </>
        }
        lead="XやLINEの中で開いたページは、ホーム画面に追加できないことが多いです。"
      />

      <GuideUrlCopyCard urlDisplay={url} url={url}>
        <ol className="list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-slate-800">
          {COPY_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </GuideUrlCopyCard>

      <p className="text-sm leading-relaxed text-slate-600">
        右上のメニューに「ブラウザで開く」があれば、そこから開けます。
      </p>

      <div className="text-center">
        <Link
          href={ROUTES.EVENT_LIST}
          className="text-sm font-bold text-emerald-700 transition hover:opacity-80"
        >
          このままイベントを探す
        </Link>
      </div>
    </div>
  );
}
