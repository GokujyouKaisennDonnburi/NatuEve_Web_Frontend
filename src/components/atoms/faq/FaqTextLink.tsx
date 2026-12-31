import Link from "next/link";

import { FOCUS_RING_GREEN_CLASS } from "@/components/atoms/focusStyles";
import { cn } from "@/lib/utils";

type FaqTextLinkProps = {
  href: string;
  children: string;
};

const FAQ_TEXT_LINK_CLASS = cn(
  "font-bold text-(--brand-green-deep) underline underline-offset-4",
  FOCUS_RING_GREEN_CLASS,
);

// 答えの文章に置くリンク。外部サイトは新しいタブで開く。
export function FaqTextLink({ href, children }: Readonly<FaqTextLinkProps>) {
  if (href.startsWith("https://")) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={FAQ_TEXT_LINK_CLASS}
      >
        {children}
        <span className="sr-only">（外部サイト・新しいタブで開きます）</span>
      </a>
    );
  }

  // サイト内のリンクは短いため、途中で改行させない。
  return (
    <Link href={href} className={cn(FAQ_TEXT_LINK_CLASS, "whitespace-nowrap")}>
      {children}
    </Link>
  );
}
