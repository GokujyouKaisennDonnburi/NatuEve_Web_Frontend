import { render, screen, within } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { EventInfoTable } from "@/components/molecules/event-detail/EventInfoTable";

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

type TableEvent = Parameters<typeof EventInfoTable>[0]["event"];

const event: TableEvent = {
  profile: { id: "profile-1", displayName: "寺谷海輝", avatarUrl: "" },
  eventDate: "2026-09-10T17:00:00+09:00",
  endDate: "2026-09-10T19:00:00+09:00",
  applicationDeadline: null,
  location: "○○川沿い",
  costs: [],
  items: [],
  capacity: 0,
};

describe("EventInfoTable の主催者欄", () => {
  it("リンク先があれば、アイコンと名前を主催者のページへのリンクにする", () => {
    render(<EventInfoTable event={event} organizerHref="/users/profile-1" />);

    const link = screen.getByRole("link", { name: /寺谷海輝/ });
    expect(link).toHaveAttribute("href", "/users/profile-1");
    expect(screen.getByRole("img", { name: "寺谷海輝" }).closest("a")).toBe(
      link,
    );
  });

  it("リンク先が無ければ、アイコンと名前だけを出す", () => {
    render(<EventInfoTable event={event} />);

    expect(screen.getByRole("img", { name: "寺谷海輝" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /寺谷海輝/ })).toBeNull();
  });
});

describe("EventInfoTable の持ち物", () => {
  it("必須と任意に分け、バッジを1つずつ出して、その下に持ち物を並べる", () => {
    render(
      <EventInfoTable
        event={{
          ...event,
          items: [
            { item: "帽子", isRequired: false },
            { item: "飲み物", isRequired: true },
            { item: "雨具", isRequired: false },
          ],
        }}
      />,
    );

    const lists = screen.getAllByRole("list");
    expect(lists).toHaveLength(2);
    // 入力順にかかわらず、必須 → 任意の順に出す
    expect(within(lists[0]).getAllByRole("listitem")).toHaveLength(1);
    expect(within(lists[0]).getByText("飲み物")).toBeInTheDocument();
    expect(
      within(lists[1])
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["帽子", "雨具"]);
    expect(screen.getAllByText("必須")).toHaveLength(1);
    expect(screen.getAllByText("任意")).toHaveLength(1);
  });

  it("任意の持ち物しか無ければ、必須のバッジは出さない", () => {
    render(
      <EventInfoTable
        event={{ ...event, items: [{ item: "帽子", isRequired: false }] }}
      />,
    );

    expect(screen.queryByText("必須")).toBeNull();
    expect(screen.getByText("任意")).toBeInTheDocument();
  });
});
