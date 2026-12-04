import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { GuideUrlCopyCard } from "@/components/molecules/guide/GuideUrlCopyCard";
import {
  SMARTPHONE_GUIDE_URL,
  SMARTPHONE_GUIDE_URL_DISPLAY,
} from "@/constants/pwa";

vi.mock("sonner", () => ({ toast: { error: vi.fn() } }));

// jsdom には navigator.clipboard が無いため、書き込みを記録するスタブに差し替える。
const writeText = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  writeText.mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
});

describe("GuideUrlCopyCard の URL コピー（#487）", () => {
  it("ボタンを押すとコピー対象の URL がクリップボードに書き込まれる", async () => {
    render(
      <GuideUrlCopyCard
        urlDisplay={SMARTPHONE_GUIDE_URL_DISPLAY}
        url={SMARTPHONE_GUIDE_URL}
      >
        <ol>
          <li>URLをコピー</li>
        </ol>
      </GuideUrlCopyCard>,
    );

    // 表示はスキームを除いた URL、コピーは絶対 URL を行う。
    expect(screen.getByText(SMARTPHONE_GUIDE_URL_DISPLAY)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "URLをコピーする" }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(SMARTPHONE_GUIDE_URL);
    });
    expect(
      screen.getByRole("button", { name: "コピーしました" }),
    ).toBeInTheDocument();
  });

  it("コピーに失敗したらトーストで案内し、ボタンの文言は変わらない", async () => {
    writeText.mockRejectedValue(new Error("failed"));

    render(
      <GuideUrlCopyCard
        urlDisplay={SMARTPHONE_GUIDE_URL_DISPLAY}
        url={SMARTPHONE_GUIDE_URL}
      >
        <ol>
          <li>URLをコピー</li>
        </ol>
      </GuideUrlCopyCard>,
    );

    fireEvent.click(screen.getByRole("button", { name: "URLをコピーする" }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "URLをコピーできませんでした。アドレスバーからコピーしてください。",
      );
    });
    expect(
      screen.getByRole("button", { name: "URLをコピーする" }),
    ).toBeInTheDocument();
  });
});
