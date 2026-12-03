"use client";

import {
  detectGuideView,
  getPlatformDetectOptions,
  type GuideView,
} from "@/utils/platform";
import { useEffect, useState } from "react";

// 表示の切り替えに必要なプラットフォーム判定をクライアントで行うフック（#475）。
// UA はサーバー描画時には確定しないため、初回は null を返しマウント後に確定させる。
export function useGuideView(): GuideView | null {
  const [view, setView] = useState<GuideView | null>(null);

  useEffect(() => {
    setView(detectGuideView(navigator.userAgent, getPlatformDetectOptions()));
  }, []);

  return view;
}
