import { AboutTeamContactSection } from "@/components/organisms/about-team/AboutTeamContactSection";
import { AboutTeamFutureSection } from "@/components/organisms/about-team/AboutTeamFutureSection";
import { AboutTeamHeroSection } from "@/components/organisms/about-team/AboutTeamHeroSection";
import { AboutTeamProfileSection } from "@/components/organisms/about-team/AboutTeamProfileSection";
import { ABOUT_TEAM_DESCRIPTION } from "@/constants/config";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { ROUTES } from "@/constants/routes";
import { canonicalMetadata } from "@/utils/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: PAGE_TITLES.ABOUT_TEAM,
  description: ABOUT_TEAM_DESCRIPTION,
  ...canonicalMetadata(ROUTES.ABOUT_TEAM),
};

// 白い背景とヘッダー画像を画面の左右いっぱいに広げ、ヘッダー直下からフッターまで
// 隙間なくつなげるため、(main) レイアウトの main の余白を打ち消す。
// レイアウトの padding を変更するときは、この打ち消しも合わせて更新する。
// 文節での改行（word-break: auto-phrase）は globals.css の body から引き継ぐ。
export default function AboutTeamPage() {
  return (
    <div className="-mx-(--main-inline-padding) -mt-4 -mb-(--main-bottom-padding) bg-white text-[16px] leading-[1.85] text-(--ink) min-[1000px]:text-[17px]">
      <AboutTeamHeroSection />
      <div className="mx-auto max-w-[1240px] px-5 pt-[52px] pb-[72px] min-[1000px]:px-10 min-[1000px]:pt-[88px] min-[1000px]:pb-32">
        <AboutTeamProfileSection />
        <AboutTeamFutureSection />
        <AboutTeamContactSection />
      </div>
    </div>
  );
}
