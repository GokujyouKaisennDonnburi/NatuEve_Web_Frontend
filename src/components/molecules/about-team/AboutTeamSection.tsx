import type { ReactNode } from "react";

type AboutTeamSectionProps = {
  title: string;
  children: ReactNode;
};

// 見出しと内容の組。1000px 以上では見出しを左、内容を右に置く。
// 2つ目以降は、前の項目との間に線を引く。
export function AboutTeamSection({
  title,
  children,
}: Readonly<AboutTeamSectionProps>) {
  return (
    <section className="grid gap-6 not-first:mt-[52px] not-first:border-t not-first:border-(--brand-line) not-first:pt-[52px] min-[1000px]:grid-cols-[320px_minmax(0,1fr)] min-[1000px]:gap-14 min-[1000px]:not-first:mt-20 min-[1000px]:not-first:pt-20">
      <h2 className="text-[26px] leading-[1.45] font-bold tracking-[-0.01em] min-[1000px]:text-[36px] min-[1000px]:leading-[1.35]">
        {title}
      </h2>
      {children}
    </section>
  );
}
