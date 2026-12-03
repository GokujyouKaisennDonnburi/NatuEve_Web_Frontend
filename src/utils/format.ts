import type { EventDetailCost } from "@/types/event";

export function formatNumber(value: number) {
  return new Intl.NumberFormat("ja-JP").format(value);
}

// 全角数字を半角に直し、数字以外を取り除く。
// 定員数や金額など、数値だけを受け付ける入力欄で共有する。
export function normalizeHalfWidthDigits(value: string) {
  return value
    .replace(/[０-９]/g, (character) =>
      String.fromCharCode(character.charCodeAt(0) - 0xfee0),
    )
    .replace(/[^0-9]/g, "");
}

// 参加費1件分を表示用に整形する。
// 金額が0円のときは「無料」と表示し、カテゴリが未入力のときは金額だけを表示する。
// イベント詳細の表と見出しカードで同じ表記にそろえる。
export function formatEventCost({ category, cost }: EventDetailCost): string {
  const amount = cost === 0 ? "無料" : `${cost.toLocaleString("ja-JP")}円`;
  const label = category.trim();
  return label ? `${label}：${amount}` : amount;
}
