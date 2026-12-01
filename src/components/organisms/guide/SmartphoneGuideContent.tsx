"use client";

import { SmartphoneGuideAndroidSection } from "@/components/organisms/guide/SmartphoneGuideAndroidSection";
import { SmartphoneGuideInAppSection } from "@/components/organisms/guide/SmartphoneGuideInAppSection";
import { SmartphoneGuideIosSection } from "@/components/organisms/guide/SmartphoneGuideIosSection";
import { SmartphoneGuidePcSection } from "@/components/organisms/guide/SmartphoneGuidePcSection";
import { useGuideView } from "@/hooks/useGuideView";
import { useState } from "react";

// プラットフォーム判定で案内の表示を切り替える（#475）。
// 検出結果を基本としつつ、「iPhoneの方はこちら」等の切替リンクで
// 別の案内を見たいニーズに応えられるよう、上書きを持てるようにしている。
export function SmartphoneGuideContent() {
  const detectedView = useGuideView();
  const [overrideView, setOverrideView] = useState<"android" | "ios" | null>(
    null,
  );

  const view = overrideView ?? detectedView;

  // サーバー描画時は判定できないため、マウントまで何も表示しない。
  if (view === null) {
    return null;
  }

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
