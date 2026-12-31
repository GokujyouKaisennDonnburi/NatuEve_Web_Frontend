import type { FaqCategory } from "@/components/organisms/faq/faqCategories/types";
import { FAQ_REPORT_SECTION_ID } from "@/constants/routes";

export const REPORT_CATEGORY: FaqCategory = {
  id: FAQ_REPORT_SECTION_ID,
  title: "活動レポート",
  items: [
    {
      question: "活動レポートとは何ですか？",
      answer: (
        <p>
          イベントの開催後に、主催者が当日の様子や活動の成果を、写真や文章で報告するものです。
          <br />
          配った資料や記録のPDFを載せることもできます。
          <br />
          参加していない人も読めます。
        </p>
      ),
    },
    {
      question: "活動レポートは、どこで読めますか？",
      answer: (
        <p>
          イベントページの「活動レポート」から読めます。
          <br />
          レポートがあるイベントには、イベント一覧で「活動レポートあり」と表示されます。
        </p>
      ),
    },
    {
      question: "活動レポートは、だれが書けますか？",
      answer: (
        <p>
          そのイベントの主催者だけが書けます。
          <br />
          投稿できるのは、1つのイベントにつき1つまでです。
          <br />
          投稿したあとは編集も削除もできないので、プレビューで確かめてから投稿してください。
          <br />
          書くかどうかは主催者が決めるため、レポートが載らないイベントもあります。
        </p>
      ),
    },
  ],
};
