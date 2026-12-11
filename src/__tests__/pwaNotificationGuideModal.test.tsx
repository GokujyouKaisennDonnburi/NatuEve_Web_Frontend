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
  vi.restoreAllMocks();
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

  it("表示済み状態の読み取りに失敗しても案内を表示し、読み取りエラーを記録する", () => {
    authState.isAuthenticated = true;
    const error = new Error("read failed");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw error;
    });

    render(<PwaNotificationGuideModal />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledWith(
      "PWA通知案内の表示状態を読み込めませんでした:",
      error,
    );
    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it("表示済み状態の保存に失敗しても案内を表示し、保存エラーを記録する", () => {
    authState.isAuthenticated = true;
    const error = new Error("write failed");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw error;
    });

    render(<PwaNotificationGuideModal />);

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(errorSpy).toHaveBeenCalledWith(
      "PWA通知案内の表示状態を保存できませんでした:",
      error,
    );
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
