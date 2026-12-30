import { FaqMailLink } from "@/components/atoms/faq/FaqMailLink";
import { FaqTextLink } from "@/components/atoms/faq/FaqTextLink";
import type { FaqCategory } from "@/components/organisms/faq/faqCategories/types";
import { ROUTES } from "@/constants/routes";

export const SECURITY_CATEGORY: FaqCategory = {
  id: "security",
  title: "セキュリティ・不具合",
  items: [
    {
      question: "セキュリティ対策は、どのように行っていますか？",
      answer: (
        <p>
          複数の検査ツールを使って、サイトに弱点がないかを確かめ、見つかった問題を直しています。
          <br />
          開発も続けており、新しい問題にもできるだけ早く対応しています。
        </p>
      ),
    },
    {
      question: "Googleのパスワードは、なちゅいべに知られますか？",
      answer: (
        <p>
          知られません。パスワードはGoogleの画面で入力するため、なちゅいべが受け取ったり、保存したりすることはありません。
          <br />
          Googleから受け取るのは、名前、メールアドレス、プロフィール画像と、アカウントを見分けるためのIDです。
        </p>
      ),
    },
    {
      question: "入力した情報は、どのように守られていますか？",
      answer: (
        <>
          <p>
            当サイトとの通信は暗号化しています。
            <br />
            参加者の名前とメールアドレスは、そのイベントの主催者以外の利用者には見えないように制限しています。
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
      question: "クレジットカードの番号を入力することはありますか？",
      answer: (
        <p>
          なちゅいべで入力することはありません。
          <br />
          なちゅいべを名乗る画面やメールで、カード番号やパスワードを求められても、入力しないでください。
          <br />
          外部サイトで申し込むイベントでは、そのサイトの案内を確かめてください。
        </p>
      ),
    },
    {
      question: "載せた写真から、撮影した場所が知られませんか？",
      answer: (
        <p>
          イベントや活動レポートに載せた写真は、保存するときに位置情報などの撮影データを取り除いています。
          <br />
          ただし、写っている看板や風景から場所が分かることはあります。
          <br />
          希少な生き物の写真は、載せる前に背景も確かめてください。
        </p>
      ),
    },
    {
      question: "申し込んでいないのに、確認メールが届きました",
      answer: (
        <p>
          ほかの人が、メールアドレスを間違えて入力した可能性があります。
          <br />
          リンク先で確定しなければ、申し込みは成立しません。
          <br />
          何もせず、メールを削除してください。
        </p>
      ),
    },
    {
      question:
        "セキュリティの問題を見つけたときは、どこに連絡すればいいですか？",
      answer: (
        <p>
          情報が漏れるおそれがあるなど、セキュリティに関わる問題を見つけたときは、SNSなどで公開する前に{" "}
          <FaqMailLink /> へメールでお知らせください。
          <br />
          問題の内容、該当ページのURL、気づいたときの操作手順などを書いていただけると、確認しやすくなります。
          <br />
          ※画面が崩れる・ボタンが動かないなど、セキュリティに関わらない不具合は、
          <FaqTextLink href={ROUTES.CONTACT}>お問い合わせページ</FaqTextLink>
          からお知らせください。
        </p>
      ),
    },
    {
      question: "サイトの不具合を見つけたときは？",
      answer: (
        <p>
          画面が崩れている、ボタンが動かないなどの不具合は、
          <FaqTextLink href={ROUTES.CONTACT}>お問い合わせページ</FaqTextLink>
          からお知らせください。
          <br />
          該当ページのURL、お使いの端末やブラウザ、不具合が起きたときの操作を添えていただけると助かります。
          <br />
          返信が必要な場合は、
          <FaqMailLink /> へメールでご連絡ください。
        </p>
      ),
    },
  ],
};
