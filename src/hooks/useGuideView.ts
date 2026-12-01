"use client";

import { detectGuideView, type GuideView } from "@/utils/platform";
import { useEffect, useState } from "react";

// 表示の切り替えに必要なプラットフォーム判定をクライアントで行うフック（#475）。
// UA はサーバー描画時には確定しないため、初回は null を返しマウント後に確定させる。
export function useGuideView(): GuideView | null {
  const [view, setView] = useState<GuideView | null>(null);

  useEffect(() => {
    // userAgentData は lib.dom に型が無い（実験的 API）ため、安全に任意の値として取り出す。
    const uaData = (
      navigator as Navigator & {
        userAgentData?: { platform: string };
      }
    ).userAgentData;

    setView(
      detectGuideView(navigator.userAgent, {
        userAgentDataPlatform: uaData?.platform,
        maxTouchPoints: navigator.maxTouchPoints,
      }),
    );
  }, []);

  return view;
}
