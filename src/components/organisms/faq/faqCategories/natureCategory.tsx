import { FaqTextLink } from "@/components/atoms/faq/FaqTextLink";
import type { FaqCategory } from "@/components/organisms/faq/faqCategories/types";

export const NATURE_CATEGORY: FaqCategory = {
  id: "nature",
  title: "生き物を守るために",
  items: [
    {
      question: "見つけた生き物を、持ち帰ってもいいですか？",
      answer: (
        <>
          <p>
            まず、主催者に確かめてください。
            <br />
            場所や生き物によっては、捕獲や採取自体が禁止されています。
          </p>
          <p>
            ブラックバスやブルーギルなどの特定外来生物は、生きたまま持ち帰ることが法律で原則禁止されています。
            <br />
            アカミミガメとアメリカザリガニは家で飼うことはできますが、野外に放すことは禁止されています。
            <br />
            持ち帰りが認められていて、最後まで飼える場合だけにしてください。
          </p>
          <p>
            <FaqTextLink href="https://www.env.go.jp/nature/intro/1law/regulation.html">
              環境省の説明を見る
            </FaqTextLink>
            <br />
            <FaqTextLink href="https://www.env.go.jp/nature/intro/2outline/regulation/kisei.html">
              アカミミガメとアメリカザリガニの説明を見る（環境省）
            </FaqTextLink>
          </p>
        </>
      ),
    },
    {
      question: "くわしい開催場所が書かれていないのはなぜですか？",
      answer: (
        <p>
          希少な生き物が捕獲や採取をされたり、すみかが荒らされたりするのを防ぐため、市区町村までしか載せていないイベントがあります。
          <br />
          くわしい集合場所は、申し込んだあとに主催者から届く案内などで確かめてください。
        </p>
      ),
    },
  ],
};
