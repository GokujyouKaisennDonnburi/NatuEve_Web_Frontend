import Image from "next/image";
import type { ReactNode } from "react";

import { OrganizerArrowText } from "@/components/atoms/organizer/OrganizerArrowText";
import {
  ORGANIZER_FOCUS_CLASS,
  ORGANIZER_H2_CLASS,
  ORGANIZER_H3_CLASS,
  ORGANIZER_LEAD_CLASS,
  ORGANIZER_SIDE_LAYOUT_CLASS,
} from "@/components/atoms/organizer/organizerStyles";
import { OrganizerSection } from "@/components/molecules/organizer/OrganizerSection";
import { OrganizerShortVideoLink } from "@/components/molecules/organizer/OrganizerShortVideoLink";
import { ORGANIZER_PAGE_VIDEOS } from "@/constants/config";
import { cn } from "@/lib/utils";

const EVENT_POST_SCREEN_FIELDS = [
  { label: "イベントタイトル", boxClassName: "h-[18px] bg-white" },
  { label: "開催日時", boxClassName: "h-[18px] bg-white" },
  { label: "イベント画像", boxClassName: "h-9 bg-[#EEF5DF]" },
  { label: "イベント概要", boxClassName: "h-[30px] bg-white" },
] as const;

const REPORT_POST_SCREEN_FIELDS = [
  { label: "活動した記録", boxClassName: "h-10 bg-white" },
  { label: "活動している画像", boxClassName: "h-[50px] bg-[#EEF5DF]" },
  { label: "資料PDF", boxClassName: "h-6 bg-white" },
] as const;

// 4. 投稿の流れ
export function OrganizerFlowSection() {
  return (
    <OrganizerSection innerClassName={ORGANIZER_SIDE_LAYOUT_CLASS}>
      <div>
        <h2 className={ORGANIZER_H2_CLASS}>投稿の流れ</h2>
        <p className={ORGANIZER_LEAD_CLASS}>
          サインインから活動レポートまで、4つの手順です。
        </p>
        <Image
          src="/images/organizer/flow-desk.webp"
          alt=""
          width={500}
          height={333}
          sizes="350px"
          className="mt-[22px] h-auto w-full max-w-[350px] rounded-xl"
        />
        <p className="mt-3.5">
          <a
            href={ORGANIZER_PAGE_VIDEOS.playlist}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex min-h-12 items-center font-bold text-(--brand-green-icon) underline",
              ORGANIZER_FOCUS_CLASS,
            )}
          >
            <OrganizerArrowText>使い方の動画をまとめて見る</OrganizerArrowText>
          </a>
        </p>
      </div>
      <ol>
        <FlowStep number={1} title="サインインする">
          Googleアカウントがあれば、すぐに始められます。新しいパスワードは要りません。
        </FlowStep>
        <FlowStep
          number={2}
          title="イベントを投稿する"
          video={
            <OrganizerShortVideoLink
              href={ORGANIZER_PAGE_VIDEOS.eventPost}
              title="投稿画面の使い方"
              screenFields={EVENT_POST_SCREEN_FIELDS}
            />
          }
        >
          日時・場所・参加費用・内容などを入力します。プレビューで見え方を確かめてから、公開してください。
        </FlowStep>
        <FlowStep number={3} title="申し込みを受け付ける">
          なちゅいべの中で受け付けられます。今お使いの申し込みフォームがあれば、そのURLも設定できます。
          <span className="mt-2 block text-[14px] leading-[1.75] text-slate-600">
            ※
            なちゅいべで受け付けた場合は、集合場所の案内や内容の変更を「全体連絡」で参加者全員にメールで伝えられます。
          </span>
        </FlowStep>
        <FlowStep
          number={4}
          title="活動レポートを残す"
          video={
            <OrganizerShortVideoLink
              href={ORGANIZER_PAGE_VIDEOS.reportPost}
              title="レポート画面の使い方"
              screenFields={REPORT_POST_SCREEN_FIELDS}
            />
          }
        >
          写真と文章で、当日の様子を伝えます。
        </FlowStep>
      </ol>
    </OrganizerSection>
  );
}

type FlowStepProps = {
  number: number;
  title: string;
  children: ReactNode;
  video?: ReactNode;
};

// 番号どうしをつなぐ縦線は、最後の手順を除いて before 疑似要素で引く。
function FlowStep({ number, title, children, video }: Readonly<FlowStepProps>) {
  return (
    <li className="relative grid grid-cols-[42px_minmax(0,1fr)] gap-x-[18px] pb-[34px] not-last:before:absolute not-last:before:top-[42px] not-last:before:bottom-0 not-last:before:left-5 not-last:before:w-0.5 not-last:before:bg-[#C6DDA3] last:pb-0 min-[1000px]:grid-cols-[48px_minmax(0,1fr)_270px] min-[1000px]:gap-x-6 min-[1000px]:not-last:pb-12 min-[1000px]:not-last:before:top-12 min-[1000px]:not-last:before:left-[23px]">
      <span className="flex size-[42px] items-center justify-center rounded-full bg-[#315E26] text-[19px] font-bold text-white min-[1000px]:size-12 min-[1000px]:text-[21px]">
        {number}
      </span>
      <div className="pt-[5px] min-[1000px]:pt-[7px]">
        <h3 className={ORGANIZER_H3_CLASS}>{title}</h3>
        <p className="mt-1">{children}</p>
      </div>
      {video ? (
        <div className="col-start-2 mt-4 min-[1000px]:col-start-3 min-[1000px]:mt-0">
          {video}
        </div>
      ) : null}
    </li>
  );
}
