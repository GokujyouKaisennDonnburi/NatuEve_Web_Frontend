"use client";

import { SmartphoneGuideAndroidSection } from "@/components/organisms/guide/SmartphoneGuideAndroidSection";
import { SmartphoneGuideInAppSection } from "@/components/organisms/guide/SmartphoneGuideInAppSection";
import { SmartphoneGuideIosSection } from "@/components/organisms/guide/SmartphoneGuideIosSection";
import { SmartphoneGuidePcSection } from "@/components/organisms/guide/SmartphoneGuidePcSection";
import { useGuideView } from "@/hooks/useGuideView";
import type { GuideView } from "@/utils/platform";
import { useState } from "react";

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
  const [overrideView, setOverrideView] = useState<"android" | "ios" | null>(
    null,
  );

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
