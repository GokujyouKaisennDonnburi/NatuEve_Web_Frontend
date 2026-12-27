import { LegalDocumentBody } from "@/components/molecules/LegalDocumentBody";
import { PageHeader } from "@/components/molecules/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { PRIVACY_DESCRIPTION } from "@/constants/config";
import { BACK_LINK_LABELS } from "@/constants/labels";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { PRIVACY_POLICY } from "@/constants/privacyPolicy";
import { ROUTES } from "@/constants/routes";
import { canonicalMetadata } from "@/utils/metadata";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: PAGE_TITLES.PRIVACY,
  description: PRIVACY_DESCRIPTION,
  ...canonicalMetadata(ROUTES.PRIVACY),
};

// プライバシーポリシーの公開ページ。Google Play に登録する URL（#550）。
export default function PrivacyPage() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-5 py-4 sm:py-6">
      <PageHeader
        title={PRIVACY_POLICY.title}
        backHref={ROUTES.EVENT_LIST}
        backLabel={BACK_LINK_LABELS.EVENT_LIST}
      />

      <Card className="border-slate-200 bg-white shadow-sm">
        <CardContent className="space-y-10 px-5 sm:px-10 sm:py-4">
          <LegalDocumentBody content={PRIVACY_POLICY} headingLevel={2} />
        </CardContent>
      </Card>
    </section>
  );
}
