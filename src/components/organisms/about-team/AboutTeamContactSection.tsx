import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { ORGANIZER_FOCUS_CLASS } from "@/components/atoms/organizer/organizerStyles";
import { AboutTeamSection } from "@/components/molecules/about-team/AboutTeamSection";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

export function AboutTeamContactSection() {
  return (
    <AboutTeamSection title="お問い合わせ">
      <div>
        <p className="text-pretty">
          ご意見やご質問は、
          <span className="whitespace-nowrap">お問い合わせページから</span>
          お寄せください。
        </p>
        <Link
          href={ROUTES.CONTACT}
          className={cn(
            "mt-5 inline-flex min-h-14 items-center gap-3 rounded-full bg-(--brand-green-deep) px-7 text-[17px] font-bold text-white hover:bg-(--brand-green-deep-hover)",
            ORGANIZER_FOCUS_CLASS,
          )}
        >
          お問い合わせページへ
          <ArrowRight aria-hidden="true" className="size-5" strokeWidth={2.4} />
        </Link>
      </div>
    </AboutTeamSection>
  );
}
