import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildEventDetail } from "@/__tests__/fixtures/event";
import { createPngFile } from "@/__tests__/imageTestFiles";
import { stubMatchMedia } from "@/__tests__/matchMediaStub";
import ReportPostPage from "@/app/(main)/report-post/page";
import { EventDetailError } from "@/lib/errors";
import { getEventDetail } from "@/services/event";
import { createReport } from "@/services/report";
import { uploadFile } from "@/services/upload";

const EVENT_ID = "00000000-0000-4000-8000-000000000002";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), back: vi.fn() }),
  useSearchParams: () => new URLSearchParams({ eventId: EVENT_ID }),
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: { href: string; children: ReactNode } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "href"
  >) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/components/layouts/AuthProvider", () => ({
  useAuthContext: () => ({ isAuthenticated: true, isSessionLoading: false }),
}));
vi.mock("@/services/event", () => ({
  getEventDetail: vi.fn(),
}));
vi.mock("@/services/report", () => ({
  createReport: vi.fn(),
}));
vi.mock("@/services/upload", () => ({
  uploadFile: vi.fn(),
}));
vi.mock("sonner", () => ({
  toast: { error: vi.fn(), success: vi.fn() },
}));

const mockGetEventDetail = vi.mocked(getEventDetail);

beforeEach(() => {
  vi.clearAllMocks();
});

describe("ReportPostPage", () => {
  it("対象イベントを表示する", async () => {
    mockGetEventDetail.mockResolvedValue(
      buildEventDetail({ id: EVENT_ID, title: "テストイベント" }),
    );

    render(<ReportPostPage />);

    // イベント詳細と同じ見出しカード。ページの見出し（h1）の下に置くため h2 にする
    expect(
      await screen.findByRole("heading", { level: 2, name: "テストイベント" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "活動レポートを投稿" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("このイベントは削除されました。")).toBeNull();
  });

  it("プレビューに切り替えると、入力側の見出しカードを隠し、プレビュー側の1つだけを出す", async () => {
    // ？ボタンが画面幅を見るため matchMedia を差し替える（テスト後に戻す）
    const restoreMatchMedia = stubMatchMedia();
    try {
      mockGetEventDetail.mockResolvedValue(
        buildEventDetail({ id: EVENT_ID, title: "テストイベント" }),
      );

      render(<ReportPostPage />);
      await screen.findByRole("heading", { level: 2, name: "テストイベント" });

      fireEvent.click(screen.getByRole("radio", { name: "プレビュー" }));

      expect(
        screen.getAllByRole("heading", { level: 2, name: "テストイベント" }),
      ).toHaveLength(1);
      expect(screen.getByRole("tab", { name: "活動レポート" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
    } finally {
      restoreMatchMedia();
    }
  });

  // 取りやめ済みのイベントはエラー扱いにせず、削除されたことを表示する（ADR-0008）。
  it("対象イベントが取りやめ済み（410）の場合は削除の表示にし、エラーの toast を出さない", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockGetEventDetail.mockRejectedValue(
      new EventDetailError("イベントは削除されました", 410),
    );

    render(<ReportPostPage />);

    expect(
      await screen.findByText("このイベントは削除されました。"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /投稿/ })).toBeNull();
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAttribute("href", "/event-list");
    }
    expect(toast.error).not.toHaveBeenCalled();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("410 以外の取得失敗はエラーの toast を出す", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    mockGetEventDetail.mockRejectedValue(new EventDetailError("failed", 500));

    render(<ReportPostPage />);

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith(
        "イベント情報の取得に失敗しました",
      ),
    );
    expect(screen.queryByText("このイベントは削除されました。")).toBeNull();
  });

  describe("外部URLへの切り替え", () => {
    // jsdom には URL.createObjectURL / revokeObjectURL が無いため差し替える
    const originalCreateObjectURL = URL.createObjectURL;
    const originalRevokeObjectURL = URL.revokeObjectURL;

    beforeEach(() => {
      URL.createObjectURL = () => "blob:stub";
      URL.revokeObjectURL = () => {};
    });

    afterEach(() => {
      // 画面の破棄時にも revokeObjectURL が呼ばれるため、元に戻す前に破棄する
      cleanup();
      URL.createObjectURL = originalCreateObjectURL;
      URL.revokeObjectURL = originalRevokeObjectURL;
    });

    const externalUrlSwitch = () =>
      screen.getByRole("switch", { name: "外部サイトのレポートを使う" });

    // 本文・画像・PDF を入力した状態にする
    const renderWithInput = async () => {
      mockGetEventDetail.mockResolvedValue(
        buildEventDetail({ id: EVENT_ID, title: "テストイベント" }),
      );
      const { container } = render(<ReportPostPage />);
      await screen.findByRole("heading", { level: 2, name: "テストイベント" });

      fireEvent.change(screen.getByPlaceholderText(/当日の様子、観察できた/), {
        target: { value: "川で魚を観察しました" },
      });
      fireEvent.change(
        container.querySelector("#report-images") as HTMLInputElement,
        { target: { files: [createPngFile(100, 100)] } },
      );
      await screen.findByText("test.png");
      fireEvent.change(
        container.querySelector("#report-pdfs") as HTMLInputElement,
        {
          target: {
            files: [
              new File(["%PDF-"], "資料.pdf", { type: "application/pdf" }),
            ],
          },
        },
      );
      await screen.findByText("資料.pdf");
    };

    it("オンにしてからオフに戻しても、本文・画像・PDF が残っている", async () => {
      await renderWithInput();

      fireEvent.click(externalUrlSwitch());
      expect(screen.queryByText("test.png")).toBeNull();
      expect(screen.queryByText("資料.pdf")).toBeNull();

      fireEvent.click(externalUrlSwitch());
      expect(
        screen.getByDisplayValue("川で魚を観察しました"),
      ).toBeInTheDocument();
      expect(screen.getByText("test.png")).toBeInTheDocument();
      expect(screen.getByText("資料.pdf")).toBeInTheDocument();
    });

    it("オンのまま投稿すると、残っている本文・画像・PDF は送信しない", async () => {
      await renderWithInput();

      fireEvent.click(externalUrlSwitch());
      fireEvent.change(screen.getByLabelText(/外部URL/), {
        target: { value: "https://example.com/report" },
      });
      fireEvent.click(screen.getByRole("button", { name: "レポートを投稿" }));

      await waitFor(() => expect(createReport).toHaveBeenCalledTimes(1));
      expect(createReport).toHaveBeenCalledWith({
        eventId: EVENT_ID,
        content: "外部サイトでレポートを公開しています。",
        externalUrls: ["https://example.com/report"],
      });
      expect(uploadFile).not.toHaveBeenCalled();
    });

    it("オフに戻して投稿すると、残っていた内容を送信し、外部URLは送信しない", async () => {
      vi.mocked(uploadFile).mockImplementation(async (file) => ({
        objectKey: `key/${file.name}`,
        filename: file.name,
      }));
      await renderWithInput();

      fireEvent.click(externalUrlSwitch());
      fireEvent.change(screen.getByLabelText(/外部URL/), {
        target: { value: "https://example.com/report" },
      });
      fireEvent.click(externalUrlSwitch());
      fireEvent.click(screen.getByRole("button", { name: "レポートを投稿" }));

      await waitFor(() => expect(createReport).toHaveBeenCalledTimes(1));
      expect(createReport).toHaveBeenCalledWith({
        eventId: EVENT_ID,
        content: "川で魚を観察しました",
        imageObjectKeys: ["key/test.png"],
        imageFilenames: ["test.png"],
        pdfObjectKeys: ["key/資料.pdf"],
        pdfFilenames: ["資料.pdf"],
      });
    });
  });
});
