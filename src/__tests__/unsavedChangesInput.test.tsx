import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import ReportPostPage from "@/app/(main)/report-post/page";
import { NavigationGuardProvider } from "@/components/layouts/NavigationGuardProvider";
import {
  type EventPostFormState,
  useEventPostForm,
} from "@/hooks/useEventPostForm";

vi.mock("next/navigation", () => {
  const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn() };
  return {
    useRouter: () => router,
    useSearchParams: () => new URLSearchParams({ eventId: "event-1" }),
  };
});
vi.mock("@/components/layouts/AuthProvider", () => ({
  useAuthContext: () => ({ isAuthenticated: true, isSessionLoading: false }),
}));
vi.mock("@/services/event", () => ({
  createEvent: vi.fn(),
  getEventDetail: () => new Promise(() => {}),
}));

// 入力中とみなされている間だけ、タブを閉じるときの警告が出る
const isGuarded = () => {
  const event = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

const wrapper = ({ children }: { children: ReactNode }) => (
  <NavigationGuardProvider>{children}</NavigationGuardProvider>
);

beforeEach(() => {
  window.history.replaceState(null, "", "/");
});

describe("投稿画面で入力中とみなす条件", () => {
  const file = new File(["a"], "a.png", { type: "image/png" });

  it.each<[keyof EventPostFormState, Partial<EventPostFormState>]>([
    ["eventName", { eventName: "観察会" }],
    ["capacity", { capacity: "10" }],
    ["eventImage", { eventImage: file }],
    ["eventDocuments", { eventDocuments: [file] }],
    [
      "feeCategoryGroups",
      { feeCategoryGroups: [{ category: "大人", amount: "" }] },
    ],
    [
      "requiredItems",
      { requiredItems: [{ itemName: "帽子", isRequired: false }] },
    ],
    ["tags", { tags: [{ id: "1", name: "野鳥" }] }],
  ])("イベント投稿: %s の入力があれば入力中とみなす", (key, value) => {
    const { result } = renderHook(() => useEventPostForm(), { wrapper });
    expect(isGuarded()).toBe(false);

    act(() => result.current.setField(key, value[key] as never));

    expect(isGuarded()).toBe(true);
  });

  it("イベント投稿: 空の行を足しただけ、空白だけなら入力中とみなさない", () => {
    const { result } = renderHook(() => useEventPostForm(), { wrapper });

    act(() => {
      result.current.setField("feeCategoryGroups", [
        { category: "", amount: "" },
        { category: "", amount: "" },
      ]);
      result.current.setField("requiredItems", [
        { itemName: "", isRequired: true },
      ]);
      result.current.setField("eventName", "  ");
    });

    expect(isGuarded()).toBe(false);
  });

  it("レポート投稿: 外部URLに切り替えただけなら入力中とみなさず、隠れた本文があれば入力中とみなす", () => {
    render(<ReportPostPage />, { wrapper });
    const externalUrlSwitch = screen.getByRole("switch", {
      name: "外部サイトのレポートを使う",
    });

    fireEvent.click(externalUrlSwitch);
    expect(isGuarded()).toBe(false);

    fireEvent.click(externalUrlSwitch);
    fireEvent.change(screen.getByPlaceholderText(/当日の様子、観察できた/), {
      target: { value: "本文" },
    });
    fireEvent.click(externalUrlSwitch);
    expect(isGuarded()).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "キャンセル" }));
    expect(
      screen.getByRole("dialog", { name: "入力内容を破棄して移動しますか？" }),
    ).toBeInTheDocument();
  });
});
