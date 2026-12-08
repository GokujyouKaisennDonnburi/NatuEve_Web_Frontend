import { cn } from "@/lib/utils";
import { FileText } from "lucide-react";

type EventReportLabelProps = {
  className?: string;
};

// 開催終了したイベントに活動レポートがあるときに、状態ラベルの代わりに出すラベル。
// 「もう申し込めない」ことはレポートがある=開催が終わっていることで伝わるため、
// 「開催終了」ラベルと置き換えて表示する（#502）。
export function EventReportLabel({
  className,
}: Readonly<EventReportLabelProps>) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full bg-[#97C459] px-2 text-xs font-bold leading-[17px] text-[#1E2C10]",
        className,
      )}
    >
      <FileText aria-hidden="true" className="size-3 shrink-0" />
      活動レポートあり
    </span>
  );
}
