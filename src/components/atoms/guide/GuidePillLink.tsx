import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type GuidePillLinkProps = {
  // solid は主操作（緑の塗り）、outline は副操作（白背景 + 枠線）。
  variant?: "solid" | "outline";
  href: string;
  children: ReactNode;
  className?: string;
};

// ガイド画面の主 / 副操作に使う全幅のピル型リンク。
// 追加済み画面・完了画面などで同じスタイルが重複しないよう atoms 化した。
export function GuidePillLink({
  variant = "solid",
  href,
  children,
  className,
}: Readonly<GuidePillLinkProps>) {
  return (
    <Link
      href={href}
      className={cn(
        "block w-full rounded-full py-3.5 text-center text-base font-bold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
        variant === "solid"
          ? "bg-(--brand-green) text-slate-900 hover:opacity-80"
          : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900",
        className,
      )}
    >
      {children}
    </Link>
  );
}
