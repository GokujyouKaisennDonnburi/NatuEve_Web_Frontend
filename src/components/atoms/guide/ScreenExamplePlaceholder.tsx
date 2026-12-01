// iPhone 手順の横に出す「画面例」のプレースホルダー。
// 実機のスクリーンショットを差し替える前提の土台で、破線の枠で示す（#475）。
export function ScreenExamplePlaceholder() {
  return (
    <span
      aria-hidden="true"
      className="flex h-28 w-20 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-[10px] text-slate-400"
    >
      画面例
    </span>
  );
}
