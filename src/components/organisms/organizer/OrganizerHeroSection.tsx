import Image from "next/image";

import { OrganizerCtaLink } from "@/components/atoms/organizer/OrganizerCtaLink";
import { OrganizerPlayIcon } from "@/components/atoms/organizer/OrganizerIcons";
import { ORGANIZER_FOCUS_CLASS } from "@/components/atoms/organizer/organizerStyles";
import { ORGANIZER_PAGE_VIDEOS } from "@/constants/config";
import { cn } from "@/lib/utils";

// 1. トップ
export function OrganizerHeroSection() {
  return (
    <section className="overflow-hidden bg-[#EEF5DF]">
      <div className="px-5 pt-9 min-[1000px]:mx-auto min-[1000px]:grid min-[1000px]:max-w-[1480px] min-[1000px]:grid-cols-[minmax(0,41fr)_minmax(0,59fr)] min-[1000px]:items-center min-[1000px]:gap-6 min-[1000px]:pt-0 min-[1000px]:pr-0 min-[1000px]:pl-10">
        <div className="min-[1000px]:py-12">
          <p className="font-bold text-(--brand-green-icon)">主催者の方へ</p>
          <h1 className="mt-2 text-[30px] leading-[46px] font-bold min-[1000px]:text-[clamp(34px,3.4vw,50px)] min-[1000px]:leading-normal">
            あなたのイベントを、
            <br />
            自然が好きなみんなへ。
          </h1>
          <p className="mt-4 max-w-[500px]">
            なちゅいべは、自然・生き物のイベントが集まるサイトです。観察会や釣り大会、清掃、保全活動などを無料で掲載できます。
          </p>
          <div className="mt-[26px] flex flex-wrap items-center gap-x-6 gap-y-3">
            <OrganizerCtaLink />
            <a
              href={ORGANIZER_PAGE_VIDEOS.overview}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex min-h-12 items-center gap-2.5 font-bold text-(--brand-green-icon) hover:underline",
                ORGANIZER_FOCUS_CLASS,
              )}
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-[#315E26] text-white">
                <OrganizerPlayIcon className="size-[18px]" />
              </span>
              動画で概要を見る
            </a>
          </div>
        </div>
        <Image
          src="/images/organizer/hero.webp"
          alt="観察会の主催者が、参加者にススキの草むらを案内している様子"
          width={1525}
          height={765}
          sizes="(min-width: 1480px) 836px, (min-width: 1000px) 59vw, 100vw"
          preload
          className="-mx-5 mt-7 h-auto w-[calc(100%+40px)] max-w-none min-[1000px]:mx-0 min-[1000px]:mt-14 min-[1000px]:mb-7 min-[1000px]:w-full min-[1000px]:mask-[linear-gradient(90deg,transparent,#000_6%)]"
        />
      </div>
    </section>
  );
}
