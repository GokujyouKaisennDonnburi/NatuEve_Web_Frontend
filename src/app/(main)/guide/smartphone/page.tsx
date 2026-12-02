import type { Metadata } from "next";
import { headers } from "next/headers";

import { SmartphoneGuideContent } from "@/components/organisms/guide/SmartphoneGuideContent";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { ROUTES } from "@/constants/routes";
import { detectGuideView } from "@/utils/platform";
import { canonicalMetadata } from "@/utils/metadata";

export const metadata: Metadata = {
  title: PAGE_TITLES.GUIDE_SMARTPHONE,
  ...canonicalMetadata(ROUTES.GUIDE_SMARTPHONE),
};

// PWA のホーム画面追加方法を案内するページ（#475）。
// サーバーでも UA から初期ビューを判定し、SSR の HTML に本文を載せられるようにする。
// UA はリクエストごとに変わるため、このページは動的レンダリングになる。
// クライアント側では useGuideView が改めて判定し、UA が欠けた場合や
// iPad（サーバーには Macintosh UA しか見えず pc 判定になる）の場合に上書きする。
export default async function SmartphoneGuidePage() {
  const headersList = await headers();
  const initialView = detectGuideView(headersList.get("user-agent") ?? "");

  return (
    <div className="mx-auto mt-4 w-full max-w-[640px] space-y-8">
      <SmartphoneGuideContent initialView={initialView} />
    </div>
  );
}
