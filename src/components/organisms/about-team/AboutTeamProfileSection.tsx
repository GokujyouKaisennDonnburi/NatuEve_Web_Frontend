import Link from "next/link";

import { ORGANIZER_FOCUS_CLASS } from "@/components/atoms/organizer/organizerStyles";
import { AboutTeamProfileItem } from "@/components/molecules/about-team/AboutTeamProfileItem";
import { AboutTeamSection } from "@/components/molecules/about-team/AboutTeamSection";
import { APP_NAME } from "@/constants/config";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

export function AboutTeamProfileSection() {
  return (
    <AboutTeamSection title="団体について">
      <dl className="grid gap-[22px] min-[1000px]:grid-cols-2 min-[1000px]:gap-x-8 min-[1000px]:gap-y-10">
        <AboutTeamProfileItem term="団体名" note="なちゅぽーたる">
          NatuPortal
        </AboutTeamProfileItem>
        {/* TODO: 2027年春の卒業後に、人数と「全員学生」を更新する（#549） */}
        <AboutTeamProfileItem term="メンバー" note="2026年12月現在、全員学生">
          6人
        </AboutTeamProfileItem>
        <AboutTeamProfileItem term="所在地">兵庫県</AboutTeamProfileItem>
        <AboutTeamProfileItem
          term="運営サービス"
          note="自然・生き物のイベントサイト"
        >
          <Link
            href={ROUTES.ABOUT}
            className={cn(
              "underline decoration-2 underline-offset-6 hover:text-(--brand-green-deep) focus-visible:text-(--brand-green-deep)",
              ORGANIZER_FOCUS_CLASS,
            )}
          >
            {APP_NAME}
          </Link>
        </AboutTeamProfileItem>
      </dl>
    </AboutTeamSection>
  );
}
