import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

// 追加完了を示す緑の円形チェックアイコン（#478）。
// 追加済み画面と完了画面の両方で使うため atoms 化した。
export function GuideCircleCheckIcon({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-16 w-16 items-center justify-center rounded-full bg-(--brand-green) text-white",
        className,
      )}
    >
      <Check className="h-8 w-8" strokeWidth={3} />
    </span>
  );
}
