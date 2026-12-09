import { fireEvent, render, screen, within } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ActivityReportHelp } from "@/components/molecules/event-detail/ActivityReportHelp";
import { EventDetailTabs } from "@/components/molecules/event-detail/EventDetailTabs";
import { EventReportList } from "@/components/molecules/event-detail/EventReportList";
import { resolveInitialEventDetailTab } from "@/components/organisms/EventDetail";
import { buildEventDetail } from "@/__tests__/fixtures/event";
import { buildReport } from "@/__tests__/fixtures/report";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: { href: string; children: ReactNode } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "href"
  >) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// jsdom には window.matchMedia が無いため、常に PC 幅として答えるスタブに差し替える
const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  window.matchMedia = vi.fn(
    (query: string) =>
      ({
        media: query,
        matches: true,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
});

afterEach(() => {
  if (originalMatchMedia) {
    window.matchMedia = originalMatchMedia;
  } else {
    Reflect.deleteProperty(window, "matchMedia");
  }
});

describe("resolveInitialEventDetailTab", () => {
  const now = new Date("2026-12-09T10:00:00+09:00").getTime();

  it.each([
    {
      name: "終了済みでレポートがある",
      event: buildEventDetail({
        eventDate: "2026-12-08T10:00:00+09:00",
        endDate: "2026-12-08T12:00:00+09:00",
      }),
      report: buildReport(),
      expected: "report",
    },
    {
      name: "終了済みでレポートがない",
      event: buildEventDetail({
        eventDate: "2026-12-08T10:00:00+09:00",
        endDate: "2026-12-08T12:00:00+09:00",
      }),
      report: null,
      expected: "detail",
    },
    {
      name: "開催中でレポートがある",
      event: buildEventDetail({
        eventDate: "2026-12-08T10:00:00+09:00",
        endDate: "2026-12-10T12:00:00+09:00",
        applicationDeadline: "2026-12-08T12:00:00+09:00",
      }),
      report: buildReport(),
      expected: "detail",
    },
    {
      name: "開催前でレポートがある",
      event: buildEventDetail({
        eventDate: "2026-12-10T10:00:00+09:00",
        endDate: "2026-12-10T12:00:00+09:00",
      }),
      report: buildReport(),
      expected: "detail",
    },
  ])("$name の場合は $expected を初期タブにする", ({
    event,
    report,
    expected,
  }) => {
    expect(resolveInitialEventDetailTab({ event, report, now })).toBe(expected);
  });
});

describe("EventDetailTabs", () => {
  it("タブにはラベルだけを出し、レポート未投稿でも押せる", () => {
    render(<EventDetailTabs activeTab="detail" onTabChange={vi.fn()} />);

    expect(screen.getByRole("tab", { name: "詳細" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    const reportTab = screen.getByRole("tab", { name: "活動レポート" });
    expect(reportTab).toHaveAttribute("aria-selected", "false");
    expect(reportTab).toBeEnabled();
  });

  // タブが2つだけのため、スイッチのようにどちらを押しても反対側へ切り替える
  it.each([
    "詳細",
    "活動レポート",
  ] as const)("詳細を表示中に「%s」を押しても、活動レポートへ切り替える", (pressed) => {
    const onTabChange = vi.fn();
    render(<EventDetailTabs activeTab="detail" onTabChange={onTabChange} />);

    fireEvent.click(screen.getByRole("tab", { name: pressed }));
    expect(onTabChange).toHaveBeenCalledWith("report");
  });

  it("活動レポートを表示中に選択中のタブを押すと、詳細へ切り替える", () => {
    const onTabChange = vi.fn();
    render(<EventDetailTabs activeTab="report" onTabChange={onTabChange} />);

    fireEvent.click(screen.getByRole("tab", { name: "活動レポート" }));
    expect(onTabChange).toHaveBeenCalledWith("detail");
  });
});

describe("ActivityReportHelp", () => {
  it("？ボタンで活動レポートの説明を開き、よくある質問（準備中ページ）へのリンクを出す", () => {
    render(<ActivityReportHelp />);

    const trigger = screen.getByRole("button", { name: "活動レポートとは" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const dialog = screen.getByRole("dialog", { name: "活動レポートとは" });
    expect(
      within(dialog).getByText(/主催者が当日の様子や活動の成果/),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole("link", { name: "よくある質問で詳しく見る" }),
    ).toHaveAttribute("href", "/coming-soon");
  });
});

describe("ActivityReportHelp（新しいタブで開く）", () => {
  it("openLinkInNewTab のときは、よくある質問を新しいタブで開く", () => {
    render(<ActivityReportHelp openLinkInNewTab />);

    fireEvent.click(screen.getByRole("button", { name: "活動レポートとは" }));

    const link = screen.getByRole("link", { name: /よくある質問で詳しく見る/ });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});

describe("EventReportList（レポート未投稿）", () => {
  it("主催者以外には、開催前は「開催後に公開」の予告を出す", () => {
    render(<EventReportList report={null} eventId="event-1" />);

    expect(
      screen.getByRole("heading", {
        name: "このイベントの活動レポートは、開催後にここで公開されます",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("当日の写真")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /レポートを作成/ })).toBeNull();
  });

  it("主催者以外には、開催終了後は投稿待ちの予告を出す", () => {
    render(<EventReportList report={null} eventId="event-1" eventEnded />);

    expect(screen.getByText("投稿待ち")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        name: "活動レポートは主催者の投稿待ちです",
      }),
    ).toBeInTheDocument();
  });

  it("主催者には予告ではなく、レポート作成への導線を出す", () => {
    render(<EventReportList report={null} eventId="event-1" isOrganizer />);

    expect(
      screen.getByRole("link", { name: /レポートを作成/ }),
    ).toHaveAttribute("href", "/report-post?eventId=event-1");
    expect(screen.queryByText("当日の写真")).toBeNull();
  });
});
