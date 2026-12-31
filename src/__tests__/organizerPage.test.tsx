import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { metadata } from "@/app/(main)/for-organizers/layout";
import OrganizerPage from "@/app/(main)/for-organizers/page";
import { GuidelineChecklistSection } from "@/components/organisms/guideline/GuidelineChecklistSection";
import { EVENT_LIST_HERO_SLIDES } from "@/constants/eventListHero";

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

const getHrefs = (name: string) =>
  screen
    .getAllByRole("link", { name })
    .map((link) => link.getAttribute("href"));

describe("主催者の方へ（#528）", () => {
  it("専用のタイトル・description・canonical を設定し、noindex を付けない", () => {
    expect(metadata.title).toBe("主催者の方へ");
    expect(metadata.description).toContain("なちゅいべでは");
    expect(metadata.alternates?.canonical).toBe("/for-organizers");
    expect(metadata.robots).toBeUndefined();
  });

  it("イベント一覧のヒーローの「説明を読む（主催者向け）」がこのページを指す", () => {
    const slide = EVENT_LIST_HERO_SLIDES.find(({ id }) => id === "organizer");

    expect(slide?.secondaryLinks[0]).toMatchObject({
      ariaLabel: "説明を読む（主催者向け）",
      href: "/for-organizers",
    });
  });

  it("サイト内のリンクが正しい先を指す", () => {
    render(<OrganizerPage />);

    expect(getHrefs("イベントを投稿する")).toEqual([
      "/event-post",
      "/event-post",
    ]);
    expect(getHrefs("お問い合わせ")).toEqual(["/contact", "/contact"]);
    expect(getHrefs("投稿ガイドラインを読む")).toEqual(["/guideline"]);
    expect(getHrefs("投稿前チェックリスト")).toEqual(["/guideline#checklist"]);
    expect(getHrefs("よくある質問")).toEqual(["/faq"]);
  });

  it("チェックリストのリンク先の id がガイドラインにある", () => {
    const { container } = render(<GuidelineChecklistSection />);

    expect(container.querySelector("#checklist")).not.toBeNull();
  });

  it.each([
    ["動画で概要を見る", "https://www.youtube.com/watch?v=FAv3_o5Gfao"],
    [
      "使い方の動画をまとめて見る",
      "https://youtube.com/playlist?list=PLLNQxiP4zvhM",
    ],
    [/^投稿画面の使い方/, "https://youtube.com/shorts/Sosiewe0pNg"],
    [/^レポート画面の使い方/, "https://youtube.com/shorts/PCDPhAcqMH0"],
  ])("動画「%s」を新しいタブで開く", (name, href) => {
    render(<OrganizerPage />);

    const link = screen.getByRole("link", { name });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("サーバーが返す HTML に本文と、閉じた状態のよくある質問の答えを含む", () => {
    const html = renderToStaticMarkup(<OrganizerPage />);

    expect(html).toContain("自然が好きなみんなへ。");
    expect(html).toContain("【緊急時の連絡先】");
    expect(html).toContain(
      "確認メールのリンクから申し込みを確定してもらいます。",
    );
    expect(html).not.toContain("<details open");
  });

  it("よくある質問に、投稿する前の質問だけを載せる（#557）", () => {
    const { container } = render(<OrganizerPage />);

    expect(
      [...container.querySelectorAll("summary")].map(
        (summary) => summary.textContent,
      ),
    ).toEqual([
      "団体の紹介だけを載せられますか？",
      "他の申し込みサイトと一緒に使えますか？",
      "参加する人に登録は必要ですか？",
      "参加費用の集金もできますか？",
    ]);
  });

  it("ひな形の見出しが、入力欄のラベルを兼ねる", () => {
    render(<OrganizerPage />);

    expect(
      screen.getByRole("heading", { level: 3, name: "説明文のひな形" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("textbox", { name: "説明文のひな形" }),
    ).toBeInTheDocument();
  });

  it("ひな形をコピーし、結果を伝える", async () => {
    render(<OrganizerPage />);
    fireEvent.click(screen.getByRole("button", { name: "ひな形をコピーする" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("コピーしました");
    });
    expect(writeText).toHaveBeenCalledWith(
      screen.getByRole<HTMLTextAreaElement>("textbox").value,
    );
  });

  it("もう一度コピーするときは、結果をいったん消してから伝え直す", async () => {
    render(<OrganizerPage />);
    const button = screen.getByRole("button", { name: "ひな形をコピーする" });
    fireEvent.click(button);
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("コピーしました");
    });

    fireEvent.click(button);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent("コピーしました");
    });
  });

  it("コピーに失敗したら、ひな形を選択した状態にして案内する", async () => {
    writeText.mockRejectedValue(new Error("failed"));
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(<OrganizerPage />);
    fireEvent.click(screen.getByRole("button", { name: "ひな形をコピーする" }));

    await waitFor(() => {
      expect(screen.getByRole("status")).toHaveTextContent(
        "ひな形を選択しました。そのままコピーしてお使いください",
      );
    });
    const textarea = screen.getByRole<HTMLTextAreaElement>("textbox");
    expect(textarea).toHaveFocus();
    expect(textarea.selectionStart).toBe(0);
    expect(textarea.selectionEnd).toBe(textarea.value.length);
  });
});
