import { OrganizerBenefitsSection } from "@/components/organisms/organizer/OrganizerBenefitsSection";
import { OrganizerCheckSection } from "@/components/organisms/organizer/OrganizerCheckSection";
import { OrganizerClosingSection } from "@/components/organisms/organizer/OrganizerClosingSection";
import { OrganizerEventKindsSection } from "@/components/organisms/organizer/OrganizerEventKindsSection";
import { OrganizerFaqSection } from "@/components/organisms/organizer/OrganizerFaqSection";
import { OrganizerFlowSection } from "@/components/organisms/organizer/OrganizerFlowSection";
import { OrganizerHeroSection } from "@/components/organisms/organizer/OrganizerHeroSection";
import { OrganizerPreparationSection } from "@/components/organisms/organizer/OrganizerPreparationSection";

// 各セクションの背景を画面の左右いっぱいに広げ、ヘッダー直下からフッターまで
// 隙間なくつなげるため、(main) レイアウトの main の余白を打ち消す。
// レイアウトの padding を変更するときは、この打ち消しも合わせて更新する。
export default function OrganizerPage() {
  return (
    <div className="-mx-(--main-inline-padding) -mt-4 -mb-(--main-bottom-padding) bg-white text-[16px] leading-[1.85] text-[#272E24] min-[1000px]:text-[17px]">
      <OrganizerHeroSection />
      <OrganizerEventKindsSection />
      <OrganizerBenefitsSection />
      <OrganizerFlowSection />
      <OrganizerPreparationSection />
      <OrganizerCheckSection />
      <OrganizerFaqSection />
      <OrganizerClosingSection />
    </div>
  );
}
