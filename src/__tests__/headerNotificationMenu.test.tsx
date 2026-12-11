import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { HeaderNotificationMenu } from "@/components/molecules/HeaderNotificationMenu";
import { ROUTES } from "@/constants/routes";

const openNotifications = async () => {
  fireEvent.click(screen.getByRole("button", { name: "通知" }));
  return screen.findByRole("dialog", { name: "通知" });
};

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("HeaderNotificationMenu（デザイン確認用）", () => {
  it("ヘッダーの項目はアイコンではなく通知のテキストで表示する", () => {
    render(<HeaderNotificationMenu />);

    const trigger = screen.getByRole("button", { name: "通知" });
    expect(trigger).toHaveTextContent(/^通知$/);
    expect(trigger.querySelector("svg")).toBeNull();
  });

  it("通知設定・履歴の表示枠・端末ごとの説明を表示する", async () => {
    render(<HeaderNotificationMenu />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await openNotifications();

    expect(screen.getByRole("region", { name: "通知設定" })).toBeVisible();
    expect(screen.getByRole("region", { name: "通知履歴" })).toBeVisible();
    expect(
      screen.getByText(
        "この設定はこの端末だけに適用され、他の端末には影響しません。",
      ),
    ).toBeVisible();
    expect(
      screen.getByText("通知履歴の取得はまだ接続されていません。"),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "スマートフォンでの利用方法" }),
    ).toHaveAttribute("href", ROUTES.GUIDE_SMARTPHONE);
  });

  // 表示専用の間に、実際の通知登録や設定の永続化が紛れ込まないことを確認する。
  it("切り替えるのはプレビューだけで、通知許可・通信・保存を行わない", async () => {
    const fetchMock = vi.fn();
    const requestPermission = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("Notification", { requestPermission });
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    render(<HeaderNotificationMenu />);
    await openNotifications();

    const toggle = screen.getByRole("switch", {
      name: "この端末のリマインド通知",
    });
    expect(toggle).not.toBeChecked();
    expect(toggle).toHaveAccessibleDescription(
      /切り替えても実際の通知設定は変更されません/ /* テスト用の文言。消すの忘れずに！！ */,
    );

    fireEvent.click(toggle);
    expect(toggle).toBeChecked();
    expect(screen.getByText("オン")).toBeVisible();
    fireEvent.click(toggle);
    expect(toggle).not.toBeChecked();
    expect(screen.getByText("オフ")).toBeVisible();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(requestPermission).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
  });

  it("閉じるボタンで閉じ、通知の項目へフォーカスを戻す", async () => {
    render(<HeaderNotificationMenu />);
    await openNotifications();
    fireEvent.click(screen.getByRole("button", { name: "通知を閉じる" }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "通知" })).toHaveFocus();
    });
  });

  it("Escape キーで閉じる", async () => {
    render(<HeaderNotificationMenu />);
    await openNotifications();
    fireEvent.keyDown(document.activeElement ?? document.body, {
      key: "Escape",
    });

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("再マウント時にプレビュー状態を保存済みの設定として復元しない", async () => {
    // 単なる再描画ではなく作り直しで確認し、プレビューを保存済み設定と取り違えないようにする。
    const { unmount } = render(<HeaderNotificationMenu />);
    await openNotifications();
    fireEvent.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch")).toBeChecked();
    unmount();

    render(<HeaderNotificationMenu />);
    await openNotifications();
    expect(screen.getByRole("switch")).not.toBeChecked();
  });
});
