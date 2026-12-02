"use client";

import { SmartphoneGuideAndroidSection } from "@/components/organisms/guide/SmartphoneGuideAndroidSection";
import { SmartphoneGuideCompleteSection } from "@/components/organisms/guide/SmartphoneGuideCompleteSection";
import { SmartphoneGuideInAppSection } from "@/components/organisms/guide/SmartphoneGuideInAppSection";
import { SmartphoneGuideInstalledSection } from "@/components/organisms/guide/SmartphoneGuideInstalledSection";
import { SmartphoneGuideIosSection } from "@/components/organisms/guide/SmartphoneGuideIosSection";
import { SmartphoneGuidePcSection } from "@/components/organisms/guide/SmartphoneGuidePcSection";
import { useGuideView } from "@/hooks/useGuideView";
import { usePwaInstall } from "@/hooks/usePwaInstall";
import { verifyPwaInstalled } from "@/utils/pwaInstallStore";
import type { GuideView } from "@/utils/platform";
import { useEffect, useState } from "react";

type SmartphoneGuideContentProps = {
  // サーバーで UA から判定した初期ビュー。SSR の本文に載せるために使う。
  initialView: GuideView;
};

// プラットフォーム判定で案内の表示を切り替える（#475）。
// サーバー判定を初期値とし、マウント後にクライアント判定へ更新する。
// 検出結果を基本としつつ、「iPhoneの方はこちら」等の切替リンクで
// 別の案内を見たいニーズに応えられるよう、上書きを持てるようにしている。
export function SmartphoneGuideContent({
  initialView,
}: Readonly<SmartphoneGuideContentProps>) {
  const detectedView = useGuideView();
  const { isStandalone, isInstalled } = usePwaInstall();
  const [overrideView, setOverrideView] = useState<"android" | "ios" | null>(
    null,
  );

  // PWA の削除はイベントが発火しないため、開きっぱなしのタブでは完了状態が
  // 古くなる可能性がある。案内ページを開くたびに実際のインストール状況を
  // 確認し、削除されていれば完了状態を解除して案内へ戻す（#478）。
  // 失敗時も verifyPwaInstalled 内で現状維持されるため、ここでは拾うだけにする。
  useEffect(() => {
    void verifyPwaInstalled();
  }, []);

  // インストール状態による表示切替（#478）。
  // スタンドアロン表示なら追加は済んでいるため案内の代わりに追加済み画面を、
  // インストール完了（プロンプト承諾か appinstalled 捕捉）なら完了画面を出す。
  // 完了後のブラウザバックで案内に戻っても再インストールはできないため、
  // 完了状態はセッション中ストアに保持して完了画面を出し続ける。
  // どちらの状態もマウント後に確定するため、SSR 中は従来の案内が出る。
  if (isStandalone) {
    return <SmartphoneGuideInstalledSection />;
  }
  if (isInstalled) {
    return <SmartphoneGuideCompleteSection />;
  }

  const view = overrideView ?? detectedView ?? initialView;

  switch (view) {
    case "android":
      return (
        <SmartphoneGuideAndroidSection
          onSwitchToIos={() => setOverrideView("ios")}
        />
      );
    case "ios":
      return (
        <SmartphoneGuideIosSection
          onSwitchToAndroid={() => setOverrideView("android")}
        />
      );
    case "inapp":
      return <SmartphoneGuideInAppSection />;
    case "pc":
      return <SmartphoneGuidePcSection />;
  }
}
