import Link from "next/link";

import { ORGANIZER_FOCUS_CLASS } from "@/components/atoms/organizer/organizerStyles";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

// ページの最初と最後に置く、イベント投稿への主ボタン。
export function OrganizerCtaLink() {
  return (
    <Link
      href={ROUTES.EVENT_POST}
      className={cn(
        "inline-flex min-h-[60px] items-center justify-center rounded-full border border-[#E0A63A] bg-(--brand-orange) px-[34px] text-[18px] font-bold text-[#5A3714] hover:bg-[#F3B84E]",
        ORGANIZER_FOCUS_CLASS,
      )}
    >
      イベントを投稿する →
    </Link>
  );
}
