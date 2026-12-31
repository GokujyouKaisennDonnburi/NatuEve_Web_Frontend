import type { ReactNode } from "react";

export type FaqCategory = {
  // 目次と、ほかの画面からのリンク（/faq#report など）で使う。
  id: string;
  title: string;
  // 答えにはリンクや小見出しが入るため、文字列ではなく ReactNode で持つ。
  items: readonly {
    question: string;
    answer: ReactNode;
    defaultOpen?: boolean;
  }[];
  // 質問の一覧の下に添える補足。
  note?: ReactNode;
};
