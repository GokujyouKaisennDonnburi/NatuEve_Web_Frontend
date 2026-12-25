import Link from "next/link";

import { ORGANIZER_FOCUS_CLASS } from "@/components/atoms/organizer/organizerStyles";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

// 文章の途中に置く、お問い合わせへのリンク。
export function OrganizerContactLink() {
  return (
    <Link
      href={ROUTES.CONTACT}
      className={cn(
        "font-bold text-(--brand-green-icon) underline",
        ORGANIZER_FOCUS_CLASS,
      )}
    >
      お問い合わせ
    </Link>
  );
}
