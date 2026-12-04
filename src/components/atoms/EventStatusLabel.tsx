import { cn } from "@/lib/utils";
import type { ResolvedEventStatus } from "@/utils/eventStatus";

// overlay は写真の上に重ねるときに使う。
type EventStatusLabelVariant = "default" | "overlay";

type EventStatusLabelProps = {
  status: ResolvedEventStatus;
  variant?: EventStatusLabelVariant;
  className?: string;
};

// 受付終了と開催終了は「もう申し込めない」ことだけを伝える状態のため、控えめな同じ配色に揃える。
// 開催中も申し込めないが、「いま開催している」ことを伝えるため別の配色にする。
// muted は、写真の上で透けない配色に差し替える対象かどうか。配色と同じ場所で持ち、
// 終了系の状態を増やしたときに差し替えの対象から漏れないようにする。
const MUTED_STATUS_STYLE = {
  bgClass: "bg-[rgba(5,5,5,0.1)] border border-[#838C7D]",
  textClass: "text-[#838C7D]",
  muted: true,
};

// 終了系の半透明の背景は白い面の上を前提にしており、写真の上では写真が透けて読めない。
// そのため写真の上だけ、透けない配色（文字とのコントラスト約 8.4:1）に差し替える（#479）。
// TODO(#479): 全画面で不透明にするかは未決。変える場合はデザインシステムの色もそろえる。
const OVERLAY_MUTED_STATUS_STYLE = {
  bgClass: "bg-[#E3E8DF] border border-[#838C7D]",
  textClass: "text-[#3A4237]",
};

const statusConfig: Record<
  ResolvedEventStatus,
  { label: string; bgClass: string; textClass: string; muted?: boolean }
> = {
  open: {
    label: "受付中",
    bgClass: "bg-[#85B7EB]",
    textClass: "text-[#1E2C10]",
  },
  few_left: {
    label: "期限間近",
    bgClass: "bg-[#FAC775]",
    textClass: "text-[#77471C]",
  },
  // 開催中の配色は仮決め（デザイン確定後に差し替える）。
  ongoing: {
    label: "開催中",
    bgClass: "bg-[#C5D9A3]",
    textClass: "text-[#1E2C10]",
  },
  ended_registration: {
    label: "受付終了",
    ...MUTED_STATUS_STYLE,
  },
  closed: {
    label: "開催終了",
    ...MUTED_STATUS_STYLE,
  },
};

export function EventStatusLabel({
  status,
  variant = "default",
  className,
}: Readonly<EventStatusLabelProps>) {
  const config =
    variant === "overlay" && statusConfig[status].muted
      ? { ...statusConfig[status], ...OVERLAY_MUTED_STATUS_STYLE }
      : statusConfig[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full h-[22px] px-3 text-xs font-bold leading-[17px]",
        config.bgClass,
        config.textClass,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
