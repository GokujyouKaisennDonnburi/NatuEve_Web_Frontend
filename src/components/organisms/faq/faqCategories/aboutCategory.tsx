import { FaqTextLink } from "@/components/atoms/faq/FaqTextLink";
import type { FaqCategory } from "@/components/organisms/faq/faqCategories/types";
import { ROUTES } from "@/constants/routes";

export const ABOUT_CATEGORY: FaqCategory = {
  id: "about",
  title: "なちゅいべについて",
  items: [
    {
      question: "利用にお金はかかりますか？",
      defaultOpen: true,
      answer: (
        <p>
          かかりません。イベントを探すのも、申し込むのも、載せるのも無料です。
          <br />
          イベントの参加費用は、それぞれのイベントページで確かめてください。
        </p>
      ),
    },
    {
      question: "登録しないと使えませんか？",
      answer: (
        <p>
          登録なしでも、イベントを探して申し込めます。
          <br />
          イベントの投稿や、サイト上での申し込みの取り消しには、Googleアカウントでのサインインが必要です。
        </p>
      ),
    },
    {
      question: "スマートフォンのアプリはありますか？",
      answer: (
        <>
          <p>
            アプリストアでの配信は行っていません。
            <br />
            ブラウザからホーム画面に追加すると、アプリのようにアイコンから開けます。
          </p>
          <p>
            <FaqTextLink href={ROUTES.GUIDE_SMARTPHONE}>
              ホーム画面に追加する方法
            </FaqTextLink>
          </p>
        </>
      ),
    },
    {
      question: "イベントは運営が開いているのですか？",
      answer: (
        <>
          <p>
            いいえ。
            <br />
            イベントを開くのは、それぞれの主催者です。
            <br />
            当日の内容や持ち物について分からないことは、イベントの説明にある連絡先へお問い合わせください。
          </p>
          <p>
            なちゅいべは、NatuPortalが運営しています。
            <FaqTextLink href={ROUTES.ABOUT_TEAM}>運営団体について</FaqTextLink>
          </p>
        </>
      ),
    },
  ],
};
