"use client";

import { Link2 } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import { ROUTES } from "@/constants/routes";
import { GuidePageHeader } from "@/components/molecules/guide/GuidePageHeader";
import { useEffect, useState } from "react";

const COPY_STEPS = [
  "URLをコピー",
  "iPhoneはSafari、AndroidはChromeを開く",
  "アドレスバーに貼り付ける",
];

// アプリ内ブラウザ（X・LINE など）向けの案内セクション（#475）。
// ホストアプリの WebView では追加操作ができないため、通常ブラウザで開き直してもらう。
export function SmartphoneGuideInAppSection() {
  const [url, setUrl] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  // 表示中の URL はクライアントでしか分からないため、マウント後に確定させる。
  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setIsCopied(true);
    } catch (error) {
      console.error("URLのコピーに失敗しました:", error);
      toast.error(
        "URLをコピーできませんでした。アドレスバーからコピーしてください。",
      );
    }
  };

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

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm break-all text-slate-700">
          <Link2
            aria-hidden="true"
            className="h-4 w-4 shrink-0 text-slate-400"
          />
          {url}
        </p>
        <button
          type="button"
          onClick={() => {
            void copyUrl();
          }}
          className="w-full rounded-full bg-(--brand-green) py-3.5 text-base font-bold text-slate-900 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          {isCopied ? "コピーしました" : "URLをコピーする"}
        </button>
        {/* コピー結果はボタンの文言変化だけでは伝わらないため、ライブリージョンで通知する。 */}
        <p aria-live="polite" className="sr-only">
          {isCopied ? "URLをコピーしました" : ""}
        </p>
        <ol className="list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-slate-800">
          {COPY_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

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
