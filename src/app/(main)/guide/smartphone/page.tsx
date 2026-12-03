import type { Metadata } from "next";
import { headers } from "next/headers";

import { SmartphoneGuideContent } from "@/components/organisms/guide/SmartphoneGuideContent";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { ROUTES } from "@/constants/routes";
import { detectGuideBrowser, detectGuideView } from "@/utils/platform";
import { canonicalMetadata } from "@/utils/metadata";

export const metadata: Metadata = {
  title: PAGE_TITLES.GUIDE_SMARTPHONE,
  ...canonicalMetadata(ROUTES.GUIDE_SMARTPHONE),
};

// PWA のホーム画面追加方法を案内するページ（#475）。
// サーバーでも UA から初期ビューを判定し、SSR の HTML に本文を載せられるようにする。
// UA はリクエストごとに変わるため、このページは動的レンダリングになる。
// クライアント側では useGuideView と useGuideBrowser が改めて判定し、
// UA が欠けた場合や iPad（サーバーには Macintosh UA しか見えず pc 判定になる）
// の場合に上書きする。
export default async function SmartphoneGuidePage() {
  const headersList = await headers();
  const userAgent = headersList.get("user-agent") ?? "";
  const initialView = detectGuideView(userAgent);
  // Chrome / Safari 以外では開き直しの案内に差し替えるための判定（#487）。
  const initialBrowser = detectGuideBrowser(userAgent);

  // コンテナ幅は表示ビューごとに異なる（追加済み・完了画面はページ全面の
  // 緑背景のため全幅になる。#478）ため、レイアウトは表示側に任せる。
  return (
    <SmartphoneGuideContent
      initialView={initialView}
      initialBrowser={initialBrowser}
    />
  );
}
