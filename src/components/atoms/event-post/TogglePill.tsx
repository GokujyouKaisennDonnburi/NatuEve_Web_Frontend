import { cn } from "@/lib/utils";

type TogglePillProps = {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id: string;
  // スイッチの名前になる要素の id。スイッチ自体に文字が無いため、横の説明の見出しを名前にする。
  labelledBy: string;
  // スイッチの説明になる要素の id（任意）。
  describedBy?: string;
};

export function TogglePill({
  checked,
  onCheckedChange,
  id,
  labelledBy,
  describedBy,
}: Readonly<TogglePillProps>) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        // 一般的なスイッチの大きさ（幅48px・高さ28px）。
        // つまみ（20px）の移動量は、内側の幅 48 - 枠線 2 - 左右の余白 8 = 38px からつまみの幅を引いた 18px
        "relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border px-1 transition-all duration-200 focus-visible:ring-2 focus-visible:ring-teal-600/40 focus-visible:ring-offset-2 focus-visible:outline-none",
        checked
          ? "border-teal-600 bg-teal-600"
          : "border-slate-300 bg-slate-200 hover:border-slate-400",
      )}
    >
      {/* オン/オフは色とつまみの位置で示す。ON/OFF の文字は出さない
          （押すと切り替わる先を出していたため、今の状態と逆の文字になり紛らわしかった） */}
      <span
        className={cn(
          "pointer-events-none size-5 rounded-full bg-white shadow-sm transition-transform duration-200",
          checked ? "translate-x-[18px]" : "translate-x-0",
        )}
      />
    </button>
  );
}
