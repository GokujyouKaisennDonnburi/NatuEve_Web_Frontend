import { render, screen } from "@testing-library/react";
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
