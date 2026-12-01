// 案内ページの対象環境を出すピル型バッジ。
// about の SectionBadge はアイコン必須でデザインも異なるため、別に用意する（#475）。
export function GuideBadge({
  tone = "green",
  children,
}: {
  tone?: "green" | "orange";
  children: string;
}) {
  // ブランドカラーの派生トークン（globals.css）を使用する。
  const toneClass =
    tone === "green"
      ? "border-(--brand-green-line) bg-(--brand-green-soft) text-(--brand-green-text)"
      : "border-(--brand-orange-line) bg-(--brand-orange-soft) text-(--brand-orange-text)";

  return (
    <span
      className={`inline-flex rounded-full border px-4 py-1 text-[13px] font-bold ${toneClass}`}
    >
      {children}
    </span>
  );
}
