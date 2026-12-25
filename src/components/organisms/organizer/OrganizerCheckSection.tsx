import Link from "next/link";

import { OrganizerArrowText } from "@/components/atoms/organizer/OrganizerArrowText";
import {
  OrganizerBadMark,
  OrganizerGoodMark,
} from "@/components/atoms/organizer/OrganizerIcons";
import {
  ORGANIZER_FOCUS_CLASS,
  ORGANIZER_H2_CLASS,
  ORGANIZER_H3_CLASS,
  ORGANIZER_LEAD_CLASS,
  ORGANIZER_PILL_CLASS,
} from "@/components/atoms/organizer/organizerStyles";
import { OrganizerSection } from "@/components/molecules/organizer/OrganizerSection";
import { GUIDELINE_CHECKLIST_SECTION_ID, ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

const GOOD_LABEL = "よい例";
const BAD_LABEL = "避けたい例";

const CHECK_ITEMS = [
  {
    title: "日時・場所・参加費用",
    note: "公開したあとは、編集できません。",
    good: "プレビューで確かめてから公開",
    bad: "あとで直すつもりで公開",
  },
  {
    title: "写っている人",
    note: "未成年の方の写真は、特に慎重に。",
    good: "了承をもらった写真",
    bad: "了承なしに載せた写真",
  },
  {
    title: "写真や資料",
    note: "他の人の作品は、許可をもらってから。",
    good: "自分たちで撮った写真",
    bad: "ネットで見つけた画像の無断使用",
  },
  {
    title: "個人情報",
    note: "参加者の情報は、そのイベントの運営だけに。",
    good: "公開してよい連絡先",
    bad: "名簿や電話番号の写り込み",
  },
  {
    title: "希少な生き物の場所",
    note: "くわしい集合場所は、なちゅいべで受け付けた参加者への「全体連絡」で。",
    good: "「兵庫県神戸市」まで",
    bad: "「○○池の北側の湿地」",
  },
  {
    title: "外来種の駆除",
    note: "捕まえたあとの扱いも、説明に書きましょう。",
    good: "生きたまま持ち運ばないと書く",
    bad: "扱いを書かずに募集する",
  },
] as const;

// PC で見出し行と各行の列幅をそろえる。
const COLUMNS_CLASS =
  "min-[1000px]:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_minmax(0,1fr)] min-[1000px]:items-center min-[1000px]:gap-8";

const ANSWER_CLASS = "flex items-start gap-2.5 leading-[1.7]";

// 6. 投稿する前に確かめること
export function OrganizerCheckSection() {
  return (
    <OrganizerSection>
      <h2 className={ORGANIZER_H2_CLASS}>投稿する前に確かめること</h2>
      <p className={ORGANIZER_LEAD_CLASS}>
        投稿ガイドラインの大事なところを、短くまとめました。
      </p>
      {/* 各行の印に読み上げ用の名前があるため、見出し行は読み上げない。 */}
      <div
        aria-hidden="true"
        className={cn(
          "mt-8 hidden pb-3 text-[15px] font-bold text-slate-600 min-[1000px]:grid",
          COLUMNS_CLASS,
        )}
      >
        <span>確かめること</span>
        <span>{GOOD_LABEL}</span>
        <span>{BAD_LABEL}</span>
      </div>
      <div className="mt-6 border-b border-[#DDE3D8] min-[1000px]:mt-0">
        {CHECK_ITEMS.map((item) => (
          <div
            key={item.title}
            className={cn(
              "grid gap-2 border-t border-[#DDE3D8] py-[22px]",
              COLUMNS_CLASS,
            )}
          >
            <div>
              <h3 className={ORGANIZER_H3_CLASS}>{item.title}</h3>
              <p className="text-[15px] text-slate-600">{item.note}</p>
            </div>
            <p className={ANSWER_CLASS}>
              <OrganizerGoodMark label={GOOD_LABEL} />
              <span>{item.good}</span>
            </p>
            <p className={ANSWER_CLASS}>
              <OrganizerBadMark label={BAD_LABEL} />
              <span>{item.bad}</span>
            </p>
          </div>
        ))}
      </div>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link
          href={ROUTES.GUIDELINE}
          className={cn(
            ORGANIZER_PILL_CLASS,
            "min-h-[52px] hover:underline",
            ORGANIZER_FOCUS_CLASS,
          )}
        >
          <OrganizerArrowText>投稿ガイドラインを読む</OrganizerArrowText>
        </Link>
        <Link
          href={`${ROUTES.GUIDELINE}#${GUIDELINE_CHECKLIST_SECTION_ID}`}
          className={cn(
            ORGANIZER_PILL_CLASS,
            "min-h-[52px] hover:underline",
            ORGANIZER_FOCUS_CLASS,
          )}
        >
          <OrganizerArrowText>投稿前チェックリスト</OrganizerArrowText>
        </Link>
      </div>
    </OrganizerSection>
  );
}
