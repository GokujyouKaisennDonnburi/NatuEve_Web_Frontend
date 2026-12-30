import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { FOCUS_RING_GREEN_CLASS } from "@/components/atoms/focusStyles";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

type ContactCtaLinkProps = {
  className?: string;
};

// 読み物ページの最後に置く、お問い合わせページへの主ボタン。
export function ContactCtaLink({ className }: Readonly<ContactCtaLinkProps>) {
  return (
    <Link
      href={ROUTES.CONTACT}
      className={cn(
        "inline-flex min-h-14 items-center gap-3 rounded-full bg-(--brand-green-deep) px-7 text-[17px] font-bold text-white hover:bg-(--brand-green-deep-hover)",
        FOCUS_RING_GREEN_CLASS,
        className,
      )}
    >
      お問い合わせページへ
      <ArrowRight aria-hidden="true" className="size-5" strokeWidth={2.4} />
    </Link>
  );
}
