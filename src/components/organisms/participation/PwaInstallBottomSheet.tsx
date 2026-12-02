"use client";

import { Smartphone } from "lucide-react";
import { useRouter } from "next/navigation";

import { ROUTES } from "@/constants/routes";
import { useGuideView } from "@/hooks/useGuideView";
import {
  usePwaInstall,
  usePwaInstallSheetSuppression,
} from "@/hooks/usePwaInstall";
import { useEffect, useRef, useState } from "react";

// 申し込み完了後に「ホーム画面に追加しませんか？」と促すボトムシート（#475）。
// 表示/非表示はマウントの有無で親が制御し、シート自身は表示対象かどうかだけを判断する。
// 表示対象は iPhone / Android の通常ブラウザに絞り、インストール済み
// （スタンドアロン表示）や「今はしない」を選んだセッションでは出さない。
export function PwaInstallBottomSheet() {
  const router = useRouter();
  const view = useGuideView();
  const { canInstall, promptInstall, isStandalone } = usePwaInstall();
  const { isSuppressed, suppressForSession } = usePwaInstallSheetSuppression();
  // 「ホーム画面に追加する」でインストールした後は同じ完了画面で再表示しない。
  const [isClosed, setIsClosed] = useState(false);
  const installButtonRef = useRef<HTMLButtonElement>(null);

  const shouldShow =
    !isClosed &&
    !isSuppressed &&
    !isStandalone &&
    (view === "ios" || view === "android");

  // 出現したことにスクリーンリーダーへ伝わるよう、主ボタンへフォーカスを移す。
  // 完了ステップに変わるタイミングで送信ボタンがアンマウントされフォーカスが
  // body に落ちるため、ここで受け止める必要がある。
  // 出現判定はマウント後に確定するため、表示可能になったタイミングで行う。
  useEffect(() => {
    if (shouldShow) {
      installButtonRef.current?.focus();
    }
  }, [shouldShow]);

  const handleInstall = () => {
    if (canInstall) {
      void promptInstall()
        .then((result) => {
          if (result === "accepted") {
            setIsClosed(true);
          }
        })
        // プロンプトの発火に失敗した環境では、手順を確認できる案内ページへ誘導する。
        .catch(() => router.push(ROUTES.GUIDE_SMARTPHONE));
      return;
    }

    // iOS などプロンプトを発火できない環境では、案内ページへ誘導する。
    router.push(ROUTES.GUIDE_SMARTPHONE);
  };

  const handleDismiss = () => {
    suppressForSession();
    setIsClosed(true);
  };

  if (!shouldShow) {
    return null;
  }

  return (
    <div className="absolute inset-x-0 bottom-0 z-10">
      <div
        role="dialog"
        aria-label="ホーム画面に追加の案内"
        className="mx-auto w-full max-w-xl rounded-t-3xl bg-white px-6 pb-8 pt-3 shadow-[0_-8px_30px_rgba(15,23,42,0.15)]"
      >
        {/* ドラッグハンドル風の飾り。ボトムシートであることを示すためだけのもの。 */}
        <div
          aria-hidden="true"
          className="mx-auto h-1.5 w-10 rounded-full bg-slate-200"
        />
        <div className="mt-5 space-y-5">
          <span
            aria-hidden="true"
            className="flex h-14 w-14 items-center justify-center rounded-2xl bg-(--brand-green-soft) text-(--brand-green-text)"
          >
            <Smartphone className="h-6 w-6" />
          </span>
          <div>
            <p className="text-lg font-bold text-slate-900">
              ホーム画面に追加しませんか？
            </p>
            <p className="mt-1 text-sm text-slate-600">
              集合場所や持ち物を、当日すぐに確認できます。
            </p>
          </div>
          <div className="space-y-2">
            <button
              ref={installButtonRef}
              type="button"
              onClick={handleInstall}
              className="w-full rounded-full bg-(--brand-green) py-3.5 text-base font-bold text-slate-900 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              ホーム画面に追加する
            </button>
            <button
              type="button"
              onClick={handleDismiss}
              className="w-full rounded-full py-2.5 text-base font-bold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              今はしない
            </button>
            <p className="text-center text-xs text-slate-500">
              「今はしない」を選ぶと、しばらく出ません。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
