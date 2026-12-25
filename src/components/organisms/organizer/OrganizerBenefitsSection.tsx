import Image from "next/image";
import type { ReactNode } from "react";

import {
  ORGANIZER_H2_CLASS,
  ORGANIZER_H3_CLASS,
} from "@/components/atoms/organizer/organizerStyles";
import { OrganizerSection } from "@/components/molecules/organizer/OrganizerSection";
import { cn } from "@/lib/utils";

const SAMPLE_PARTICIPANTS = [
  { name: "もり まもる", count: 3 },
  { name: "かわせ みどり", count: 2 },
  { name: "さとやま はな", count: 4 },
] as const;

const SAMPLE_IMAGE_SIZES =
  "(min-width: 1240px) 363px, (min-width: 1000px) 33vw, 100vw";

// 3. なちゅいべに載せると
export function OrganizerBenefitsSection() {
  return (
    <OrganizerSection className="border-y border-[#E3E8DF] bg-[#FAFCFD] bg-[url('/images/bg_common_01.png')] bg-size-[900px_auto] bg-repeat">
      <h2 className={ORGANIZER_H2_CLASS}>なちゅいべに載せると</h2>
      <div className="mt-8 grid gap-10 min-[1000px]:mt-11 min-[1000px]:grid-cols-3 min-[1000px]:items-start min-[1000px]:gap-9">
        <Benefit
          timing="開催前"
          title="新しい人に見つけてもらえる"
          description="地域・タグ・開催日で探している人に、イベントを見てもらえます。"
        >
          <EventSample />
        </Benefit>
        <Benefit
          timing="当日まで"
          title="受付と連絡がまとまる"
          description="だれが何人で来るかが分かり、全員に一度に連絡できます。"
        >
          <ParticipantListSample />
        </Benefit>
        <Benefit
          timing="開催後"
          title="活動が記録として残る"
          description="活動レポートで、次に参加する人にも当日の雰囲気が伝わります。"
        >
          <ReportSample />
        </Benefit>
      </div>
      <p className="mt-5 text-[14px] text-slate-600">
        ※ 画面は見本です。イベントや人物は架空のものです。
      </p>
    </OrganizerSection>
  );
}

type BenefitProps = {
  timing: string;
  title: string;
  description: string;
  children: ReactNode;
};

function Benefit({
  timing,
  title,
  description,
  children,
}: Readonly<BenefitProps>) {
  return (
    <div>
      <span className="block text-[15px] font-bold text-(--brand-green-icon)">
        {timing}
      </span>
      <h3 className={ORGANIZER_H3_CLASS}>{title}</h3>
      <p className="mt-1 min-[1000px]:min-h-16">{description}</p>
      <div className="mt-[18px] overflow-hidden rounded-[14px] border border-[#CDD4C8] bg-white">
        {children}
      </div>
    </div>
  );
}

function EventSample() {
  return (
    <>
      <div className="relative">
        <Image
          src="/images/organizer/sample-event.webp"
          alt=""
          width={500}
          height={333}
          sizes={SAMPLE_IMAGE_SIZES}
          className="aspect-3/2 w-full object-cover"
        />
        <span className="absolute top-3 left-3 rounded-full bg-[#DCEBF9] px-3 py-0.5 text-[14px] font-bold text-sky-700">
          受付中
        </span>
      </div>
      <div className="px-4 pt-3.5 pb-4">
        <div className="flex items-center gap-3.5">
          <p className="shrink-0 border-r border-[#CDD4C8] pr-3.5 text-center text-[13px] leading-[18px]">
            <span className="text-[24px] leading-7 font-bold">6/27</span>
            <br />
            （日）
          </p>
          <p className="leading-normal font-bold">里山の生き物観察会</p>
        </div>
        <p className="mt-2 text-[14px] text-slate-600">
          なちゅ自然クラブ　兵庫県神戸市
        </p>
      </div>
    </>
  );
}

function ParticipantListSample() {
  return (
    <div className="p-[18px]">
      <p className="font-bold">参加者一覧</p>
      <div className="mt-2.5 flex gap-2.5">
        <SampleCount
          label="参加組数"
          value={6}
          unit="組"
          className="bg-[#EEF5DF] text-(--brand-green-icon)"
        />
        <SampleCount
          label="合計人数"
          value={14}
          unit="名"
          className="bg-[#DCEBF9] text-sky-700"
        />
      </div>
      <ul className="mt-2 divide-y divide-[#E3E8DF] text-[15px]">
        {SAMPLE_PARTICIPANTS.map((participant) => (
          <li
            key={participant.name}
            className="flex justify-between px-0.5 py-[9px]"
          >
            <span>{participant.name}</span>
            <span>{`${participant.count}名`}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type SampleCountProps = {
  label: string;
  value: number;
  unit: string;
  className: string;
};

function SampleCount({
  label,
  value,
  unit,
  className,
}: Readonly<SampleCountProps>) {
  return (
    <p
      className={cn(
        "flex-1 rounded-[10px] px-3 py-2 text-[14px] leading-normal font-bold",
        className,
      )}
    >
      {label}
      <br />
      <span className="text-[26px]">{value}</span> {unit}
    </p>
  );
}

function ReportSample() {
  return (
    <>
      <Image
        src="/images/organizer/sample-report.webp"
        alt=""
        width={500}
        height={333}
        sizes={SAMPLE_IMAGE_SIZES}
        className="aspect-3/2 w-full object-cover"
      />
      <div className="px-4 pt-3.5 pb-4">
        <span className="inline-block rounded-full bg-[#EEF5DF] px-3 py-px text-[14px] font-bold text-(--brand-green-icon)">
          活動レポート
        </span>
        <p className="mt-1.5 text-[15px] leading-[1.7]">
          14名で里山を歩き、クヌギの幹でカブトムシを見つけました。次は秋に開きます。
        </p>
      </div>
    </>
  );
}
