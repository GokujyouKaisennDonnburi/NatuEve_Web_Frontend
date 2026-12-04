"use client";

import { Link2 } from "lucide-react";
import { toast } from "sonner";
import { useState, type ReactNode } from "react";

type GuideUrlCopyCardProps = {
  // 人に読める形で出す URL。クリックで開くリンクではなく、
  // 対応ブラウザのアドレスバーに貼り付けてもらうもの（#487）。
  urlDisplay: string;
  // クリップボードに書き込む実値。
  url: string;
  // URL をコピーしてから対応ブラウザで開き直すまでの手順。親で GuideStepList 等を渡す。
  children: ReactNode;
};

// 対応ブラウザで開き直してもらうための、URL 表示とコピー付きの白カード（#487）。
export function GuideUrlCopyCard({
  urlDisplay,
  url,
  children,
}: Readonly<GuideUrlCopyCardProps>) {
  const [isCopied, setIsCopied] = useState(false);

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
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3 text-sm break-all text-slate-700">
        <Link2 aria-hidden="true" className="h-4 w-4 shrink-0 text-slate-400" />
        {urlDisplay}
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
      {children}
    </div>
  );
}
