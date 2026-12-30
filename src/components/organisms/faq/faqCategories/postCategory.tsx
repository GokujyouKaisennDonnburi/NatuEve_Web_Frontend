import { FaqTextLink } from "@/components/atoms/faq/FaqTextLink";
import type { FaqCategory } from "@/components/organisms/faq/faqCategories/types";
import { ROUTES } from "@/constants/routes";

export const POST_CATEGORY: FaqCategory = {
  id: "post",
  title: "イベントの掲載",
  items: [
    {
      question: "どんなイベントを載せられますか？",
      answer: (
        <>
          <p>
            自然や生き物に関わるイベントなら、個人でも団体でも載せられます。
            <br />
            有料のツアーなど、営利のイベントも歓迎です。
            <br />
            自然や生き物とまったく関係のないイベントや、法令に反する内容は載せられません。
          </p>
          <p>
            <FaqTextLink href={ROUTES.ORGANIZER}>
              載せられるイベントの例を見る
            </FaqTextLink>
          </p>
        </>
      ),
    },
    {
      question: "代わりに投稿してもらえますか？",
      answer: (
        <p>
          運営が代わりに投稿することはできません。
          <br />
          Googleアカウントがあれば、どなたでも投稿できます。
        </p>
      ),
    },
    {
      question: "投稿後に内容を変えられますか？",
      answer: (
        <>
          <p>
            現在は編集できません。
            <br />
            なちゅいべで申し込みを受け付けた場合は、「全体連絡」を使って、参加者全員に変更をメールで伝えられます。
          </p>
          <p>
            内容を直すつもりで「削除」を選ぶとイベントが中止になり、申し込みがある場合は参加者にも中止の連絡が届くのでご注意ください。
          </p>
        </>
      ),
    },
    {
      question: "開催を中止するときは？",
      answer: (
        <p>
          イベントページにある主催者メニューの「削除」から中止にできます。
          <br />
          申し込みがある場合は、参加者に送る連絡の件名と本文を入力してから中止します。
          <br />
          削除は元に戻せません。
        </p>
      ),
    },
    {
      question: "問題のある投稿を見つけたら？",
      answer: (
        <p>
          <FaqTextLink href={ROUTES.CONTACT}>お問い合わせページ</FaqTextLink>
          から、投稿のURLと気になった点をお知らせください。
          <br />
          禁止している投稿は、
          <FaqTextLink href={ROUTES.GUIDELINE}>投稿ガイドライン</FaqTextLink>
          にまとめています。
        </p>
      ),
    },
  ],
  note: (
    <>
      投稿の流れや準備するもの、他の申し込みサイトとの併用、参加費用の集金については、「
      <FaqTextLink href={ROUTES.ORGANIZER}>主催者の方へ</FaqTextLink>
      」のページにまとめています。
    </>
  ),
};
