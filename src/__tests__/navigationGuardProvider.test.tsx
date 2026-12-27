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

// 画面が無くなったあとに送信が完了した場合を試すため、最後に渡された関数を控える
let latestLeaveAfterSave: (href: string) => void;

function Form() {
  const [value, setValue] = useState("");
  const navigationGuard = useNavigationGuard();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const leaveAfterSave = useUnsavedChanges({
    isDirty: value !== "",
    isSubmitting,
  });
  latestLeaveAfterSave = leaveAfterSave;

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
      <button type="button" onClick={() => leaveAfterSave("/event-list")}>
        投稿完了
      </button>
      <button type="button" onClick={() => navigationGuard.push("/event-post")}>
        投稿ボタン
      </button>
      <button type="button" onClick={() => setIsSubmitting(true)}>
        送信開始
      </button>
      <button type="button" onClick={() => setIsSubmitting(false)}>
        送信失敗
      </button>
      <button
        type="button"
        onClick={() => navigationGuard.replaceWithoutConfirm("/signin")}
      >
        サインイン切れ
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
    // 画面が切り替わる前にもう一度押しても、重ねて戻らない
    click("キャンセル");
    await settle();

    expect(window.location.pathname).toBe("/event/1");
  });

  it("投稿画面を直接開いて戻り先が無いときは、破棄するとイベント一覧へ移る", () => {
    const lengthSpy = vi.spyOn(window.history, "length", "get");
    // 投稿画面の履歴1件に、確認のための履歴を足した状態
    lengthSpy.mockReturnValue(2);
    renderForm();
    type("本文");
    lengthSpy.mockRestore();

    click("キャンセル");
    click("破棄して移動");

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

  it("履歴に残さず遷移するときは、足した履歴を取り除いてから今の画面を置き換える", async () => {
    renderForm();
    type("本文");
    router.replace.mockImplementation((href: string) =>
      window.history.replaceState(null, "", href),
    );

    click("サインイン切れ");
    await settle();
    router.replace.mockReset();

    expect(dialog()).toBeNull();
    expect(window.location.pathname).toBe("/signin");
    await pressBack();
    expect(window.location.pathname).toBe("/event/1");
  });

  it("ダイアログの中でフォーカスを循環させ、閉じたら元の要素へ戻す", () => {
    renderForm();
    type("本文");
    const cancelButton = screen.getByRole("button", { name: "キャンセル" });
    cancelButton.focus();
    click("キャンセル");
    const leaveButton = screen.getByRole("button", { name: "破棄して移動" });
    const stayButton = screen.getByRole("button", { name: "入力を続ける" });
    expect(dialog()).toHaveFocus();

    fireEvent.keyDown(window, { key: "Tab" });
    expect(leaveButton).toHaveFocus();
    // 端でないときは止めず、ブラウザの通常の移動に任せる（止められていなければ true が返る）
    expect(fireEvent.keyDown(window, { key: "Tab" })).toBe(true);
    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(stayButton).toHaveFocus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(leaveButton).toHaveFocus();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(dialog()).toBeNull();
    expect(cancelButton).toHaveFocus();
  });

  it("送信中に離れるときは、送信が完了しうることを伝え、完了後に移動先から移さない", async () => {
    const { unmount } = renderForm();
    type("本文");
    click("送信開始");

    await pressBack();
    expect(
      screen.getByRole("dialog", { name: "送信の途中です。移動しますか？" }),
    ).toHaveTextContent("移動しても、送信が完了することがあります。");
    expect(screen.queryByText("入力した内容は保存されません。")).toBeNull();

    click("移動する");
    latestLeaveAfterSave("/event-list");
    await settle();
    expect(window.location.pathname).toBe("/event/1");

    unmount();
    latestLeaveAfterSave("/event-list");
    expect(router.push).not.toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
  });

  it("確認を出している間に送信が失敗したら、入力が消えることを伝える文言に変える", () => {
    renderForm();
    type("本文");
    click("送信開始");
    click("キャンセル");

    click("送信失敗");

    expect(dialog()).toHaveTextContent("入力した内容は保存されません。");
  });

  // 再読み込みすると変数は消えるが、履歴と history.state は残る。画面を作り直して同じ状態にする
  it("再読み込みのあとに入力し直しても履歴を二重に足さず、破棄すると前の画面へ1回で戻る", async () => {
    const { unmount } = renderForm();
    type("本文");
    const { length } = window.history;
    unmount();
    renderForm();

    type("書き直し");
    expect(window.history.length).toBe(length);
    await pressBack();
    click("破棄して移動");
    await settle();

    expect(window.location.pathname).toBe("/event/1");
  });

  it("再読み込みのあとに未入力なら、確認せず1回で前の画面へ戻る", async () => {
    const { unmount } = renderForm();
    type("本文");
    unmount();
    renderForm();

    await pressBack();

    expect(dialog()).toBeNull();
    expect(window.location.pathname).toBe("/event/1");
  });

  it("破棄したあとに「進む」で足した履歴まで戻っても、もう一度確認して離れられる", async () => {
    const { unmount } = renderForm();
    type("本文");
    await pressBack();
    click("破棄して移動");
    await settle();
    unmount();

    // 1回目の「進む」で空の投稿画面、2回目で前に足した履歴へ移る
    window.history.forward();
    await settle();
    renderForm();
    window.history.forward();
    await settle();
    type("書き直し");
    click("キャンセル");
    expect(dialog()).toBeInTheDocument();
    click("破棄して移動");
    await settle();

    expect(window.location.pathname).toBe("/event/1");
  });

  it("離れたあとにブラウザが画面を復元したら、もう一度確認を出せる状態に戻す", async () => {
    renderForm();
    type("本文");
    click("キャンセル");
    click("破棄して移動");
    await settle();
    expect(isUnloadBlocked()).toBe(false);

    window.history.forward();
    await settle();
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    );

    expect(isUnloadBlocked()).toBe(true);
    await pressBack();
    expect(dialog()).toBeInTheDocument();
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
