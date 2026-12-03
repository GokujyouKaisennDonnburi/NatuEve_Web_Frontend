import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EventDetailHeader } from "@/components/molecules/event-detail/EventDetailHeader";

vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // biome-ignore lint/performance/noImgElement: テスト用のスタブ
    <img src={src} alt={alt} />
  ),
}));

type HeaderEvent = Parameters<typeof EventDetailHeader>[0]["event"];

const buildEvent = (overrides: Partial<HeaderEvent> = {}): HeaderEvent => ({
  title: "ヌートリア捕獲",
  tags: [{ id: "tag-1", name: "ヌートリア" }],
  eventDate: "2026-12-20T10:00:00+09:00",
  location: "岡山県岡山市",
  costs: [{ category: "", cost: 0 }],
  capacity: 100,
  participantCount: 2,
  ...overrides,
});

// 要点（dl）の項目名から値（dd）を取り出す
const getSummaryValue = (label: string) => {
  const term = screen.getByText(label, { selector: "dt" });
  const value = term.nextElementSibling;
  if (!(value instanceof HTMLElement)) {
    throw new Error(`${label} の値が見つからない`);
  }
  return value;
};

describe("EventDetailHeader", () => {
  it("タイトルを h1 で、受付状況とタグを表示する", () => {
    render(<EventDetailHeader event={buildEvent()} status="open" />);

    expect(
      screen.getByRole("heading", { level: 1, name: "ヌートリア捕獲" }),
    ).toBeInTheDocument();
    expect(screen.getByText("受付中")).toBeInTheDocument();
    const tagList = screen.getByRole("list", { name: "イベントタグ" });
    expect(within(tagList).getByText("ヌートリア")).toBeInTheDocument();
  });

  it("長いタイトルとタグを省略せずに全文表示する", () => {
    const longTitle =
      "とても長いイベントタイトルが入っても省略せずに最後まで表示されることを確認するためのイベント";
    const longTag = "とても長いタグ名のイベントタグでも省略しない";
    render(
      <EventDetailHeader
        event={buildEvent({
          title: longTitle,
          tags: [{ id: "tag-long", name: longTag }],
        })}
        status="open"
      />,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: longTitle }),
    ).not.toHaveClass("truncate");
    const tag = screen.getByText(longTag);
    expect(tag).not.toHaveClass("truncate");
    expect(tag.querySelector(".truncate")).toBeNull();
  });

  it("タグが無いときはタグの一覧を出さない", () => {
    render(
      <EventDetailHeader
        event={buildEvent({ tags: undefined })}
        status="open"
      />,
    );

    expect(
      screen.queryByRole("list", { name: "イベントタグ" }),
    ).not.toBeInTheDocument();
  });

  it("要点の dl は、各 div の直下に dt と dd だけを持つ", () => {
    const { container } = render(
      <EventDetailHeader event={buildEvent()} status="open" />,
    );

    const groups = container.querySelectorAll("dl > div");
    expect(groups).toHaveLength(4);
    for (const group of groups) {
      expect(Array.from(group.children).map((child) => child.tagName)).toEqual([
        "DT",
        "DD",
      ]);
    }
  });

  it("開催日時・開催場所を表示する", () => {
    render(<EventDetailHeader event={buildEvent()} status="open" />);

    expect(getSummaryValue("開催日時")).toHaveTextContent(
      "2026年12月20日 10:00",
    );
    expect(getSummaryValue("開催場所")).toHaveTextContent("岡山県岡山市");
  });

  it("参加費が0円なら「無料」、複数あれば全件を表示する", () => {
    const { rerender } = render(
      <EventDetailHeader event={buildEvent()} status="open" />,
    );
    expect(getSummaryValue("参加費")).toHaveTextContent("無料");

    rerender(
      <EventDetailHeader
        event={buildEvent({
          costs: [
            { category: "大人", cost: 1500 },
            { category: "子ども", cost: 0 },
          ],
        })}
        status="open"
      />,
    );
    const items = within(getSummaryValue("参加費")).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([
      "大人：1,500円",
      "子ども：無料",
    ]);
  });

  it("定員と残り人数を表示し、定員が無いときは「定員なし」にする", () => {
    const { rerender } = render(
      <EventDetailHeader event={buildEvent()} status="open" />,
    );
    expect(getSummaryValue("定員")).toHaveTextContent("100名（残り98名）");

    rerender(
      <EventDetailHeader event={buildEvent({ capacity: 0 })} status="open" />,
    );
    expect(getSummaryValue("定員")).toHaveTextContent("定員なし");
  });

  it("参加人数が定員を超えても残りは0名にする", () => {
    render(
      <EventDetailHeader
        event={buildEvent({ capacity: 10, participantCount: 12 })}
        status="open"
      />,
    );

    expect(getSummaryValue("定員")).toHaveTextContent("10名（残り0名）");
  });

  it("画像があれば1枚表示し、無ければ画像の欄を出さない", () => {
    const { rerender } = render(
      <EventDetailHeader
        event={buildEvent()}
        status="open"
        imageUrl="https://example.com/nutria.jpg"
      />,
    );
    expect(screen.getByRole("img", { name: "イベント画像" })).toHaveAttribute(
      "src",
      "https://example.com/nutria.jpg",
    );

    rerender(<EventDetailHeader event={buildEvent()} status="open" />);
    expect(
      screen.queryByRole("img", { name: "イベント画像" }),
    ).not.toBeInTheDocument();
  });
});
