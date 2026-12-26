"use client";

import {
  EVENT_LIST_HERO_AUTOPLAY_INTERVAL,
  EVENT_LIST_HERO_SLIDES,
} from "@/constants/eventListHero";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CirclePlay,
  Pause,
  Play,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { preload } from "react-dom";

// globals.css の hero-wide バリアント(min-width: 560px)と同じ境界。変更時は両方を更新すること。
const HERO_WIDE_MEDIA = "(min-width: 560px)";

const FOCUS_OUTLINE_CLASS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5F8530]";

// スライド全体のリンク。下端は検索の行が入力欄の高さの半分だけ重なるため、フォーカスの枠が隠れないよう手前で止める。
const SLIDE_LINK_CLASS =
  "absolute inset-x-0 top-0 bottom-[calc(var(--search-bar-height)/2)] z-10 focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#5F8530]";

const SECONDARY_LINK_CLASS = `inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-[#CDD4C8] bg-white pr-4 pl-[13px] text-[14px] font-bold text-[#272E24] transition-colors hover:bg-[#F8FAF6] ${FOCUS_OUTLINE_CLASS}`;

// 左右の矢印。上からの位置は、スマホ・タブレットで黄色のボタンの左右に並ぶ値にしている。
const ARROW_BUTTON_CLASS = `absolute top-[133px] z-30 flex size-11 items-center justify-center rounded-full border border-[#CDD4C8] bg-white shadow-sm sm:top-[132px] sm:size-12 desktop:top-[124px] desktop:size-16 ${FOCUS_OUTLINE_CLASS}`;

const ARROW_ICON_CLASS = "size-6 desktop:size-7";

export function EventListHero() {
  // スライド切替時に画像の読み込みを待たせないため、全スライドの画像を事前読み込みする。
  // media を渡すため、表示幅で使う側の画像だけが読み込まれる。
  // モバイル側は hero-wide バリアントの否定を渡し、境界をまたいでも読み漏らさない。
  for (const slide of EVENT_LIST_HERO_SLIDES) {
    if (slide.backgroundImageDesktop) {
      preload(slide.backgroundImageDesktop, {
        as: "image",
        media: HERO_WIDE_MEDIA,
      });
    }
    if (slide.backgroundImageMobile) {
      preload(slide.backgroundImageMobile, {
        as: "image",
        media: `not ${HERO_WIDE_MEDIA}`,
      });
    }
  }

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const prefersReducedMotion = useMediaQuery(
    "(prefers-reduced-motion: reduce)",
  );
  const isAutoplaySuspended =
    isPaused || isHovered || isFocused || prefersReducedMotion;

  const activeSlide = EVENT_LIST_HERO_SLIDES[activeIndex];

  const showPrevious = useCallback(() => {
    setActiveIndex(
      (current) =>
        (current - 1 + EVENT_LIST_HERO_SLIDES.length) %
        EVENT_LIST_HERO_SLIDES.length,
    );
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((current) => (current + 1) % EVENT_LIST_HERO_SLIDES.length);
  }, []);

  // ホバー・フォーカス・手動停止・OS設定に応じて自動切り替えを制御する。
  useEffect(() => {
    if (isAutoplaySuspended) {
      return;
    }

    const timer = window.setInterval(
      showNext,
      EVENT_LIST_HERO_AUTOPLAY_INTERVAL,
    );

    return () => {
      window.clearInterval(timer);
    };
  }, [isAutoplaySuspended, showNext]);

  return (
    <section
      aria-label="参加者・主催者向けのご案内"
      aria-roledescription="カルーセル"
      className="relative isolate overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
    >
      {/* 背景。下端をぼかしてページの背景につなげる。文字やボタンにかからないよう、この層だけにマスクを付ける。
          hero-wide バリアント(globals.css、幅560px以上)で PC 用(横長)・モバイル用(縦長)を出し分ける。
          JS を介さないため最初の描画から正しい画像が出る。未設定の画面幅では backgroundColor が見える。 */}
      <div
        aria-hidden="true"
        className="absolute inset-0 [mask-image:linear-gradient(#000_88%,transparent)]"
        style={{ backgroundColor: activeSlide.backgroundColor }}
      >
        {activeSlide.backgroundImageDesktop && (
          <div
            className="absolute inset-0 hidden bg-cover hero-wide:block"
            style={{
              backgroundImage: `url("${activeSlide.backgroundImageDesktop}")`,
              backgroundPosition: `50% ${activeSlide.backgroundPositionYDesktop}`,
            }}
          />
        )}

        {activeSlide.backgroundImageMobile && (
          <div
            className="absolute inset-0 bg-[length:100%_auto] bg-bottom bg-no-repeat hero-wide:hidden"
            style={{
              backgroundImage: `url("${activeSlide.backgroundImageMobile}")`,
            }}
          />
        )}
      </div>

      {/* スライド全体のリンク。個別ボタンや操作ボタンとは重ねない。 */}
      {activeSlide.primaryHref.startsWith("#") ? (
        <a
          href={activeSlide.primaryHref}
          aria-label="イベント一覧を見る"
          className={SLIDE_LINK_CLASS}
        >
          <span className="sr-only">イベント一覧を見る</span>
        </a>
      ) : (
        <Link
          href={activeSlide.primaryHref}
          aria-label="イベントを投稿する"
          className={SLIDE_LINK_CLASS}
        />
      )}

      {/* 全スライドを同じマスに重ね、一番高いものに高さを揃える。
          文の折り返し方がスライドごとに違う幅でも、切り替えで高さが変わらないようにするため。 */}
      <div className="pointer-events-none relative z-20 grid min-h-[344px] sm:min-h-[324px] desktop:min-h-[318px]">
        {EVENT_LIST_HERO_SLIDES.map((slide, index) => (
          // biome-ignore lint/a11y/useSemanticElements: カルーセルのスライドを表すグループであり、fieldset は適切ではない
          <div
            key={slide.id}
            role="group"
            aria-roledescription="スライド"
            aria-label={`${slide.eyebrow} ${index + 1} / ${EVENT_LIST_HERO_SLIDES.length}`}
            aria-hidden={index !== activeIndex}
            className={cn(
              "col-start-1 row-start-1 flex min-w-0 flex-col items-center px-4 pt-[18px] pb-[82px] sm:px-6 sm:pt-5 desktop:px-32 desktop:pb-[73px]",
              index !== activeIndex && "invisible",
            )}
          >
            {/* text-shadow(hero-text-outline)は継承されるため、この親には付けない。
                親に付けると CTA・サブリンクのピル内の文字まで縁取りされてしまうため、
                画像に直接載る3要素へ個別に付す */}
            <p
              className="hero-text-outline mb-0.5 text-[14px] font-bold leading-5"
              style={{ color: slide.eyebrowColor }}
            >
              {slide.eyebrow}
            </p>

            {/* スマホでは1行に収める。390px 未満では 22px だとはみ出すため、幅に合わせて縮める */}
            <h2 className="hero-text-outline mb-0.5 whitespace-nowrap text-center text-[min(22px,calc((100vw-32px)/15.75))] font-bold leading-[34px] tracking-[-0.02em] text-[#272E24] sm:mb-1 sm:text-[34px] sm:leading-[50px] sm:tracking-normal desktop:text-[38px] desktop:leading-[54px]">
              {slide.title}
            </h2>

            {/* 375px 未満では 14px だと主催者向けだけ3行になり、黄色のボタンが矢印とずれるため、幅に合わせて縮める(下限 12px) */}
            <p className="hero-text-outline mb-2.5 max-w-[760px] text-center text-[clamp(12px,calc((100vw-32px)/24.5),14px)] leading-[22.4px] text-[#4F584B] sm:text-[15px] sm:leading-[1.8]">
              {slide.description}
            </p>

            {/* 黄色のCTAはスライド全体のリンクを示す装飾。独立したリンクではない。 */}
            <span className="mb-2.5 inline-flex h-[50px] shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-[#F0B447] bg-[#F8C568] px-5 text-[16px] font-bold text-[#5A3714] min-[360px]:px-7 sm:mb-3 sm:h-[52px]">
              {slide.primaryLabel}
            </span>

            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2">
              {slide.secondaryLinks.map((link) =>
                link.external ? (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={link.ariaLabel}
                    className={SECONDARY_LINK_CLASS}
                  >
                    <CirclePlay
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-[#4A661F]"
                    />
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.label}
                    href={link.href}
                    aria-label={link.ariaLabel}
                    className={SECONDARY_LINK_CLASS}
                  >
                    <BookOpen
                      size={18}
                      aria-hidden="true"
                      className="shrink-0 text-[#4A661F]"
                    />
                    {link.label}
                  </Link>
                ),
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        aria-label="前の案内"
        onClick={showPrevious}
        className={cn(ARROW_BUTTON_CLASS, "left-3 sm:left-4 desktop:left-6")}
      >
        <ChevronLeft className={ARROW_ICON_CLASS} aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-label="次の案内"
        onClick={showNext}
        className={cn(ARROW_BUTTON_CLASS, "right-3 sm:right-4 desktop:right-6")}
      >
        <ChevronRight className={ARROW_ICON_CLASS} aria-hidden="true" />
      </button>

      {/* ドットと一時停止ボタン。スマホ・タブレットでは絵の上に載るため、白い下地を敷く。 */}
      <div className="absolute bottom-[42px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 rounded-full bg-white/92 px-2 desktop:bottom-[38px] desktop:bg-transparent">
        <button
          type="button"
          aria-label="参加者向けを表示"
          aria-current={activeIndex === 0 ? "true" : undefined}
          onClick={() => setActiveIndex(0)}
          className="flex min-h-8 min-w-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#5F8530]"
        >
          <span
            className={`block h-2 rounded-full ${
              activeIndex === 0 ? "w-6 bg-[#5F8530]" : "w-2 bg-[#A9B2A2]"
            }`}
          />
        </button>

        <button
          type="button"
          aria-label="主催者向けを表示"
          aria-current={activeIndex === 1 ? "true" : undefined}
          onClick={() => setActiveIndex(1)}
          className="flex min-h-8 min-w-8 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#5F8530]"
        >
          <span
            className={`block h-2 rounded-full ${
              activeIndex === 1 ? "w-6 bg-[#5F8530]" : "w-2 bg-[#A9B2A2]"
            }`}
          />
        </button>

        <button
          type="button"
          aria-label={isPaused ? "自動切り替えを再開" : "自動切り替えを停止"}
          onClick={() => setIsPaused((current) => !current)}
          className="flex size-8 items-center justify-center rounded-full text-[#4F584B] hover:bg-white/70 focus-visible:outline-2 focus-visible:outline-[#5F8530]"
        >
          {isPaused ? (
            <Play size={16} aria-hidden="true" />
          ) : (
            <Pause size={16} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* 自動切り替え中は読み上げを抑制し、停止中は変更を通知する。 */}
      <span
        className="sr-only"
        aria-live={isAutoplaySuspended ? "polite" : "off"}
      >
        {activeSlide.eyebrow}
      </span>
    </section>
  );
}
