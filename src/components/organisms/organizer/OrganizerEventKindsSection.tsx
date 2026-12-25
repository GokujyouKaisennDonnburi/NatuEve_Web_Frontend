import Image from "next/image";

import { OrganizerContactLink } from "@/components/atoms/organizer/OrganizerContactLink";
import {
  OrganizerCheckIcon,
  OrganizerCrossIcon,
} from "@/components/atoms/organizer/OrganizerIcons";
import {
  ORGANIZER_H2_CLASS,
  ORGANIZER_H3_CLASS,
  ORGANIZER_LEAD_CLASS,
} from "@/components/atoms/organizer/organizerStyles";
import {
  ORGANIZER_SIDE_LAYOUT_CLASS,
  OrganizerSection,
} from "@/components/molecules/organizer/OrganizerSection";

const EVENT_KINDS = [
  { image: "kind-observation", name: "自然観察・生き物調査" },
  { image: "kind-fishing", name: "釣り大会・釣り教室" },
  { image: "kind-cleanup", name: "海・川・山の清掃" },
  { image: "kind-satoyama", name: "里山や森の保全" },
  { image: "kind-invasive", name: "外来種の駆除" },
  { image: "kind-workshop", name: "講座・ワークショップ" },
] as const;

const WELCOME_EVENTS = [
  "自然体験の有料ツアーや、生き物グッズの販売会など、営利のイベント",
  "自然や生き物を守る団体の紹介や、会員募集を兼ねたイベント",
  "少人数の観察会や、はじめて開く自然のイベント",
] as const;

const NOT_ALLOWED_EVENTS = [
  "自然や生き物とまったく関係のないイベント",
  "関係のない商品・サービスの宣伝や勧誘",
  "法令に反するもの",
] as const;

// 2. 載せられるイベント
export function OrganizerEventKindsSection() {
  return (
    <OrganizerSection innerClassName={ORGANIZER_SIDE_LAYOUT_CLASS}>
      <div>
        <h2 className={ORGANIZER_H2_CLASS}>載せられるイベント</h2>
        <p className={ORGANIZER_LEAD_CLASS}>
          自然や生き物につながるイベントなら個人でも団体でも投稿できます。
        </p>
      </div>
      <div>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 min-[700px]:grid-cols-3 min-[700px]:gap-x-5 min-[700px]:gap-y-6">
          {EVENT_KINDS.map((kind) => (
            <li key={kind.image}>
              <Image
                src={`/images/organizer/${kind.image}.webp`}
                alt=""
                width={500}
                height={333}
                sizes="(min-width: 1240px) 256px, (min-width: 700px) 33vw, 50vw"
                className="aspect-3/2 w-full rounded-[10px] object-cover"
              />
              <p className="mt-2 text-[15px] leading-normal font-bold min-[1000px]:text-[17px]">
                {kind.name}
              </p>
            </li>
          ))}
        </ul>
        <div className="mt-8 grid gap-[26px] border-t border-[#DDE3D8] pt-7 min-[700px]:grid-cols-2 min-[700px]:gap-10">
          <div>
            <h3 className={ORGANIZER_H3_CLASS}>こんなイベントも歓迎です</h3>
            <ul className="mt-2.5 grid gap-2">
              {WELCOME_EVENTS.map((text) => (
                <li key={text} className="flex gap-2.5">
                  <OrganizerCheckIcon />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={ORGANIZER_H3_CLASS}>載せられないもの</h3>
            <ul className="mt-2.5 grid gap-2">
              {NOT_ALLOWED_EVENTS.map((text) => (
                <li key={text} className="flex gap-2.5">
                  <OrganizerCrossIcon />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-6">
          載せてよいか迷ったら、
          <OrganizerContactLink />
          からご相談ください。
        </p>
      </div>
    </OrganizerSection>
  );
}
