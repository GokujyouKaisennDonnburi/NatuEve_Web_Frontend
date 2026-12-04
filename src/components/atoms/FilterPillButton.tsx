import { cn } from "@/lib/utils";

type FilterPillButtonProps = {
  label: string;
  // 適用済みの選択数。1以上のとき「絞り込み（2）」のように全角括弧で添えて表示する
  count?: number;
  onClick: () => void;
  className?: string;
};

// イベント一覧のコントロール帯で使う、押下でモーダルを開く文字のみのピル型ボタン。
// 「地域」「絞り込み」で共用する。
export function FilterPillButton({
  label,
  count = 0,
  onClick,
  className,
}: Readonly<FilterPillButtonProps>) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-[38px] shrink-0 items-center whitespace-nowrap rounded-full border border-[#CDD4C8] bg-white px-[19px] text-sm font-bold leading-5 text-[#3A4237] transition-shadow hover:shadow-md",
        className,
      )}
    >
      {label}
      {count > 0 ? `（${count}）` : null}
    </button>
  );
}
