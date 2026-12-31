import type { ReactNode } from "react";

type FaqCaseListProps = {
  cases: readonly { term: string; description: ReactNode }[];
};

// 「登録なしで申し込んだ場合」のように、場合ごとに分けた答え。
export function FaqCaseList({ cases }: Readonly<FaqCaseListProps>) {
  return (
    <dl className="grid gap-3.5">
      {cases.map(({ term, description }) => (
        <div key={term}>
          <dt className="font-bold text-(--brand-green-label)">{term}</dt>
          <dd>{description}</dd>
        </div>
      ))}
    </dl>
  );
}
