import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { buildEventDetail } from "@/__tests__/fixtures/event";
import {
  buildEventPdfItems,
  EventDetailInfoPanel,
} from "@/components/molecules/event-detail/EventDetailInfoPanel";

describe("EventDetailInfoPanel", () => {
  it("概要・表・添付資料を出す", () => {
    const event = buildEventDetail({
      description: "イベントの概要の本文",
      pdfUrls: ["https://example.com/a.pdf"],
      pdfFilenames: ["資料.pdf"],
    });
    render(
      <EventDetailInfoPanel
        event={event}
        pdfItems={buildEventPdfItems(event)}
      />,
    );

    expect(screen.getByText("イベントの概要の本文")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("資料.pdf")).toBeInTheDocument();
  });

  it("添付資料が無いときは、添付資料の欄を出さない", () => {
    render(<EventDetailInfoPanel event={buildEventDetail()} pdfItems={[]} />);

    expect(screen.queryByText("添付資料")).toBeNull();
  });

  it("概要が空のときは、emptyDescription を代わりに出す", () => {
    render(
      <EventDetailInfoPanel
        event={buildEventDetail({ description: "" })}
        pdfItems={[]}
        emptyDescription="（概要未入力）"
      />,
    );

    expect(screen.getByText("（概要未入力）")).toBeInTheDocument();
  });

  it("organizerHref が無いときは主催者をリンクにせず、あるときはリンクにする", () => {
    const event = buildEventDetail();
    const { rerender } = render(
      <EventDetailInfoPanel event={event} pdfItems={[]} />,
    );
    expect(screen.queryByRole("link", { name: /主催者/ })).toBeNull();

    rerender(
      <EventDetailInfoPanel
        event={event}
        pdfItems={[]}
        organizerHref="/users/profile-1"
      />,
    );
    expect(screen.getByRole("link", { name: /主催者/ })).toHaveAttribute(
      "href",
      "/users/profile-1",
    );
  });
});

describe("buildEventPdfItems", () => {
  it("URL があれば URL、無ければ objectKey を使い、ファイル名を並びで合わせる", () => {
    expect(
      buildEventPdfItems({
        pdfUrls: ["https://example.com/a.pdf"],
        pdfObjectKeys: ["key-a"],
        pdfFilenames: ["a.pdf"],
      }),
    ).toEqual([{ source: "https://example.com/a.pdf", filename: "a.pdf" }]);
    expect(
      buildEventPdfItems({
        pdfUrls: [],
        pdfObjectKeys: ["key-a"],
        pdfFilenames: [],
      }),
    ).toEqual([{ source: "key-a", filename: "" }]);
  });
});
