import { FaqCategorySection } from "@/components/organisms/faq/FaqCategorySection";
import { FaqContactSection } from "@/components/organisms/faq/FaqContactSection";
import { FaqHeroSection } from "@/components/organisms/faq/FaqHeroSection";
import { FAQ_CATEGORIES } from "@/components/organisms/faq/faqCategories";
import { FAQ_DESCRIPTION } from "@/constants/config";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { ROUTES } from "@/constants/routes";
import { canonicalMetadata } from "@/utils/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: PAGE_TITLES.FAQ,
  description: FAQ_DESCRIPTION,
  ...canonicalMetadata(ROUTES.FAQ),
};

// 白い背景とヘッダー画像を画面の左右いっぱいに広げ、ヘッダー直下からフッターまで
// 隙間なくつなげるため、(main) レイアウトの main の余白を打ち消す。
// レイアウトの padding を変更するときは、この打ち消しも合わせて更新する。
// 文節での改行（word-break: auto-phrase）は globals.css の body から引き継ぐ。
export default function FaqPage() {
  return (
    <div className="-mx-(--main-inline-padding) -mt-4 -mb-(--main-bottom-padding) bg-white text-[16px] leading-[1.85] text-(--ink)">
      <FaqHeroSection />
      <div className="mx-auto max-w-[1320px] px-5 pb-20 min-[1000px]:px-10 min-[1000px]:pb-[140px] min-[1000px]:text-[17px]">
        {FAQ_CATEGORIES.map((category) => (
          <FaqCategorySection key={category.id} category={category} />
        ))}
        <FaqContactSection />
      </div>
    </div>
  );
}
