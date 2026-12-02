// 手順リストで使う番号バッジ。
// guideline の番号付きリスト（GuidelineProhibitedSection）と同じ丸バッジの形だが、
// こちらはブランドカラーの塗りで「押せる手順」であることを示す（#475）。
export function StepNumberBadge({ step }: { step: number }) {
  return (
    <span
      aria-hidden="true"
      className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-(--brand-green) text-xs font-bold text-slate-900"
    >
      {step}
    </span>
  );
}
