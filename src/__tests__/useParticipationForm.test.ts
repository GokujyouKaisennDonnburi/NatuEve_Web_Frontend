import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { MAX_PARTICIPATION_PARTY_SIZE } from "@/constants/config";
import { useParticipationForm } from "@/hooks/useParticipationForm";
import type { AuthSession } from "@/types/common";
import type { CurrentUser } from "@/types/user";

const mockAuthState = vi.hoisted(() => ({
  session: null as AuthSession | null,
  isSessionLoading: false,
  user: null as CurrentUser | null,
  isUserLoading: false,
}));

const mockParticipateEvent = vi.hoisted(() => vi.fn());

// AuthProvider（Supabase セッション・プロフィール）をテストごとに差し替えられるようにする。
vi.mock("@/components/layouts/AuthProvider", () => ({
  useAuthContext: () => ({
    session: mockAuthState.session,
    isAuthenticated: mockAuthState.session !== null,
    isSessionLoading: mockAuthState.isSessionLoading,
  }),
  useCurrentUserContext: () => ({
    user: mockAuthState.user,
    isUserLoading: mockAuthState.isUserLoading,
    error: null,
    setUser: vi.fn(),
  }),
}));

vi.mock("@/services/participate", () => ({
  participateEvent: (...args: unknown[]) => mockParticipateEvent(...args),
}));

beforeEach(() => {
  mockAuthState.session = null;
  mockAuthState.isSessionLoading = false;
  mockAuthState.user = null;
  mockAuthState.isUserLoading = false;
  mockParticipateEvent.mockReset();
  mockParticipateEvent.mockResolvedValue({
    eventId: "event-1",
    mailAddress: "user@example.com",
    username: "テストユーザー",
    participants: [{ category: "大人", headCount: 1 }],
    partySize: 1,
    profileId: "profile-1",
    createdAt: "2026-01-01T10:00:00+09:00",
  });
});

const COSTS = [
  { category: "大人", cost: 1000 },
  { category: "子供", cost: 500 },
];

type RenderFormOptions = {
  capacity?: number;
  participantCount?: number;
};

function renderForm(options: RenderFormOptions = {}) {
  return renderHook(() =>
    useParticipationForm({
      eventId: "event-1",
      costs: COSTS,
      capacity: options.capacity,
      participantCount: options.participantCount,
    }),
  );
}

describe("useParticipationForm の申し込み人数の上限", () => {
  it("残り枠が上限より多くても、合計10人で増加が止まる", () => {
    const { result } = renderForm({ capacity: 100 });

    expect(result.current.maxCount).toBe(100);
    expect(result.current.effectiveMaxCount).toBe(MAX_PARTICIPATION_PARTY_SIZE);

    act(() => {
      for (let i = 0; i < 20; i++) {
        result.current.increment(0);
      }
    });

    expect(result.current.summary.totalCount).toBe(
      MAX_PARTICIPATION_PARTY_SIZE,
    );
    expect(result.current.counts[0]).toBe(MAX_PARTICIPATION_PARTY_SIZE);
    expect(result.current.canIncrement()).toBe(false);
  });

  it("直接入力で上限を超える値は上限に切り詰める", () => {
    const { result } = renderForm({ capacity: 100 });

    act(() => {
      result.current.setCount(0, "11");
    });

    expect(result.current.counts[0]).toBe(MAX_PARTICIPATION_PARTY_SIZE);
  });

  it("全角数字で入力しても上限に切り詰める", () => {
    const { result } = renderForm({ capacity: 100 });

    act(() => {
      result.current.setCount(0, "１１");
    });

    expect(result.current.counts[0]).toBe(MAX_PARTICIPATION_PARTY_SIZE);
  });

  it("他のカテゴリの人数を除いた枠までしか入力できない", () => {
    const { result } = renderForm({ capacity: 100 });

    act(() => {
      result.current.setCount(0, "5");
    });
    act(() => {
      result.current.setCount(1, "6");
    });

    expect(result.current.counts[0]).toBe(5);
    expect(result.current.counts[1]).toBe(5);
    expect(result.current.summary.totalCount).toBe(
      MAX_PARTICIPATION_PARTY_SIZE,
    );
  });

  it("定員が未設定でも合計10人で増加が止まる", () => {
    const { result } = renderForm();

    act(() => {
      for (let i = 0; i < 20; i++) {
        result.current.increment(0);
      }
    });

    expect(result.current.maxCount).toBeNull();
    expect(result.current.effectiveMaxCount).toBe(MAX_PARTICIPATION_PARTY_SIZE);
    expect(result.current.summary.totalCount).toBe(
      MAX_PARTICIPATION_PARTY_SIZE,
    );
    expect(result.current.canIncrement()).toBe(false);
  });

  it("残り枠が10人未満のときは残り枠で増加が止まる", () => {
    const { result } = renderForm({ capacity: 8, participantCount: 3 });

    expect(result.current.maxCount).toBe(5);
    expect(result.current.effectiveMaxCount).toBe(5);

    act(() => {
      for (let i = 0; i < 10; i++) {
        result.current.increment(0);
      }
    });

    expect(result.current.summary.totalCount).toBe(5);
    expect(result.current.canIncrement()).toBe(false);
  });

  it("残り枠が10人未満なら直接入力も残り枠に切り詰める", () => {
    const { result } = renderForm({ capacity: 5 });

    act(() => {
      result.current.setCount(0, "11");
    });

    expect(result.current.counts[0]).toBe(5);
  });
});

describe("useParticipationForm のサインイン時 username 送信値", () => {
  const baseSession: AuthSession = {
    token: "access-token",
    userId: "profile-1",
    name: "Google Account Name",
    email: "user@example.com",
  };

  it("currentUser.displayName がある場合は session.name ではなく displayName を送信する", async () => {
    mockAuthState.session = baseSession;
    mockAuthState.user = {
      id: "profile-1",
      displayName: "変更後の表示名",
      email: "user@example.com",
      avatarUrl: "",
      createdAt: "2026-01-01T00:00:00+09:00",
      updatedAt: "2026-01-02T00:00:00+09:00",
    };

    const { result } = renderForm();

    act(() => {
      result.current.submit();
    });

    await waitFor(() => {
      expect(mockParticipateEvent).toHaveBeenCalledWith("event-1", {
        mailAddress: "user@example.com",
        username: "変更後の表示名",
        participants: [{ category: "大人", headCount: 1 }],
      });
    });
  });

  it("currentUser が null または displayName が空文字の場合は session.name にフォールバックする", async () => {
    mockAuthState.session = baseSession;
    mockAuthState.user = {
      id: "profile-1",
      displayName: "",
      email: "user@example.com",
      avatarUrl: "",
      createdAt: "2026-01-01T00:00:00+09:00",
      updatedAt: "2026-01-02T00:00:00+09:00",
    };

    const { result } = renderForm();

    act(() => {
      result.current.submit();
    });

    await waitFor(() => {
      expect(mockParticipateEvent).toHaveBeenCalledWith("event-1", {
        mailAddress: "user@example.com",
        username: "Google Account Name",
        participants: [{ category: "大人", headCount: 1 }],
      });
    });
  });

  it("サインイン時にプロフィール取得中（isUserLoading=true）の間は送信できない", () => {
    mockAuthState.session = baseSession;
    mockAuthState.isUserLoading = true;

    const { result } = renderForm();

    expect(result.current.canSubmit).toBe(false);
  });
});
