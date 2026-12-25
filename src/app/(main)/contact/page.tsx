import { PageHeader } from "@/components/molecules/PageHeader";
import { ContactForm } from "@/components/organisms/contact/ContactForm";
import { Card, CardContent } from "@/components/ui/card";
import { BACK_LINK_LABELS } from "@/constants/labels";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { ROUTES } from "@/constants/routes";
import { canonicalMetadata } from "@/utils/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: PAGE_TITLES.CONTACT,
  ...canonicalMetadata(ROUTES.CONTACT),
};

// お問い合わせページ。フォームの送信は ContactForm が API（POST /api/v1/contact）へ行う。
export default function ContactPage() {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-5 py-4 sm:py-6">
      <PageHeader
        title="お問い合わせ"
        backHref={ROUTES.EVENT_LIST}
        backLabel={BACK_LINK_LABELS.EVENT_LIST}
      />

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardContent className="space-y-5 px-4 py-6 sm:px-6 sm:py-8">
          <p className="text-sm leading-relaxed text-slate-700">
            なちゅいべに関するご意見・不具合の報告などを受け付けています。内容を選択のうえ、ご連絡ください。
          </p>

          <ContactForm />
        </CardContent>
      </Card>
    </section>
  );
}
