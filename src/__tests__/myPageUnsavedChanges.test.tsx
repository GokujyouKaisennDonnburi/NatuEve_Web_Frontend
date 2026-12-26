import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { type ReactNode, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stubMatchMedia } from "@/__tests__/matchMediaStub";
import MyPage from "@/app/(main)/mypage/page";
import { NavigationGuardProvider } from "@/components/layouts/NavigationGuardProvider";
import { ProfileHeaderExample } from "@/components/organisms/guideline/fieldExamples/ProfileHeaderExample";
import { signOut } from "@/services/auth";
import { updateMyProfile } from "@/services/user";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => router }));
// 押されたときに onNavigate を呼ぶ（App Router の Link と同じ）
vi.mock("next/link", () => ({
  useLinkStatus: () => ({ pending: false }),
  default: ({
    href,
    onNavigate,
    children,
  }: {
    href: string;
    onNavigate?: (event: { preventDefault: () => void }) => void;
    children: ReactNode;
  }) => (
    <a
      href={href}
      onClick={(event) => {
        event.preventDefault();
        onNavigate?.({ preventDefault: () => {} });
      }}
    >
      {children}
    </a>
  ),
}));

const profile = {
  id: "user-1",
  email: "tanaka@example.com",
  displayName: "田中",
  description: "自然が好きです",
  avatarUrl: "",
  createdAt: "2024-04-01T00:00:00Z",
  updatedAt: "2024-04-01T00:00:00Z",
};
// サインアウトすると、画面が切り替わる前にユーザー情報が無くなる
let clearUser = () => {};
vi.mock("@/components/layouts/AuthProvider", () => ({
  useCurrentUserContext: () => {
    const [user, setUser] = useState<typeof profile | null>(profile);
    clearUser = () => setUser(null);
    return { user, isUserLoading: false, error: null, setUser };
  },
}));
vi.mock("@/hooks/useMyEvents", () => ({
  useMyEvents: () => ({
    events: [
      {
        id: "event-1",
        title: "観察会",
        eventDate: "2026-12-01T00:00:00Z",
        location: "東京都",
        tags: [],
        hostName: "主催者",
        profileId: "profile-1",
        status: "open",
      },
    ],
    counts: undefined,
    isLoading: false,
    error: null,
  }),
}));
vi.mock("@/services/auth", () => ({ signOut: vi.fn() }));
vi.mock("@/services/user", () => ({ updateMyProfile: vi.fn() }));

const dialog = () =>
  screen.queryByRole("dialog", { name: "入力内容を破棄して移動しますか？" });
const click = (name: string) =>
  fireEvent.click(screen.getByRole("button", { name }));
const settle = () =>
  act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 50));
  });
const pressBack = async () => {
  window.history.back();
  await settle();
};

const renderMyPage = () =>
  render(
    <NavigationGuardProvider>
      <MyPage />
    </NavigationGuardProvider>,
  );

// 編集ボタンは、名前・自己紹介の順に並ぶ
const startEditing = (field: "name" | "description") => {
  fireEvent.click(
    screen.getAllByRole("button", { name: /編集/ })[field === "name" ? 0 : 1],
  );
};
const editName = (value: string) => {
  startEditing("name");
  fireEvent.change(screen.getByPlaceholderText("ユーザー名を入力"), {
    target: { value },
  });
};

// イベントカードが画面幅を見るため matchMedia を差し替える（テスト後に戻す）
let restoreMatchMedia: () => void;
afterEach(() => restoreMatchMedia());

beforeEach(() => {
  restoreMatchMedia = stubMatchMedia();
  vi.clearAllMocks();
  window.history.pushState(null, "", "/event-list");
  window.history.pushState(null, "", "/mypage");
});

describe("マイページの編集中に離れるとき", () => {
  it("名前を変更して「戻る」を押すと確認し、「入力を続ける」で編集中の内容が残る", async () => {
    renderMyPage();
    editName("田中 太郎");

    await pressBack();
    expect(dialog()).toBeInTheDocument();
    click("入力を続ける");

    expect(window.location.pathname).toBe("/mypage");
    expect(screen.getByDisplayValue("田中 太郎")).toBeInTheDocument();
  });

  it("自己紹介を変更してリンクを押すと確認する", () => {
    renderMyPage();
    startEditing("description");
    fireEvent.change(
      screen.getByPlaceholderText("自己紹介を入力してみましょう！"),
      { target: { value: "鳥が好きです" } },
    );

    fireEvent.click(screen.getByRole("link", { name: "前の画面にもどる" }));

    expect(dialog()).toBeInTheDocument();
  });

  it("イベントカードのリンクでも確認する", () => {
    renderMyPage();
    editName("田中 太郎");

    const cardLink = screen
      .getAllByRole("link")
      .find((link) => link.getAttribute("href") === "/event/event-1");
    fireEvent.click(cardLink as HTMLElement);

    expect(dialog()).toBeInTheDocument();
  });

  it("保存中に離れようとして確認が出ている間に保存が終わったら、確認を閉じる", async () => {
    let finishSave = () => {};
    vi.mocked(updateMyProfile).mockReturnValue(
      new Promise((resolve) => {
        finishSave = () => resolve({ ...profile, displayName: "田中 太郎" });
      }),
    );
    renderMyPage();
    editName("田中 太郎");
    click("保存する");
    await pressBack();
    expect(
      screen.getByRole("dialog", { name: "送信の途中です。移動しますか？" }),
    ).toBeInTheDocument();

    finishSave();
    await settle();

    expect(screen.queryByRole("dialog")).toBeNull();
    expect(window.location.pathname).toBe("/mypage");
  });

  it("サインアウトでも確認し、「入力を続ける」ならサインアウトしない", () => {
    renderMyPage();
    editName("田中 太郎");

    click("サインアウト");
    expect(dialog()).toBeInTheDocument();
    click("入力を続ける");

    expect(signOut).not.toHaveBeenCalled();
  });

  it("「破棄して移動」でサインアウトし、マイページを履歴に残さず一覧へ移る", async () => {
    router.replace.mockImplementation((href: string) =>
      window.history.replaceState(null, "", href),
    );
    vi.mocked(signOut).mockImplementationOnce(async () => clearUser());
    renderMyPage();
    editName("田中 太郎");

    click("サインアウト");
    click("破棄して移動");
    await settle();

    expect(dialog()).toBeNull();
    expect(signOut).toHaveBeenCalledTimes(1);
    expect(router.replace).toHaveBeenCalledWith("/event-list");
    router.replace.mockReset();
    await pressBack();
    expect(window.location.pathname).not.toBe("/mypage");
  });

  it("サインアウトに失敗したら、編集中の内容を残し、離れるときの確認も続ける", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(signOut).mockRejectedValueOnce(new Error("failed"));
    renderMyPage();
    editName("田中 太郎");

    click("サインアウト");
    click("破棄して移動");
    await settle();

    expect(screen.getByDisplayValue("田中 太郎")).toBeInTheDocument();
    await pressBack();
    expect(dialog()).toBeInTheDocument();
  });

  it("編集を始めただけで変更がなければ、確認せずにサインアウトする", () => {
    renderMyPage();
    startEditing("name");
    click("サインアウト");
    expect(dialog()).toBeNull();
    expect(signOut).toHaveBeenCalledTimes(1);
  });

  it("変更をキャンセルしたあとの「戻る」は、確認せず1回で前の画面へ戻る", async () => {
    renderMyPage();
    editName("田中 太郎");
    click("キャンセルする");

    await pressBack();

    expect(dialog()).toBeNull();
    expect(window.location.pathname).toBe("/event-list");
  });

  it("保存したあとは確認しない", async () => {
    vi.mocked(updateMyProfile).mockResolvedValue({
      ...profile,
      displayName: "田中 太郎",
    });
    renderMyPage();
    editName("田中 太郎");
    click("保存する");
    await waitFor(() =>
      expect(screen.queryByPlaceholderText("ユーザー名を入力")).toBeNull(),
    );
    await settle();

    await pressBack();

    expect(dialog()).toBeNull();
    expect(window.location.pathname).toBe("/event-list");
  });

  it("ガイドラインの見本の編集では確認しない", async () => {
    render(
      <NavigationGuardProvider>
        <ProfileHeaderExample />
      </NavigationGuardProvider>,
    );
    editName("田中 太郎");

    await pressBack();

    expect(dialog()).toBeNull();
    expect(window.location.pathname).toBe("/event-list");
  });
});
