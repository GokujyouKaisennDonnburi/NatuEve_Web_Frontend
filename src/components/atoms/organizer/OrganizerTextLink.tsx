import Link from "next/link";
import type { ReactNode } from "react";

import { ORGANIZER_FOCUS_CLASS } from "@/components/atoms/organizer/organizerStyles";
import { cn } from "@/lib/utils";

type OrganizerTextLinkProps = {
  href: string;
  children: ReactNode;
};

// 文章の途中に置くリンク。
export function OrganizerTextLink({
  href,
  children,
}: Readonly<OrganizerTextLinkProps>) {
  return (
    <Link
      href={href}
      className={cn(
        "font-bold text-(--brand-green-icon) underline",
        ORGANIZER_FOCUS_CLASS,
      )}
    >
      {children}
    </Link>
  );
}
