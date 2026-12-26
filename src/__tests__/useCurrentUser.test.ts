import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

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
vi.mock("@/services/user", () => ({ fetchCurrentUser: async () => user }));

const session: AuthSession = { userId: "user-1", token: "token" };

describe("useCurrentUser", () => {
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
