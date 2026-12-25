import { OrganizerPlayIcon } from "@/components/atoms/organizer/OrganizerIcons";
import { ORGANIZER_FOCUS_CLASS } from "@/components/atoms/organizer/organizerStyles";
import { cn } from "@/lib/utils";

type ScreenField = {
  label: string;
  // 入力欄の見た目（高さと背景色）
  boxClassName: string;
};

type OrganizerShortVideoLinkProps = {
  href: string;
  title: string;
  screenFields: readonly ScreenField[];
};

// 入力画面を模した絵と、その使い方のショート動画へのリンク。
export function OrganizerShortVideoLink({
  href,
  title,
  screenFields,
}: Readonly<OrganizerShortVideoLinkProps>) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group flex items-center gap-4 text-(--brand-green-icon) hover:underline",
        ORGANIZER_FOCUS_CLASS,
      )}
    >
      <span
        aria-hidden="true"
        className="relative block h-[190px] w-28 shrink-0 overflow-hidden rounded-[14px] border border-(--form-border) bg-[#FAFCF7] px-[9px] py-3"
      >
        {screenFields.map((field) => (
          <span key={field.label} className="block">
            <span className="block text-[10px] leading-[14px] font-bold text-slate-600">
              {field.label}
            </span>
            <span
              className={cn(
                "mt-0.5 mb-[7px] block rounded-[5px] border border-[#CDD4C8]",
                field.boxClassName,
              )}
            />
          </span>
        ))}
        <span className="absolute top-1/2 left-1/2 flex size-[46px] -translate-1/2 items-center justify-center rounded-full bg-[#315E26] text-white group-hover:bg-[#1E2C10]">
          <OrganizerPlayIcon className="size-[22px]" />
        </span>
      </span>
      <span className="leading-[1.6]">
        <span className="block font-bold">{title}</span>
        <span className="text-[15px] text-slate-600">ショート動画で見る</span>
      </span>
    </a>
  );
}
