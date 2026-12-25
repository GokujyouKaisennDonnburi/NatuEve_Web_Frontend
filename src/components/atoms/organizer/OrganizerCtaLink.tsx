import Link from "next/link";

import { OrganizerArrowText } from "@/components/atoms/organizer/OrganizerArrowText";
import { ORGANIZER_FOCUS_CLASS } from "@/components/atoms/organizer/organizerStyles";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

// ページの最初と最後に置く、イベント投稿への主ボタン。
export function OrganizerCtaLink() {
  return (
    <Link
      href={ROUTES.EVENT_POST}
      className={cn(
        "inline-flex min-h-[60px] items-center justify-center rounded-full border border-[#E0A63A] bg-(--brand-orange) px-[34px] text-[18px] font-bold text-slate-900 hover:bg-(--brand-orange-hover)",
        ORGANIZER_FOCUS_CLASS,
      )}
    >
      <OrganizerArrowText>イベントを投稿する</OrganizerArrowText>
    </Link>
  );
}
