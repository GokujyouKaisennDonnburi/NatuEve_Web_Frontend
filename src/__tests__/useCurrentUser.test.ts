import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useCurrentUser } from "@/hooks/useCurrentUser";
import type { AuthSession } from "@/types/common";
import type { CurrentUser } from "@/types/user";

const user: CurrentUser = {
  id: "user-1",
  displayName: "田中",
  email: "tanaka@example.com",
  description: "",
  avatarUrl: "",
  createdAt: "2024-04-01T00:00:00Z",
  updatedAt: "2024-04-01T00:00:00Z",
};
const fetchCurrentUser = vi.hoisted(() => vi.fn());
vi.mock("@/services/user", () => ({ fetchCurrentUser }));

const session: AuthSession = { userId: "user-1", token: "token" };

describe("useCurrentUser", () => {
  beforeEach(() => {
    fetchCurrentUser.mockResolvedValue(user);
  });

  it("別のユーザーに切り替わったあとに届いた、前のユーザーの結果は反映しない", async () => {
    const { result, rerender } = renderHook(
      ({ current }) => useCurrentUser(current),
      { initialProps: { current: session } },
    );
    await waitFor(() => expect(result.current.user).toEqual(user));

    const otherUser = { ...user, id: "user-2", displayName: "佐藤" };
    fetchCurrentUser.mockResolvedValue(otherUser);
    rerender({ current: { userId: "user-2", token: "token-2" } });
    await waitFor(() => expect(result.current.user).toEqual(otherUser));

    act(() => result.current.setUser({ ...user, displayName: "遅れた結果" }));
    expect(result.current.user).toEqual(otherUser);
  });

  it("プロフィールの更新結果を反映し、サインアウト後に遅れて届いた結果は反映しない", async () => {
    const { result, rerender } = renderHook(
      ({ current }) => useCurrentUser(current),
      { initialProps: { current: session as AuthSession | null } },
    );
    await waitFor(() => expect(result.current.user).toEqual(user));

    act(() => result.current.setUser({ ...user, displayName: "田中 太郎" }));
    expect(result.current.user?.displayName).toBe("田中 太郎");

    rerender({ current: null });
    act(() => result.current.setUser({ ...user, displayName: "遅れた結果" }));
    expect(result.current.user).toBeNull();
  });
});
