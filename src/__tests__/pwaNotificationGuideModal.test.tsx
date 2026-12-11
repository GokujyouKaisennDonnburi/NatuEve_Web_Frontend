import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PwaNotificationGuideModal } from "@/components/organisms/PwaNotificationGuideModal";
import { PWA_NOTIFICATION_GUIDE_SEEN_KEY } from "@/constants/pwa";

const authState = vi.hoisted(() => ({
  isAuthenticated: false,
  isSessionLoading: false,
}));

vi.mock("@/components/layouts/AuthProvider", () => ({
  useAuthContext: () => authState,
}));

let isStandalone = true;
const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  authState.isAuthenticated = false;
  authState.isSessionLoading = false;
  isStandalone = true;
  window.localStorage.clear();
  window.matchMedia = vi.fn(
    (query: string) =>
      ({
        media: query,
        matches: isStandalone && query === "(display-mode: standalone)",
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

describe("PwaNotificationGuideModal", () => {
  it("サインイン状態の確認中と未サインイン時は表示せず、サインイン後にPWAで表示する", () => {
    authState.isSessionLoading = true;
    const { rerender } = render(<PwaNotificationGuideModal />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    authState.isSessionLoading = false;
    rerender(<PwaNotificationGuideModal />);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      window.localStorage.getItem(PWA_NOTIFICATION_GUIDE_SEEN_KEY),
    ).toBeNull();

    authState.isAuthenticated = true;
    rerender(<PwaNotificationGuideModal />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByText("通知はマイページの通知ボタンからオンにできます。"),
    ).toBeInTheDocument();
    expect(window.localStorage.getItem(PWA_NOTIFICATION_GUIDE_SEEN_KEY)).toBe(
      "1",
    );
  });

  it("通常のブラウザーでは表示済みキーを記録しない", () => {
    authState.isAuthenticated = true;
    isStandalone = false;

    render(<PwaNotificationGuideModal />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      window.localStorage.getItem(PWA_NOTIFICATION_GUIDE_SEEN_KEY),
    ).toBeNull();
  });

  it("閉じた後は再マウントしても表示しない", () => {
    authState.isAuthenticated = true;
    const { unmount } = render(<PwaNotificationGuideModal />);

    fireEvent.click(screen.getByRole("button", { name: "通知案内を閉じる" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    unmount();
    render(<PwaNotificationGuideModal />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
