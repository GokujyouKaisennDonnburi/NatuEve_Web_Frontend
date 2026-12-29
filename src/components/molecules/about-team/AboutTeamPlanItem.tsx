import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type AboutTeamPlanItemProps = {
  icon: LucideIcon;
  title: string;
  children: ReactNode;
};

// これからの運営の1項目（アイコン・見出し・説明）。
export function AboutTeamPlanItem({
  icon: Icon,
  title,
  children,
}: Readonly<AboutTeamPlanItemProps>) {
  return (
    <li className="grid grid-cols-[48px_minmax(0,1fr)] gap-4 min-[1000px]:grid-cols-[60px_minmax(0,1fr)] min-[1000px]:gap-6">
      <span className="flex size-12 items-center justify-center rounded-[14px] bg-(--brand-green-tile) text-(--brand-green-deep) min-[1000px]:size-[60px] min-[1000px]:rounded-[18px]">
        <Icon aria-hidden="true" className="size-[26px]" />
      </span>
      <div>
        <h3 className="pt-2 text-[19px] leading-[1.6] font-bold min-[1000px]:pt-0 min-[1000px]:text-[22px]">
          {title}
        </h3>
        <p className="mt-1.5 text-pretty text-(--ink-soft)">{children}</p>
      </div>
    </li>
  );
}
