import type { Metadata } from "next";

import { SmartphoneGuideContent } from "@/components/organisms/guide/SmartphoneGuideContent";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { ROUTES } from "@/constants/routes";
import { canonicalMetadata } from "@/utils/metadata";

export const metadata: Metadata = {
  title: PAGE_TITLES.GUIDE_SMARTPHONE,
  ...canonicalMetadata(ROUTES.GUIDE_SMARTPHONE),
};

// PWA のホーム画面追加方法を案内するページ（#475）。
// 表示内容はプラットフォーム判定で切り替えるため、実体はクライアントコンポーネントに委ねる。
export default function SmartphoneGuidePage() {
  return (
    <div className="mx-auto mt-4 w-full max-w-[640px] space-y-8">
      <SmartphoneGuideContent />
    </div>
  );
}
