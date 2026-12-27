import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildEventDetail } from "@/__tests__/fixtures/event";
import { stubMatchMedia } from "@/__tests__/matchMediaStub";
import type { ReportPostFormState } from "@/components/organisms/report-post/ReportPostForm";
import { ReportPostPreview } from "@/components/organisms/report-post/ReportPostPreview";

// next/image は jsdom では不要な処理が多いため、単純な img に置き換える。
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // biome-ignore lint/performance/noImgElement: テスト用のスタブ
    <img src={src} alt={alt} />
  ),
}));

// ？ボタン・レポート画像のカルーセルが画面幅を見るため matchMedia を差し替える（テスト後に戻す）。
let restoreMatchMedia: () => void;

beforeEach(() => {
  restoreMatchMedia = stubMatchMedia();
});

afterEach(() => {
  restoreMatchMedia();
});

const formState: ReportPostFormState = {
  content: "当日の活動の本文",
  reportImages: [],
  externalUrlEnabled: false,
  externalUrl: "",
  reportPdfs: [],
};

const renderPreview = (
  event: ReturnType<typeof buildEventDetail> | null = buildEventDetail({
    title: "ヌートリア捕獲",
    description: "イベントの概要の本文",
    imageUrls: ["https://example.com/event.png"],
    pdfUrls: ["https://example.com/event.pdf"],
    pdfFilenames: ["イベント資料.pdf"],
  }),
) =>
  render(
    <ReportPostPreview
      formState={formState}
      event={event}
      imageUrls={[]}
      pdfUrls={[]}
      onSubmit={() => {}}
      onCancel={() => {}}
      isSubmitting={false}
    />,
  );

describe("ReportPostPreview", () => {
  it("イベント詳細と同じ見出しカードを、ページの見出しの下の階層（h2）で出す", () => {
    renderPreview();

    expect(
      screen.getByRole("heading", { level: 2, name: "ヌートリア捕獲" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
    expect(screen.getByAltText("イベント画像")).toHaveAttribute(
      "src",
      "https://example.com/event.png",
    );
  });

  it("活動レポートのタブから始まり、入力した本文を出す", () => {
    renderPreview();

    expect(screen.getByRole("tab", { name: "活動レポート" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("当日の活動の本文")).toBeInTheDocument();
    expect(screen.queryByText("イベントの概要の本文")).toBeNull();
  });

  it("タブを押すと、対象イベントの詳細（概要・表・添付資料）に切り替わる", () => {
    renderPreview();

    fireEvent.click(screen.getByRole("tab", { name: "詳細" }));

    expect(screen.getByRole("tab", { name: "詳細" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByText("イベントの概要の本文")).toBeInTheDocument();
    expect(screen.getByText("イベント資料.pdf")).toBeInTheDocument();
    expect(screen.queryByText("当日の活動の本文")).toBeNull();
  });

  it("イベント取得前も、タブと入力した活動レポートは出す", () => {
    renderPreview(null);

    expect(screen.getAllByText("イベント情報を取得中…")).toHaveLength(1);
    expect(screen.getByText("当日の活動の本文")).toBeInTheDocument();
  });

  it("投稿ボタンはプレビューでも押せる", () => {
    renderPreview();

    expect(
      screen.getByRole("button", { name: "レポートを投稿" }),
    ).toBeEnabled();
  });

  it.each([
    ["URL の入力前", ""],
    ["URL の入力後", "https://example.com/report"],
  ])("外部URLがオンの間は、残っている本文・画像・PDF を出さない（%s）", (_, externalUrl) => {
    const { container } = render(
      <ReportPostPreview
        formState={{
          ...formState,
          externalUrlEnabled: true,
          externalUrl,
          reportImages: [new File(["i"], "活動.png", { type: "image/png" })],
          reportPdfs: [
            new File(["p"], "資料.pdf", { type: "application/pdf" }),
          ],
        }}
        event={null}
        imageUrls={["blob:image"]}
        pdfUrls={["blob:pdf"]}
        onSubmit={() => {}}
        onCancel={() => {}}
        isSubmitting={false}
      />,
    );

    expect(screen.queryByText("当日の活動の本文")).toBeNull();
    expect(screen.queryByText("資料.pdf")).toBeNull();
    expect(container.querySelector('[src="blob:image"]')).toBeNull();
    expect(container.querySelector('[href="blob:pdf"]')).toBeNull();
  });
});
