import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type OrganizerSectionProps = {
  children: ReactNode;
  // 背景・枠線。画面の左右いっぱいに広がる。
  className?: string;
  // 中身の並べ方。左右の余白を除いた最大幅は 1160px。
  innerClassName?: string;
};

export function OrganizerSection({
  children,
  className,
  innerClassName,
}: Readonly<OrganizerSectionProps>) {
  return (
    <section className={cn("py-[60px] min-[1000px]:py-24", className)}>
      <div
        className={cn(
          "mx-auto max-w-[1200px] px-5 min-[1000px]:max-w-[1240px] min-[1000px]:px-10",
          innerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}
