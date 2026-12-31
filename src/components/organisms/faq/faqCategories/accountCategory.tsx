import { FaqMailLink } from "@/components/atoms/faq/FaqMailLink";
import { FaqTextLink } from "@/components/atoms/faq/FaqTextLink";
import type { FaqCategory } from "@/components/organisms/faq/faqCategories/types";
import { ROUTES } from "@/constants/routes";

export const ACCOUNT_CATEGORY: FaqCategory = {
  id: "account",
  title: "個人情報とアカウント",
  items: [
    {
      question: "申し込みで入力した名前やメールアドレスは、だれに見えますか？",
      answer: (
        <>
          <p>
            そのイベントの主催者が、参加者の確認や連絡のために見ることができます。
            <br />
            メールアドレスは、ほかの利用者には見えません。
          </p>
          <p>
            サインインして申し込んだ場合は、開催が終わると、プロフィールの「参加済みイベント」にそのイベントが表示されます。
            <br />
            プロフィールはだれでも見られるため、表示される名前と、参加したことがほかの人にも分かります。
          </p>
          <p>
            <FaqTextLink href={ROUTES.PRIVACY}>
              プライバシーポリシー
            </FaqTextLink>
          </p>
        </>
      ),
    },
    {
      question: "表示される名前は変えられますか？",
      answer: (
        <p>
          変えられます。はじめはGoogleアカウントの名前が表示されますが、マイページでいつでも変更できます。
          <br />
          本名を出したくない場合は、ニックネームにしてください。
          <br />
          サインインして申し込むと、主催者にもこの名前が伝わります。
          <br />
          変更していなければ、Googleアカウントの名前です。
        </p>
      ),
    },
    {
      question: "プロフィールでは、何が公開されますか？",
      answer: (
        <>
          <ul className="list-disc pl-[1.3em] marker:text-(--brand-green-text)">
            <li>名前（変更できます）</li>
            <li>プロフィール画像</li>
            <li>自己紹介（変更できます）</li>
            <li>主催したイベント</li>
            <li>参加したイベント（開催が終わったもの）</li>
            <li>利用を始めた年</li>
          </ul>
          <p>
            サインインしていない人にも見えます。
            <br />
            公開するかどうかを選ぶことは、現在はできません。
            <br />
            メールアドレスと、申し込み中のイベントは公開されません。
          </p>
        </>
      ),
    },
    {
      question: "アカウントを削除したいときは？",
      answer: (
        <>
          <p>
            サインインに使っているメールアドレスから、
            <FaqMailLink /> へご連絡ください。
          </p>
          <p>
            削除すると、名前は「退会したユーザー」と表示され、プロフィール画像、自己紹介、メールアドレスは消えます。
            <br />
            開催前のイベントへの申し込みは取り消されます。
          </p>
          <p>
            投稿したイベントと活動レポートは残ります。
            <br />
            同じGoogleアカウントでもう一度サインインしても新しいアカウントになるため、削除前に投稿したイベントは管理できません。
            <br />
            主催する開催前のイベントがあるときは、先に中止にしてください。
          </p>
        </>
      ),
    },
  ],
};
