import { ABOUT_CATEGORY } from "@/components/organisms/faq/faqCategories/aboutCategory";
import { ACCOUNT_CATEGORY } from "@/components/organisms/faq/faqCategories/accountCategory";
import { JOIN_CATEGORY } from "@/components/organisms/faq/faqCategories/joinCategory";
import { NATURE_CATEGORY } from "@/components/organisms/faq/faqCategories/natureCategory";
import { POST_CATEGORY } from "@/components/organisms/faq/faqCategories/postCategory";
import { REPORT_CATEGORY } from "@/components/organisms/faq/faqCategories/reportCategory";
import { SECURITY_CATEGORY } from "@/components/organisms/faq/faqCategories/securityCategory";
import type { FaqCategory } from "@/components/organisms/faq/faqCategories/types";

// /faq の本文データ。答えにリンクなどの部品を含むため、constants ではなくここに置く。
// 目次と本文は、この順に並べる。
export const FAQ_CATEGORIES: readonly FaqCategory[] = [
  ABOUT_CATEGORY,
  JOIN_CATEGORY,
  NATURE_CATEGORY,
  POST_CATEGORY,
  REPORT_CATEGORY,
  ACCOUNT_CATEGORY,
  SECURITY_CATEGORY,
];
