import { FOCUS_RING_GREEN_CLASS } from "@/components/atoms/focusStyles";
import { FAQ_CATEGORIES } from "@/components/organisms/faq/faqCategories";
import { cn } from "@/lib/utils";

// 見出しと目次。ヘッダー画像は飾りのため、読み上げの対象にならない CSS の背景で表示する。
// 1000px 未満では目次を画像の下に、1000px 以上では画像の上に重ねて置く。
export function FaqHeroSection() {
  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[236px] bg-(--brand-green-mist) bg-[url('/images/faq/header.webp')] bg-size-[auto_170px] bg-position-[right_-50px_bottom_0] bg-no-repeat min-[1000px]:h-[440px] min-[1000px]:bg-size-[auto_100%] min-[1000px]:bg-position-[right_0_bottom_0] min-[1000px]:max-[1300px]:bg-size-[auto_78%]" />
      <div className="relative mx-auto max-w-[1320px] px-5 min-[1000px]:h-[440px] min-[1000px]:px-10 min-[1000px]:pt-28 min-[1000px]:max-[1300px]:pt-16">
        <h1 className="h-[236px] pt-7 text-[34px] leading-[1.35] font-bold tracking-[-0.02em] min-[1000px]:h-auto min-[1000px]:pt-0 min-[1000px]:text-[64px] min-[1000px]:leading-[1.2]">
          よくある質問
        </h1>
        <nav
          aria-label="質問の種類"
          className="pt-6 min-[1000px]:max-w-[720px] min-[1000px]:pt-11 min-[1000px]:max-[1300px]:max-w-[400px] min-[1000px]:max-[1300px]:pt-8"
        >
          <ul className="flex flex-wrap gap-2.5 min-[1000px]:gap-3">
            {FAQ_CATEGORIES.map(({ id, title }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={cn(
                    "flex min-h-11 items-center rounded-full bg-(--brand-green-tile) px-[18px] text-[15px] leading-[1.4] font-bold text-(--brand-green-deep) hover:bg-(--brand-green-deep) hover:text-white min-[1000px]:min-h-[46px] min-[1000px]:px-5 min-[1000px]:text-[16px] min-[1000px]:not-hover:bg-white",
                    FOCUS_RING_GREEN_CLASS,
                  )}
                >
                  {title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
