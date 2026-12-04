import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EventPostPreview } from "@/components/organisms/event-post/EventPostPreview";
import type { EventPostFormState } from "@/hooks/useEventPostForm";

// プレビューは AuthProvider（Supabase）に依存するため、本人プロフィールだけ差し替える。
vi.mock("@/components/layouts/AuthProvider", () => ({
  useCurrentUserContext: () => ({
    user: {
      id: "profile-1",
      displayName: "なちゅいべ太郎",
      avatarUrl: "",
    },
    isUserLoading: false,
    error: null,
    setUser: () => {},
  }),
}));

// next/image は jsdom では不要な処理が多いため、単純な img に置き換える。
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // biome-ignore lint/performance/noImgElement: テスト用のスタブ
    <img src={src} alt={alt} />
  ),
}));

// jsdom には window.matchMedia が無いため、カルーセルと？ボタン用にスタブする（テスト後に戻す）。
const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  window.matchMedia = ((query: string) => ({
    matches: true,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
});

afterEach(() => {
  if (originalMatchMedia) {
    window.matchMedia = originalMatchMedia;
  } else {
    Reflect.deleteProperty(window, "matchMedia");
  }
});

const buildFormState = (
  overrides: Partial<EventPostFormState> = {},
): EventPostFormState => ({
  eventName: "ヌートリア捕獲",
  eventContent: "概要",
  eventImage: null,
  eventDocuments: [],
  prefecture: "",
  city: "",
  address: "",
  eventDateTime: "",
  endDateTime: "",
  feeCategoryGroups: [{ category: "", amount: "" }],
  capacity: "100",
  applicationDeadline: "",
  applicationUrl: "",
  requiredItems: [],
  tags: [],
  ...overrides,
});

describe("EventPostPreview", () => {
  it("詳細画面と同じ見出しカードを出し、主催者と投稿日の行は出さない", () => {
    render(
      <EventPostPreview
        formState={buildFormState()}
        imageUrls={["blob:image-0"]}
        pdfUrls={[]}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "ヌートリア捕獲" }),
    ).toBeInTheDocument();
    expect(screen.getByText("100名（残り100名）")).toBeInTheDocument();
    // 見出しカードの画像と、本文のカルーセルの両方に入力中の画像を出す
    expect(
      screen
        .getAllByRole("img", { name: "イベント画像" })
        .map((image) => image.getAttribute("src")),
    ).toContain("blob:image-0");
    expect(screen.queryByText(/投稿日/)).toBeNull();
  });

  it("タイトルが未入力なら、見出しカードに「（タイトル未入力）」と出す", () => {
    render(
      <EventPostPreview
        formState={buildFormState({ eventName: "" })}
        imageUrls={[]}
        pdfUrls={[]}
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "（タイトル未入力）" }),
    ).toBeInTheDocument();
  });

  it("活動レポートのタブを押すと、参加者に表示されるのと同じ予告に切り替わる", () => {
    render(
      <EventPostPreview
        formState={buildFormState()}
        imageUrls={[]}
        pdfUrls={[]}
      />,
    );

    fireEvent.click(
      screen.getByRole("tab", { name: "活動レポート 開催後に公開" }),
    );

    expect(
      screen.getByRole("heading", {
        name: "このイベントの活動レポートは、開催後にここで公開されます",
      }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "イベント詳細" })).toBeNull();
  });
});
