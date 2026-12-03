"use client";

import { detectGuideBrowser, type GuideBrowser } from "@/utils/platform";
import { useEffect, useState } from "react";

// 表示の切り替えに必要なブラウザ判定をクライアントで行うフック（#487）。
// UA はサーバー描画時には確定しないため、初回は null を返しマウント後に確定させる。
// 判定方法は useGuideView と同じ形にそろえている。
export function useGuideBrowser(): GuideBrowser | null {
  const [browser, setBrowser] = useState<GuideBrowser | null>(null);

  useEffect(() => {
    // userAgentData は lib.dom に型が無い（実験的 API）ため、安全に任意の値として取り出す。
    const uaData = (
      navigator as Navigator & {
        userAgentData?: { platform: string };
      }
    ).userAgentData;

    setBrowser(
      detectGuideBrowser(navigator.userAgent, {
        userAgentDataPlatform: uaData?.platform,
        maxTouchPoints: navigator.maxTouchPoints,
      }),
    );
  }, []);

  return browser;
}
