import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GuardedLink } from "@/components/atoms/GuardedLink";
import { NavigationGuardProvider } from "@/components/layouts/NavigationGuardProvider";
import {
  useNavigationGuard,
  useUnsavedChanges,
} from "@/hooks/useNavigationGuard";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
// onNavigate で止められたときに遷移しないことを、router.push の呼び出しで確認する
vi.mock("next/link", () => ({
  default: ({
    href,
    onNavigate,
    children,
  }: {
    href: string;
    onNavigate?: (event: { preventDefault: () => void }) => void;
    children: React.ReactNode;
  }) => (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
        let isPrevented = false;
        onNavigate?.({
          preventDefault: () => {
            isPrevented = true;
          },
        });
        if (!isPrevented) router.push(href);
      }}
    >
      {children}
    </a>
  ),
}));

const TITLE = "入力内容を破棄して移動しますか？";

function Form() {
  const [value, setValue] = useState("");
  const navigationGuard = useNavigationGuard();
  useUnsavedChanges(value !== "");

  return (
    <>
      <input
        aria-label="入力"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <button type="button" onClick={() => navigationGuard.back()}>
        キャンセル
      </button>
      <button
        type="button"
        onClick={() => navigationGuard.pushWithoutConfirm("/event-list")}
      >
        投稿完了
      </button>
      <button type="button" onClick={() => navigationGuard.push("/event-post")}>
        投稿ボタン
      </button>
      <GuardedLink href="/about">リンク</GuardedLink>
    </>
  );
}

const renderForm = () =>
  render(
    <NavigationGuardProvider>
      <Form />
    </NavigationGuardProvider>,
  );

const type = (value: string) =>
  fireEvent.change(screen.getByLabelText("入力"), { target: { value } });
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
const dialog = () => screen.queryByRole("dialog", { name: TITLE });

// jsdom の履歴の移動は非同期のため、popstate が落ち着くまで待つ
const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
const pressBack = async () => {
  window.history.back();
  await settle();
};

const isUnloadBlocked = () => {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

// Next.js の popstate の処理の代わり。画面の復元が走った URL を記録する
const nextPopState = vi.fn();
const handleNextPopState = () => nextPopState(window.location.pathname);

beforeEach(() => {
  vi.clearAllMocks();
  // 投稿画面の前に、一覧 → 詳細 の履歴がある状態にする
  window.history.pushState({ page: "list" }, "", "/event-list");
  window.history.pushState({ page: "detail" }, "", "/event/1");
  window.history.pushState({ page: "post" }, "", "/report-post?eventId=1");
  window.addEventListener("popstate", handleNextPopState);
});

afterEach(() => {
  window.removeEventListener("popstate", handleNextPopState);
});

describe("NavigationGuardProvider", () => {
  it("入力中に「戻る」を押すと確認し、「入力を続ける」で入力が残る", async () => {
    renderForm();
    type("本文");

    await pressBack();

    expect(dialog()).toBeInTheDocument();
    expect(window.location.pathname).toBe("/report-post");

    click("入力を続ける");
    expect(dialog()).toBeNull();
    expect(screen.getByLabelText("入力")).toHaveValue("本文");
    expect(nextPopState).not.toHaveBeenCalled();

    // もう一度押しても確認が出る
    await pressBack();
    expect(dialog()).toBeInTheDocument();
  });

  it("ダイアログを出したまま「戻る」を押しても離れない", async () => {
    renderForm();
    type("本文");

    await pressBack();
    await pressBack();

    expect(dialog()).toBeInTheDocument();
    expect(window.location.pathname).toBe("/report-post");
  });

  it("「戻る」→「破棄して移動」で、前の画面へ1回で戻る", async () => {
    renderForm();
    type("本文");

    await pressBack();
    click("破棄して移動");
    expect(isUnloadBlocked()).toBe(false);
    await settle();

    expect(window.location.pathname).toBe("/event/1");
    expect(nextPopState.mock.calls).toEqual([["/event/1"]]);
    expect(dialog()).toBeNull();
  });

  it("「戻る」の長押しで2つ以上前へ移っても確認し、破棄するとその画面へ移る", async () => {
    renderForm();
    type("本文");

    window.history.go(-3);
    await settle();

    expect(dialog()).toBeInTheDocument();
    expect(window.location.pathname).toBe("/report-post");
    expect(nextPopState).not.toHaveBeenCalled();

    click("破棄して移動");
    await settle();
    expect(window.location.pathname).toBe("/event-list");
  });

  it("キャンセルでも確認し、破棄すると前の画面へ1回で戻る", async () => {
    renderForm();
    type("本文");

    click("キャンセル");
    expect(dialog()).toBeInTheDocument();
    click("破棄して移動");
    await settle();

    expect(window.location.pathname).toBe("/event/1");
  });

  it("投稿画面を直接開いて戻り先が無いときは、破棄するとイベント一覧へ移る", () => {
    renderForm();
    type("本文");
    const lengthSpy = vi.spyOn(window.history, "length", "get");
    lengthSpy.mockReturnValue(2);

    click("キャンセル");
    click("破棄して移動");
    lengthSpy.mockRestore();

    expect(router.replace).toHaveBeenCalledWith("/event-list");
  });

  it("リンクでも確認し、破棄すると足した履歴を遷移先で置き換える", () => {
    renderForm();
    type("本文");

    fireEvent.click(screen.getByRole("link", { name: "リンク" }));
    expect(dialog()).toBeInTheDocument();
    expect(router.push).not.toHaveBeenCalled();

    click("破棄して移動");
    expect(router.replace).toHaveBeenCalledWith("/about");
    expect(router.push).not.toHaveBeenCalled();
  });

  it("ボタンからの遷移でも確認する", () => {
    renderForm();
    type("本文");

    click("投稿ボタン");
    expect(dialog()).toBeInTheDocument();
    click("破棄して移動");
    expect(router.replace).toHaveBeenCalledWith("/event-post");
  });

  it("今と同じ画面への遷移では入力が消えないため、確認も遷移もしない", () => {
    window.history.pushState(null, "", "/event-post");
    renderForm();
    type("本文");

    click("投稿ボタン");

    expect(dialog()).toBeNull();
    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("未入力なら履歴を足さず、確認せずに離れる", async () => {
    const { length } = window.history;
    renderForm();

    expect(window.history.length).toBe(length);
    expect(isUnloadBlocked()).toBe(false);
    fireEvent.click(screen.getByRole("link", { name: "リンク" }));
    expect(router.push).toHaveBeenCalledWith("/about");
    click("キャンセル");
    expect(router.back).toHaveBeenCalledTimes(1);

    await pressBack();
    expect(dialog()).toBeNull();
    expect(window.location.pathname).toBe("/event/1");
  });

  it("入力を消したあとの「戻る」は、確認せず1回で前の画面へ戻る", async () => {
    renderForm();
    type("本文");
    type("");

    await pressBack();

    expect(dialog()).toBeNull();
    expect(window.location.pathname).toBe("/event/1");
  });

  it("投稿の完了後は確認せず、足した履歴を遷移先で置き換える", () => {
    renderForm();
    type("本文");

    click("投稿完了");

    expect(dialog()).toBeNull();
    expect(router.replace).toHaveBeenCalledWith("/event-list");
    expect(isUnloadBlocked()).toBe(false);
  });

  it("入力中だけ、タブを閉じる・再読み込みでブラウザ標準の警告を出す", () => {
    const { unmount } = renderForm();
    type("本文");
    expect(isUnloadBlocked()).toBe(true);

    type("");
    expect(isUnloadBlocked()).toBe(false);

    type("本文");
    unmount();
    expect(isUnloadBlocked()).toBe(false);
  });
});
