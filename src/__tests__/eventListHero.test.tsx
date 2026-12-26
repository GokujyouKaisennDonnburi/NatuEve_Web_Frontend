import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { EventListHero } from "@/components/organisms/event-list/EventListHero";
import { GUIDE_VIDEOS } from "@/constants/config";
import { stubMatchMedia } from "./matchMediaStub";

let restoreMatchMedia: () => void;

beforeEach(() => {
  restoreMatchMedia = stubMatchMedia(false);
});

afterEach(() => {
  cleanup();
  restoreMatchMedia();
});

const getHref = (name: string) =>
  screen.getByRole("link", { name }).getAttribute("href");

// 全スライドを重ねて描画しているため、表示中のスライドだけが操作・読み上げの対象になることも確かめる。
describe("EventListHero（#530）", () => {
  it("最初は参加者向けのリンクだけを出す", () => {
    render(<EventListHero />);

    expect(getHref("イベント一覧を見る")).toBe("#event-list");
    expect(getHref("説明を読む（参加者向け）")).toBe("/about");
    expect(getHref("動画で流れを見る（YouTube）")).toBe(
      GUIDE_VIDEOS.participant,
    );
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });

  // jsdom には Tailwind の CSS が無いため、クリックや Tab の対象から外す invisible はクラスの有無で確かめる。
  it("表示していないスライドだけを invisible で隠す", () => {
    const { container } = render(<EventListHero />);
    const getHiddenStates = () =>
      Array.from(container.querySelectorAll('[role="group"]')).map((slide) =>
        slide.classList.contains("invisible"),
      );

    expect(getHiddenStates()).toEqual([false, true]);
    fireEvent.click(screen.getByRole("button", { name: "次の案内" }));
    expect(getHiddenStates()).toEqual([true, false]);
  });

  it("「次の案内」で主催者向けのリンクに切り替わる", () => {
    render(<EventListHero />);
    fireEvent.click(screen.getByRole("button", { name: "次の案内" }));

    expect(getHref("イベントを投稿する")).toBe("/event-post");
    expect(getHref("説明を読む（主催者向け）")).toBe("/for-organizers");
    expect(getHref("動画で使い方を見る（YouTube）")).toBe(
      GUIDE_VIDEOS.organizer,
    );
    expect(screen.getAllByRole("link")).toHaveLength(3);
  });
});
