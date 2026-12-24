import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EventMemberListModal } from "@/components/molecules/event-detail/EventMemberListModal";
import type { UseEventMembersResult } from "@/hooks/useEventMembers";

const createMemberState = (
  members: NonNullable<UseEventMembersResult["data"]>["members"],
): UseEventMembersResult => ({
  data: {
    members,
    totalCount: members.length,
    totalMembers: members.reduce((sum, member) => sum + member.partySize, 0),
  },
  isLoading: false,
  error: null,
});

describe("EventMemberListModal の表示名", () => {
  it("サインイン参加者は申込時の username ではなく profile.displayName を表示する", () => {
    const memberState = createMemberState([
      {
        username: "Google Account Name",
        mailAddress: "ren@example.com",
        partySize: 2,
        profile: {
          id: "profile-2",
          displayName: "れんさん",
          avatarUrl: "",
        },
        createdAt: "2026-01-01T10:00:00+09:00",
      },
    ]);

    render(
      <EventMemberListModal
        memberState={memberState}
        eventTitle="テストイベント"
        isOpen
        onOpenChange={vi.fn()}
        onNotify={vi.fn()}
      />,
    );

    expect(screen.getByText("れんさん")).toBeInTheDocument();
    expect(screen.queryByText("Google Account Name")).not.toBeInTheDocument();
    expect(screen.getByText("れ")).toBeInTheDocument();
  });

  it("匿名参加者（profile が null）は申込時の username と匿名参加バッジを表示する", () => {
    const memberState = createMemberState([
      {
        username: "ゲスト太郎",
        mailAddress: "guest@example.com",
        partySize: 1,
        profile: null,
        createdAt: "2026-01-01T10:00:00+09:00",
      },
    ]);

    render(
      <EventMemberListModal
        memberState={memberState}
        eventTitle="テストイベント"
        isOpen
        onOpenChange={vi.fn()}
        onNotify={vi.fn()}
      />,
    );

    expect(screen.getByText("ゲスト太郎")).toBeInTheDocument();
    expect(screen.getByText("匿名参加")).toBeInTheDocument();
  });

  it("profile.displayName が空文字の場合は申込時の username をフォールバック表示する", () => {
    const memberState = createMemberState([
      {
        username: "申込時のお名前",
        mailAddress: "fallback@example.com",
        partySize: 1,
        profile: {
          id: "profile-3",
          displayName: "",
          avatarUrl: "",
        },
        createdAt: "2026-01-01T10:00:00+09:00",
      },
    ]);

    render(
      <EventMemberListModal
        memberState={memberState}
        eventTitle="テストイベント"
        isOpen
        onOpenChange={vi.fn()}
        onNotify={vi.fn()}
      />,
    );

    expect(screen.getByText("申込時のお名前")).toBeInTheDocument();
  });
});
