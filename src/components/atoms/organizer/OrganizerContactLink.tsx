import { OrganizerTextLink } from "@/components/atoms/organizer/OrganizerTextLink";
import { ROUTES } from "@/constants/routes";

// 文章の途中に置く、お問い合わせへのリンク。
export function OrganizerContactLink() {
  return (
    <OrganizerTextLink href={ROUTES.CONTACT}>お問い合わせ</OrganizerTextLink>
  );
}
