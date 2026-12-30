import { FaqTextLink } from "@/components/atoms/faq/FaqTextLink";
import { CONTACT_EMAIL } from "@/constants/config";

// 文章の途中に置く、お問い合わせ用メールアドレスのリンク。
export function FaqMailLink() {
  return (
    <FaqTextLink href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</FaqTextLink>
  );
}
