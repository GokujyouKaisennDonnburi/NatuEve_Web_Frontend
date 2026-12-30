import { ContactCtaLink } from "@/components/atoms/ContactCtaLink";
import { FaqMailLink } from "@/components/atoms/faq/FaqMailLink";
import { FaqSectionLayout } from "@/components/molecules/faq/FaqSectionLayout";

export function FaqContactSection() {
  return (
    <FaqSectionLayout title="解決しないときは">
      <div className="min-[1000px]:pt-5">
        <p className="text-pretty">
          解決しない場合は、お問い合わせページからご連絡ください。
          <br />
          返信先の入力欄がないため、返信が必要な場合は <FaqMailLink />{" "}
          へメールでお問い合わせください。
        </p>
        <ContactCtaLink className="mt-[22px]" />
      </div>
    </FaqSectionLayout>
  );
}
