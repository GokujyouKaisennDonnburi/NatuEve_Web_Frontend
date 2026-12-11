import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SiteHeader } from "@/components/layouts/SiteHeader";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("next/image", () => ({ default: () => null }));

// 認証通信とは切り離し、通知項目の追加でサインイン済みの導線が消えないことを確認する。
vi.mock("@/components/layouts/AuthProvider", () => ({
  useAuthContext: () => ({ session: null }),
  useCurrentUserContext: () => ({
    user: { id: "test-user", displayName: "テストユーザー", avatarUrl: "" },
    isUserLoading: false,
  }),
}));

describe("SiteHeader の通知プレビュー", () => {
  it("通知ボタンを追加しても、投稿・マイページ・主要ナビを残す", () => {
    render(<SiteHeader />);

    expect(screen.getByRole("button", { name: "通知" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "イベントを投稿" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "マイページへ" })).toHaveAttribute(
      "href",
      "/mypage",
    );
    expect(
      screen.getByRole("link", { name: "イベントを探す" }),
    ).toHaveAttribute("href", "/event-list");
  });

  it("ハンバーガーメニュー内のテキストから通知を開き、設定を操作できる", async () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "メニューを開く" }));
    const menu = screen.getByRole("navigation", { name: "主要ナビゲーション" });
    const trigger = within(menu).getByRole("button", { name: "通知" });
    expect(trigger).toHaveTextContent(/^通知$/);
    expect(trigger.querySelector("svg")).toBeNull();

    fireEvent.click(trigger);
    expect(await screen.findByRole("dialog", { name: "通知" })).toBeVisible();
    const toggle = screen.getByRole("switch");
    // click単独では親のpointerdown処理を通らないため、実際の操作順で誤閉鎖を検出する。
    fireEvent.pointerDown(toggle);
    fireEvent.click(toggle);
    expect(toggle).toBeChecked();
    expect(menu).toBeInTheDocument();

    // 入れ子のパネルだけを閉じ、メニュー内の元の項目へキーボード操作を戻せることを確認する。
    fireEvent.keyDown(toggle, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    });
    expect(menu).toBeInTheDocument();
  });

  it("モバイルの通知パネル外を押すと、メニューごと閉じる", async () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "メニューを開く" }));
    const menu = screen.getByRole("navigation", { name: "主要ナビゲーション" });
    fireEvent.click(within(menu).getByRole("button", { name: "通知" }));
    await screen.findByRole("dialog", { name: "通知" });

    fireEvent.pointerDown(document.body);
    expect(
      screen.getByRole("button", { name: "メニューを開く" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("スマートフォンガイドへ進むとモバイルメニューを閉じる", async () => {
    render(<SiteHeader />);
    fireEvent.click(screen.getByRole("button", { name: "メニューを開く" }));
    const menu = screen.getByRole("navigation", { name: "主要ナビゲーション" });
    fireEvent.click(within(menu).getByRole("button", { name: "通知" }));
    await screen.findByRole("dialog", { name: "通知" });

    const guideLink = screen.getByRole("link", {
      name: "スマートフォンでの利用方法",
    });
    // jsdom はページ遷移を扱えないため、ここではメニューの後始末だけを確認する。
    guideLink.addEventListener("click", (event) => event.preventDefault(), {
      once: true,
    });
    fireEvent.click(guideLink);
    expect(menu).not.toBeInTheDocument();
  });
});
