// 「主催者の方へ」ページ（#528）の atoms・molecules・organisms で共有するスタイル。

export const ORGANIZER_FOCUS_CLASS =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-(--brand-green-text)";

export const ORGANIZER_H2_CLASS =
  "text-[25px] leading-[38px] font-bold min-[1000px]:text-[34px] min-[1000px]:leading-[50px]";

export const ORGANIZER_H3_CLASS =
  "text-[19px] leading-[30px] font-bold min-[1000px]:text-[22px] min-[1000px]:leading-[34px]";

export const ORGANIZER_LEAD_CLASS = "mt-3 text-slate-600";

// 白地に枠線のピル。リンクと「ひな形をコピーする」ボタンで共通。
export const ORGANIZER_PILL_CLASS =
  "inline-flex items-center rounded-full border border-(--form-border) bg-white px-6 font-bold text-(--brand-green-icon)";

// PC で見出しを左、内容を右に置くセクションの並べ方。
export const ORGANIZER_SIDE_LAYOUT_CLASS =
  "grid gap-[26px] min-[1000px]:grid-cols-[290px_minmax(0,1fr)] min-[1000px]:gap-16";
