import { ChevronDown } from "lucide-react";
import Link from "next/link";

import {
  ORGANIZER_FOCUS_CLASS,
  ORGANIZER_H2_CLASS,
  ORGANIZER_SIDE_LAYOUT_CLASS,
} from "@/components/atoms/organizer/organizerStyles";
import { OrganizerSection } from "@/components/molecules/organizer/OrganizerSection";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

const FAQ_ITEMS = [
  {
    question: "団体の紹介だけを載せられますか？",
    answer:
      "投稿には開催日と場所が必要です。説明会や体験会など、日時の決まったイベントとして投稿してください。",
  },
  {
    question: "他の申し込みサイトと一緒に使えますか？",
    answer:
      "使えます。申し込みURLを設定すると、申し込みボタンからそのサイトが開きます。その場合、参加者の管理や連絡は申し込み先のサイトで行ってください。",
  },
  {
    question: "参加する人に登録は必要ですか？",
    answer:
      "登録なしでも申し込めます。その場合は、確認メールのリンクから申し込みを確定してもらいます。",
  },
  {
    question: "参加費用の集金もできますか？",
    answer:
      "なちゅいべでは集金を行っていません。支払い方法は、イベントの説明に書いてください。",
  },
] as const;

// 7. よくある質問
// 載せるかどうかを決めるための質問だけを置き、投稿したあとのことは /faq に書く（#557）。
// 閉じた状態でも答えが HTML に入り、JavaScript なしで開けるよう、
// GuideFaqAccordion ではなく details を使う（#528）。
export function OrganizerFaqSection() {
  return (
    <OrganizerSection
      className="border-t border-[#E3E8DF] bg-[#FAFCF7]"
      innerClassName={ORGANIZER_SIDE_LAYOUT_CLASS}
    >
      <h2 className={ORGANIZER_H2_CLASS}>よくある質問</h2>
      <div>
        <div className="border-t border-[#CDD4C8]">
          {FAQ_ITEMS.map((item) => (
            <details
              key={item.question}
              className="group border-b border-[#CDD4C8]"
            >
              <summary
                className={cn(
                  "flex min-h-[62px] cursor-pointer list-none items-center justify-between gap-4 text-[17px] leading-[1.6] font-bold [&::-webkit-details-marker]:hidden",
                  ORGANIZER_FOCUS_CLASS,
                )}
              >
                <span>{item.question}</span>
                <ChevronDown
                  aria-hidden="true"
                  strokeWidth={2.2}
                  className="size-[22px] shrink-0 text-slate-500 group-open:rotate-180"
                />
              </summary>
              <p className="pb-5">{item.answer}</p>
            </details>
          ))}
        </div>
        <p className="mt-6">
          投稿したあとのことは、
          <Link
            href={ROUTES.FAQ}
            className={cn(
              "font-bold text-(--brand-green-icon) underline",
              ORGANIZER_FOCUS_CLASS,
            )}
          >
            よくある質問
          </Link>
          をご覧ください。
        </p>
      </div>
    </OrganizerSection>
  );
}
