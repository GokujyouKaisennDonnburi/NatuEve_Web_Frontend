"use client";

import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";

import { useNavigationGuard } from "@/hooks/useNavigationGuard";

type GuardedLinkProps = Omit<
  ComponentPropsWithoutRef<typeof Link>,
  "href" | "onNavigate"
> & {
  href: string;
};

// 入力中に押されたとき、確認してから遷移する Link（#543）。
// 新しいタブで開く操作では onNavigate が呼ばれないため、確認は出ない。
export function GuardedLink({ href, ...props }: Readonly<GuardedLinkProps>) {
  const navigationGuard = useNavigationGuard();

  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (!navigationGuard.isActive()) return;

        event.preventDefault();
        navigationGuard.push(href);
      }}
    />
  );
}
