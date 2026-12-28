import type { ReactNode } from "react";

type AboutTeamProfileItemProps = {
  term: string;
  note?: string;
  children: ReactNode;
};

// 団体の概要の1項目（項目名・値・補足）。
export function AboutTeamProfileItem({
  term,
  note,
  children,
}: Readonly<AboutTeamProfileItemProps>) {
  return (
    <div>
      <dt className="text-[14px] leading-[1.6] font-bold text-(--brand-green-label) min-[1000px]:text-[15px]">
        {term}
      </dt>
      <dd className="mt-0.5 text-[20px] leading-[1.5] font-bold min-[1000px]:mt-1 min-[1000px]:text-[24px]">
        {children}
        {note && (
          <span className="mt-0.5 block text-[15px] leading-[1.7] font-normal text-(--ink-muted) min-[1000px]:text-[16px]">
            {note}
          </span>
        )}
      </dd>
    </div>
  );
}
