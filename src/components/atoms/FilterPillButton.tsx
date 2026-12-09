import { cn } from "@/lib/utils";

type FilterPillButtonProps = {
  // 表示する文字列。選択内容や件数を含むラベルは呼び出し側が組み立てる
  label: string;
  // 縦長比率(desktop バリアント未満)で label の代わりに表示する短い文字列。
  // 指定したときも読み上げ名は label を使う
  shortLabel?: string;
  // 指定するとオン/オフを切り替えるトグルボタンとして扱い、オンのときは塗りつぶして表示する
  pressed?: boolean;
  onClick: () => void;
  className?: string;
};

// イベント一覧のコントロール帯で使う、文字のみのピル型ボタン。
// 押下でモーダルを開く「地域」「絞り込み」と、押下で絞り込みを切り替える「活動レポートあり」で共用する。
export function FilterPillButton({
  label,
  shortLabel,
  pressed,
  onClick,
  className,
}: Readonly<FilterPillButtonProps>) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={shortLabel ? label : undefined}
      className={cn(
        "inline-flex h-[38px] shrink-0 items-center whitespace-nowrap rounded-full border border-[#CDD4C8] bg-white px-[19px] text-sm font-bold leading-5 text-[#3A4237] transition-shadow hover:shadow-md",
        pressed && "border-[#97C459] bg-[#97C459] text-[#1E2C10]",
        className,
      )}
    >
      {shortLabel ? (
        <>
          <span className="desktop:hidden">{shortLabel}</span>
          <span className="hidden desktop:inline">{label}</span>
        </>
      ) : (
        label
      )}
    </button>
  );
}
