import type { ReactNode } from "react";

type FaqSectionLayoutProps = {
  id?: string;
  title: string;
  children: ReactNode;
};

// 見出しと内容の組。1000px 以上では見出しを左、内容を右に置き、
// その内容を読んでいる間は見出しをヘッダーの下に固定する。
// 先頭の分類は目次のすぐ下に来るため、上の余白を狭くする。
// スマホのヘッダーは1段（約57px）で、--site-header-height（108px）とは合わないため、
// 1000px 未満の scroll-mt は変数を使わずに書く。
export function FaqSectionLayout({
  id,
  title,
  children,
}: Readonly<FaqSectionLayoutProps>) {
  return (
    <section
      id={id}
      className="scroll-mt-[72px] pt-[60px] first:pt-10 min-[1000px]:grid min-[1000px]:scroll-mt-0 min-[1000px]:grid-cols-[360px_minmax(0,1fr)] min-[1000px]:items-start min-[1000px]:gap-16 min-[1000px]:pt-[120px] min-[1000px]:first:pt-16 min-[1000px]:max-[1300px]:grid-cols-[290px_minmax(0,1fr)]"
    >
      <h2 className="pb-3 text-[26px] leading-[1.4] font-bold tracking-[-0.015em] min-[1000px]:sticky min-[1000px]:top-[calc(var(--site-header-height)+32px)] min-[1000px]:pt-4 min-[1000px]:pb-0 min-[1000px]:text-[34px] min-[1000px]:max-[1300px]:text-[30px]">
        {title}
      </h2>
      {children}
    </section>
  );
}
