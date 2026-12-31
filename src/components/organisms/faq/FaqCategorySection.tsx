import { FaqItem } from "@/components/molecules/faq/FaqItem";
import { FaqSectionLayout } from "@/components/molecules/faq/FaqSectionLayout";
import type { FaqCategory } from "@/components/organisms/faq/faqCategories/types";

type FaqCategorySectionProps = {
  category: FaqCategory;
};

// 質問の分類1つ分。
export function FaqCategorySection({
  category: { id, title, items, note },
}: Readonly<FaqCategorySectionProps>) {
  return (
    <FaqSectionLayout id={id} title={title}>
      <div>
        {items.map(({ question, answer, defaultOpen }) => (
          <FaqItem key={question} question={question} defaultOpen={defaultOpen}>
            {answer}
          </FaqItem>
        ))}
        {note && <p className="pt-5 text-pretty">{note}</p>}
      </div>
    </FaqSectionLayout>
  );
}
