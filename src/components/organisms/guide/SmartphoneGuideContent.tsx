"use client";

import { SmartphoneGuideAndroidSection } from "@/components/organisms/guide/SmartphoneGuideAndroidSection";
import { SmartphoneGuideCompleteSection } from "@/components/organisms/guide/SmartphoneGuideCompleteSection";
import { SmartphoneGuideInAppSection } from "@/components/organisms/guide/SmartphoneGuideInAppSection";
import { SmartphoneGuideInstalledSection } from "@/components/organisms/guide/SmartphoneGuideInstalledSection";
import { SmartphoneGuideIosSection } from "@/components/organisms/guide/SmartphoneGuideIosSection";
import { SmartphoneGuidePcSection } from "@/components/organisms/guide/SmartphoneGuidePcSection";
import { SmartphoneGuideUnsupportedBrowserSection } from "@/components/organisms/guide/SmartphoneGuideUnsupportedBrowserSection";
import { useGuideBrowser } from "@/hooks/useGuideBrowser";
import { useGuideView } from "@/hooks/useGuideView";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import { verifyPwaInstalled } from "@/utils/pwaInstallStore";
import type { GuideBrowser, GuideView } from "@/utils/platform";
import { useEffect, useState, type ReactNode } from "react";

type SmartphoneGuideContentProps = {
  // サーバーで UA から判定した初期ビュー。SSR の本文に載せるために使う。
  initialView: GuideView;
  // サーバーで判定した初期のブラウザ種別（#487）。SSR のちらつきを減らすため初期値に使う。
  initialBrowser: GuideBrowser;
};

// プラットフォーム判定で案内の表示を切り替える（#475）。
// サーバー判定を初期値とし、マウント後にクライアント判定へ更新する。
// 検出結果を基本としつつ、「iPhoneの方はこちら」等の切替リンクで
// 別の案内を見たいニーズに応えられるよう、上書きを持てるようにしている。
export function SmartphoneGuideContent({
  initialView,
  initialBrowser,
}: Readonly<SmartphoneGuideContentProps>) {
  const detectedViewFromHooks = useGuideView();
  const detectedBrowserFromHooks = useGuideBrowser();
  const { isStandalone, isInstalled } = usePwaInstall();
  const [overrideView, setOverrideView] = useState<"android" | "ios" | null>(
    null,
  );
  // 開き直し案内（#487）の表示プラットフォームの上書き。
  // 「iPhoneの方はこちら」等で案内を見比べるニーズに応えるためのもの。
  const [overrideUnsupportedView, setOverrideUnsupportedView] = useState<
    "android" | "ios" | null
  >(null);

  // PWA の削除はイベントが発火しないため、開きっぱなしのタブでは完了状態が
  // 古くなる可能性がある。案内ページを開くたびに実際のインストール状況を
  // 確認し、削除されていれば完了状態を解除して案内へ戻す（#478）。
  // 失敗時も verifyPwaInstalled 内で現状維持されるため、ここでは拾うだけにする。
  useEffect(() => {
    void verifyPwaInstalled();
  }, []);

  // インストール状態による表示切替（#478）。
  // スタンドアロン表示なら追加は済んでいるため案内の代わりに追加済み画面を出す。
  // 完了画面は Android 判定のときに限って出す。PC Chrome でも appinstalled は
  // 発火するため、判定なしに出すと Android 前提の文言の画面が PC に出てしまう。
  // 上書き（overrideView）ではなく検出結果を使うのは、完了は利用者の操作による
  // 状態変化であり、案内を見比べるための手動切替とは独立に扱うため。
  // 完了後のブラウザバックで案内に戻っても再インストールはできないため、
  // 完了状態はセッション中ストアに保持して完了画面を出し続ける。
  // どちらの状態もマウント後に確定するため、SSR 中は従来の案内が出る。
  // 追加済み・完了の両画面はページ全面の緑背景を持つためコンテナを持たず、
  // 通常の案内だけを従来どおりの中央寄せコンテナに載せる。
  if (isStandalone) {
    return <SmartphoneGuideInstalledSection />;
  }

  const detectedView = detectedViewFromHooks ?? initialView;
  if (isInstalled && detectedView === "android") {
    return <SmartphoneGuideCompleteSection />;
  }

  // ホーム画面追加の導線は Android では Chrome、iPhone/iPad では Safari でしか
  // 動かないため、それ以外のブラウザでは開き直しの案内へ差し替える（#487）。
  // アプリ内ブラウザ（inapp）は専用の案内が既にあるため、こちらを優先する。
  // PC は対象外で、従来どおり PC 向けの案内が出る。
  // Samsung Internet / Edge(Android) は beforeinstallprompt を出すため、申し込み
  // 完了のボトムシートからはその場でインストールできる。案内ページでは issue の
  // 表示条件（Samsung は開き直し案内）に従うため、導線ごとに案内が分かれるのは意図した挙動。
  const detectedBrowser = detectedBrowserFromHooks ?? initialBrowser;
  const unsupportedView =
    detectedView === "android" && detectedBrowser !== "android-chrome"
      ? "android"
      : detectedView === "ios" && detectedBrowser !== "ios-safari"
        ? "ios"
        : null;
  const shownUnsupportedView = overrideUnsupportedView ?? unsupportedView;
  if (shownUnsupportedView) {
    return (
      // 通常の案内と同じコンテナで包み、画面幅が広くても見た目が揃うようにする（#487）。
      <div className="mx-auto mt-4 w-full max-w-[640px]">
        <SmartphoneGuideUnsupportedBrowserSection
          platform={shownUnsupportedView}
          onSwitchToOther={() =>
            setOverrideUnsupportedView(
              shownUnsupportedView === "android" ? "ios" : "android",
            )
          }
        />
      </div>
    );
  }

  const view = overrideView ?? detectedView;

  let section: ReactNode;
  switch (view) {
    case "android":
      section = (
        <SmartphoneGuideAndroidSection
          onSwitchToIos={() => setOverrideView("ios")}
        />
      );
      break;
    case "ios":
      section = (
        <SmartphoneGuideIosSection
          onSwitchToAndroid={() => setOverrideView("android")}
        />
      );
      break;
    case "inapp":
      section = <SmartphoneGuideInAppSection />;
      break;
    case "pc":
      section = <SmartphoneGuidePcSection />;
      break;
  }

  return (
    <div className="mx-auto mt-4 w-full max-w-[640px] space-y-8">{section}</div>
  );
}
