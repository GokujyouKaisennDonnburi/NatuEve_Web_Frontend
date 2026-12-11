"use client";

import {
  EVENT_LIST_HERO_AUTOPLAY_INTERVAL,
  EVENT_LIST_HERO_SLIDES,
} from "@/constants/eventListHero";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { preload } from "react-dom";

// globals.css の hero-wide バリアント(min-width: 560px)と同じ境界。変更時は両方を更新すること。
const HERO_WIDE_MEDIA = "(min-width: 560px)";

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
  const secondaryLinksRef = useRef<HTMLDivElement>(null);
  const [isSecondaryLinksWrapped, setIsSecondaryLinksWrapped] = useState(false);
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

  // 副リンクが折り返されたかを監視し、Hero下部の余白を調整する。
  useEffect(() => {
    const element = secondaryLinksRef.current;

    if (!element) {
      return;
    }

    const observer = new ResizeObserver(() => {
      const children = Array.from(element.children);

      if (children.length < 2) {
        setIsSecondaryLinksWrapped(false);
        return;
      }

      const firstTop = children[0].getBoundingClientRect().top;

      const isWrapped = children.some(
        (child) => Math.abs(child.getBoundingClientRect().top - firstTop) > 1,
      );

      setIsSecondaryLinksWrapped(isWrapped);
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section
      aria-label="参加者・主催者向けのご案内"
      aria-roledescription="カルーセル"
      className="relative mb-8"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setIsFocused(false);
        }
      }}
    >
      <div
        className="relative min-h-[400px] overflow-hidden rounded-[20px] border shadow-[0_4px_20px_rgba(120,140,100,0.08)]"
        style={{
          backgroundColor: activeSlide.backgroundColor,
          borderColor: activeSlide.borderColor,
        }}
      >
        {/* 背景画像。hero-wide バリアント(globals.css、幅560px以上)で PC 用(横長)・モバイル用(縦長)を出し分ける。
            JS を介さないため最初の描画から正しい画像が出る。未設定の画面幅では backgroundColor が見える。 */}
        {activeSlide.backgroundImageDesktop && (
          <div
            aria-hidden="true"
            className="absolute inset-0 hidden bg-cover bg-center hero-wide:block"
            style={{
              backgroundImage: `url("${activeSlide.backgroundImageDesktop}")`,
            }}
          />
        )}

        {activeSlide.backgroundImageMobile && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-bottom hero-wide:hidden"
            style={{
              backgroundImage: `url("${activeSlide.backgroundImageMobile}")`,
            }}
          />
        )}

        {/* スライド全体のリンク。個別ボタンや操作ボタンとは重ねない。 */}
        {activeSlide.primaryHref.startsWith("#") ? (
          <a
            href={activeSlide.primaryHref}
            aria-label="イベント一覧を見る"
            className="absolute inset-0 z-10 rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#5F8530]"
          >
            <span className="sr-only">イベント一覧を見る</span>
          </a>
        ) : (
          <Link
            href={activeSlide.primaryHref}
            aria-label="イベントを投稿する"
            className="absolute inset-0 z-10 rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-[#5F8530]"
          />
        )}

        {/* biome-ignore lint/a11y/useSemanticElements: カルーセルのスライドを表すグループであり、fieldset は適切ではない */}
        <div
          role="group"
          aria-roledescription="スライド"
          aria-label={`${activeSlide.eyebrow} ${activeIndex + 1} / ${EVENT_LIST_HERO_SLIDES.length}`}
          className={`pointer-events-none relative z-20 flex flex-col items-center px-6 pt-9 desktop:px-32 desktop:pt-9 ${
            isSecondaryLinksWrapped
              ? "pb-24 desktop:pb-[60px]"
              : "pb-16 desktop:pb-10"
          }`}
        >
          {/* text-shadow(hero-text-outline)は継承されるため、この親には付けない。
              親に付けると CTA・サブリンクのピル内の文字まで縁取りされてしまうため、
              画像に直接載る3要素へ個別に付す */}
          <p
            className="hero-text-outline mb-3 text-[13px] font-bold"
            style={{ color: activeSlide.eyebrowColor }}
          >
            {activeSlide.eyebrow}
          </p>

          <h2 className="hero-text-outline mb-3 text-center text-[24px] font-bold leading-[1.5] text-[#272E24] desktop:whitespace-nowrap desktop:text-[38px] desktop:leading-[54px]">
            {activeSlide.title}
          </h2>

          <p className="hero-text-outline mb-5 max-w-[640px] text-center text-[14px] leading-[1.8] text-[#4F584B] desktop:mb-[14px] desktop:text-[15px]">
            {activeSlide.description}
          </p>

          {/* 黄色のCTAはスライド全体のリンクを示す装飾。独立したリンクではない。 */}
          <span className="mb-3 inline-flex min-h-[52px] w-auto items-center justify-center rounded-full border border-[#F0B447] bg-[#F8C568] px-7 text-[16px] font-bold text-[#5A3714] desktop:mb-[14px]">
            {activeSlide.primaryLabel}
          </span>

          <div
            ref={secondaryLinksRef}
            className="pointer-events-auto flex w-full flex-wrap items-center justify-center gap-3"
          >
            {activeSlide.secondaryLinks.map((link) =>
              "external" in link && link.external ? (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#CDD4C8] bg-white px-[18px] text-[14px] font-bold text-[#272E24] transition-colors hover:bg-[#F8FAF6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5F8530]"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.label}
                  href={link.href}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#CDD4C8] bg-white px-[18px] text-[14px] font-bold text-[#272E24] transition-colors hover:bg-[#F8FAF6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5F8530]"
                >
                  {link.label}
                </Link>
              ),
            )}
          </div>
        </div>

        {/* PC用の左右矢印 */}
        <button
          type="button"
          aria-label="前の案内"
          onClick={showPrevious}
          className="absolute left-6 top-1/2 z-30 hidden size-16 -translate-y-1/2 items-center justify-center rounded-full border border-[#CDD4C8] bg-white shadow-sm desktop:flex"
        >
          <ChevronLeft size={28} aria-hidden="true" />
        </button>

        <button
          type="button"
          aria-label="次の案内"
          onClick={showNext}
          className="absolute right-6 top-1/2 z-30 hidden size-16 -translate-y-1/2 items-center justify-center rounded-full border border-[#CDD4C8] bg-white shadow-sm desktop:flex"
        >
          <ChevronRight size={28} aria-hidden="true" />
        </button>

        {/* ドットと一時停止ボタン */}
        <div className="absolute bottom-3 left-3 right-3 z-30 flex items-center justify-center gap-1 desktop:bottom-[14px] desktop:left-1/2 desktop:right-auto desktop:-translate-x-1/2 desktop:gap-3">
          <button
            type="button"
            aria-label="前の案内"
            onClick={showPrevious}
            className="flex size-12 shrink-0 items-center justify-center rounded-full border border-[#CDD4C8] bg-white desktop:hidden"
          >
            <ChevronLeft size={24} aria-hidden="true" />
          </button>

          <button
            type="button"
            aria-label="参加者向けを表示"
            aria-current={activeIndex === 0 ? "true" : undefined}
            onClick={() => setActiveIndex(0)}
            className="flex min-h-8 min-w-8 items-center justify-center"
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
            className="flex min-h-8 min-w-8 items-center justify-center"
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

          <button
            type="button"
            aria-label="次の案内"
            onClick={showNext}
            className="flex size-12 shrink-0 items-center justify-center rounded-full border border-[#CDD4C8] bg-white desktop:hidden"
          >
            <ChevronRight size={24} aria-hidden="true" />
          </button>
        </div>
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
