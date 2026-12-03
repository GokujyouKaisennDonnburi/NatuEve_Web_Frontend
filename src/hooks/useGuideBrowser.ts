"use client";

import {
  detectGuideBrowser,
  getPlatformDetectOptions,
  type GuideBrowser,
} from "@/utils/platform";
import { useEffect, useState } from "react";

// 表示の切り替えに必要なブラウザ判定をクライアントで行うフック（#487）。
// UA はサーバー描画時には確定しないため、初回は null を返しマウント後に確定させる。
// 判定方法は useGuideView と同じ形にそろえている。
export function useGuideBrowser(): GuideBrowser | null {
  const [browser, setBrowser] = useState<GuideBrowser | null>(null);

  useEffect(() => {
    setBrowser(
      detectGuideBrowser(navigator.userAgent, getPlatformDetectOptions()),
    );
  }, []);

  return browser;
}
