type OrganizerMarkProps = {
  // 表の見出しが見えない幅でも意味が伝わるよう、読み上げ用の名前を付ける。
  label: string;
};

export function OrganizerCheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-[5px] size-5 shrink-0 text-(--brand-green-text)"
    >
      <path d="M5 12l5 5L20 7" />
    </svg>
  );
}

export function OrganizerCrossIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      className="mt-[5px] size-5 shrink-0 text-(--danger-text)"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function OrganizerGoodMark({ label }: Readonly<OrganizerMarkProps>) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      className="mt-[3px] size-[22px] shrink-0 text-(--brand-green-text)"
    >
      <circle cx="12" cy="12" r="8.5" />
    </svg>
  );
}

export function OrganizerBadMark({ label }: Readonly<OrganizerMarkProps>) {
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      className="mt-[3px] size-[22px] shrink-0 text-(--danger-text)"
    >
      <path d="M5 5l14 14M19 5L5 19" />
    </svg>
  );
}

export function OrganizerPlayIcon({
  className,
}: Readonly<{ className: string }>) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}
