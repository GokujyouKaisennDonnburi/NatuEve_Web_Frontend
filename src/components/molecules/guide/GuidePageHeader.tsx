import type { ReactNode } from "react";

import { GuideBadge } from "@/components/atoms/guide/GuideBadge";

type GuidePageHeaderProps = {
  badge: string;
  badgeTone?: "green" | "orange";
  // モックデザイン（#475）に合わせて2行で見せるため、<br /> を含むノードを受け取る。
  title: ReactNode;
  // 完了画面（#478）のようにリード文を持たないビューもあるため任意にする。
  lead?: string;
};

// 案内ページ各ビュー共通のヘッダー（バッジ + 大見出し + リード文）。
export function GuidePageHeader({
  badge,
  badgeTone,
  title,
  lead,
}: GuidePageHeaderProps) {
  return (
    <header className="space-y-4">
      <GuideBadge tone={badgeTone}>{badge}</GuideBadge>
      <h1 className="text-3xl font-bold leading-snug tracking-tight text-slate-900">
        {title}
      </h1>
      {lead ? (
        <p className="text-[15px] leading-relaxed text-slate-600">{lead}</p>
      ) : null}
    </header>
  );
}
