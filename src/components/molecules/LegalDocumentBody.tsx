import type {
  LegalDocumentArticle,
  LegalDocumentContent,
  LegalDocumentItem,
  LegalDocumentSection,
} from "@/types/legalDocument";

type LegalDocumentBodyProps = {
  content: LegalDocumentContent;
  // 章見出しのレベル。文書名の見出し（ページは h1、モーダルは h2）の 1 つ下を渡す
  headingLevel: 2 | 3;
};

type KeyedText = { id: string; text: string };

type KeyedLegalDocumentItem = Omit<LegalDocumentItem, "children"> & {
  id: string;
  children?: KeyedText[];
};

type KeyedLegalDocumentArticle = Omit<
  LegalDocumentArticle,
  "items" | "paragraphs"
> & {
  id: string;
  paragraphs: KeyedText[];
  items: KeyedLegalDocumentItem[];
};

type KeyedLegalDocumentSection = Omit<LegalDocumentSection, "articles"> & {
  id: string;
  number: number;
  articles: KeyedLegalDocumentArticle[];
};

// 番号なしの箇条書きを描画する
const renderUnorderedList = (items: KeyedLegalDocumentItem[]) => (
  <ul className="list-disc space-y-2 pl-6">
    {items.map((item) => (
      <li
        key={item.id}
        className="text-base leading-8 text-slate-800 [overflow-wrap:anywhere]"
      >
        {item.text}
      </li>
    ))}
  </ul>
);

// 番号付きの項を描画する（ネストした箇条書きを含む）
const renderOrderedList = (items: KeyedLegalDocumentItem[]) => (
  <ol className="list-decimal space-y-2 pl-6">
    {items.map((item) => (
      <li
        key={item.id}
        className="text-base leading-8 text-slate-800 [overflow-wrap:anywhere]"
      >
        {item.text}

        {item.children ? (
          <ul className="list-disc space-y-2 pl-6 pt-2">
            {item.children.map((child) => (
              <li
                key={child.id}
                className="text-base leading-8 text-slate-800 [overflow-wrap:anywhere]"
              >
                {child.text}
              </li>
            ))}
          </ul>
        ) : null}
      </li>
    ))}
  </ol>
);

// 利用規約・プライバシーポリシーの本文。モーダルと専用ページで共通利用する。
// 章どうしの間隔は、呼び出し側の space-y で付ける。
export function LegalDocumentBody({
  content,
  headingLevel,
}: Readonly<LegalDocumentBodyProps>) {
  const SectionHeading = headingLevel === 2 ? "h2" : "h3";
  const ArticleHeading = headingLevel === 2 ? "h3" : "h4";

  // lint の noArrayIndexKey 対策として、静的な文面データに描画用IDを付与する
  const preamble = content.preamble.map((paragraph, index) => ({
    id: `preamble-${index}`,
    text: paragraph,
  }));

  const sections: KeyedLegalDocumentSection[] = content.sections.map(
    (section, sectionIndex) => ({
      ...section,
      id: `section-${sectionIndex}`,
      number: sectionIndex + 1,
      articles: section.articles.map((article, articleIndex) => ({
        ...article,
        id: `section-${sectionIndex}-article-${articleIndex}`,
        paragraphs: (article.paragraphs ?? []).map(
          (paragraph, paragraphIndex) => ({
            id: `section-${sectionIndex}-article-${articleIndex}-paragraph-${paragraphIndex}`,
            text: paragraph,
          }),
        ),
        items: (article.items ?? []).map((item, itemIndex) => ({
          ...item,
          id: `section-${sectionIndex}-article-${articleIndex}-item-${itemIndex}`,
          children: item.children?.map((child, childIndex) => ({
            id: `section-${sectionIndex}-article-${articleIndex}-item-${itemIndex}-child-${childIndex}`,
            text: child,
          })),
        })),
      })),
    }),
  );

  return (
    <>
      {preamble.map((paragraph) => (
        <p
          key={paragraph.id}
          className="text-base leading-8 text-slate-800 [overflow-wrap:anywhere]"
        >
          {paragraph.text}
        </p>
      ))}

      {sections.map((section) => (
        <section key={section.id} className="space-y-6">
          <SectionHeading className="text-2xl font-bold text-slate-950">
            {section.showHeadingNumber === false
              ? section.heading
              : `${section.number}. ${section.heading}`}
          </SectionHeading>

          {section.articles.map((article) => (
            <div key={article.id} className="space-y-4">
              {article.title ? (
                <ArticleHeading className="text-lg font-bold text-slate-900">
                  {article.title}
                </ArticleHeading>
              ) : null}

              {article.lead ? (
                <p className="text-base leading-8 text-slate-800 [overflow-wrap:anywhere]">
                  {article.lead}
                </p>
              ) : null}

              {article.paragraphs.map((paragraph) => (
                <p
                  key={paragraph.id}
                  className="text-base leading-8 text-slate-800 [overflow-wrap:anywhere]"
                >
                  {paragraph.text}
                </p>
              ))}

              {article.items.length > 0 &&
                (article.layout === "unordered"
                  ? renderUnorderedList(article.items)
                  : renderOrderedList(article.items))}
            </div>
          ))}
        </section>
      ))}
    </>
  );
}
