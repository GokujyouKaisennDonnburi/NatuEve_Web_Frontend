import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import FaqPage, { metadata } from "@/app/(main)/faq/page";
import { FAQ_DESCRIPTION } from "@/constants/config";

const CATEGORIES = [
  ["about", "なちゅいべについて", 4],
  ["join", "申し込みと参加", 6],
  ["nature", "生き物を守るために", 2],
  ["post", "イベントの掲載", 5],
  ["report", "活動レポート", 3],
  ["account", "個人情報とアカウント", 4],
  ["security", "セキュリティ・不具合", 8],
] as const;

// 閉じた details の中も調べるため、アクセシビリティツリーではなく DOM から取得する。
const getHrefs = (container: HTMLElement, text: string) =>
  [...container.querySelectorAll("a")]
    .filter((link) => link.textContent === text)
    .map((link) => link.getAttribute("href"));

describe("よくある質問（#556）", () => {
  it("専用のタイトル・description・canonical を設定し、noindex を付けない", () => {
    expect(metadata.title).toBe("よくある質問");
    expect(metadata.description).toBe(FAQ_DESCRIPTION);
    expect(metadata.alternates?.canonical).toBe("/faq");
    expect(metadata.robots).toBeUndefined();
  });

  it("見出しが h1・h2 の順に並ぶ", () => {
    render(<FaqPage />);

    expect(
      screen
        .getAllByRole("heading")
        .map((heading) => [heading.tagName, heading.textContent]),
    ).toEqual([
      ["H1", "よくある質問"],
      ...CATEGORIES.map(([, title]) => ["H2", title]),
      ["H2", "解決しないときは"],
    ]);
  });

  it("目次のリンクが、PC 用・スマホ用ともにそれぞれの分類を指す", () => {
    const { container } = render(<FaqPage />);
    const toc = screen.getByRole("navigation", { name: "質問の種類" });
    const lists = [...toc.querySelectorAll("ul")];

    // 表示する方は CSS で切り替えるため、DOM には2つある。
    expect(lists).toHaveLength(2);
    for (const list of lists) {
      expect(
        [...list.querySelectorAll("a")].map((link) => [
          link.getAttribute("href"),
          link.textContent,
        ]),
      ).toEqual(CATEGORIES.map(([id, title]) => [`#${id}`, title]));
    }
    for (const [id, title] of CATEGORIES) {
      expect(container.querySelector(`#${id} h2`)).toHaveTextContent(title);
    }
  });

  it("7つの分類に32問があり、最初の1問だけが開いている", () => {
    const { container } = render(<FaqPage />);

    for (const [id, , count] of CATEGORIES) {
      expect(container.querySelectorAll(`#${id} details`)).toHaveLength(count);
    }
    expect(container.querySelectorAll("section details")).toHaveLength(32);

    const opened = container.querySelectorAll("details[open]");
    expect(opened).toHaveLength(1);
    expect(opened[0].querySelector("summary")).toHaveTextContent(
      "利用にお金はかかりますか？",
    );
  });

  it("サーバーが返す HTML に、閉じた状態の答えを含む", () => {
    const html = renderToStaticMarkup(<FaqPage />);

    expect(html).toContain("登録なしでも、イベントを探して申し込めます。<br/>");
    expect(html).toContain("何もせず、メールを削除してください。");
  });

  it("答えの中のリンクが正しい先を指す", () => {
    const { container } = render(<FaqPage />);

    expect(getHrefs(container, "ホーム画面に追加する方法")).toEqual([
      "/guide/smartphone",
    ]);
    expect(getHrefs(container, "運営団体について")).toEqual(["/about-team"]);
    expect(getHrefs(container, "載せられるイベントの例を見る")).toEqual([
      "/for-organizers",
    ]);
    expect(getHrefs(container, "主催者の方へ")).toEqual(["/for-organizers"]);
    expect(getHrefs(container, "投稿ガイドライン")).toEqual(["/guideline"]);
    expect(getHrefs(container, "プライバシーポリシー")).toEqual([
      "/privacy",
      "/privacy",
    ]);
    expect(getHrefs(container, "お問い合わせページ")).toEqual([
      "/contact",
      "/contact",
      "/contact",
    ]);
    expect(getHrefs(container, "お問い合わせページへ")).toEqual(["/contact"]);
    expect(getHrefs(container, "natueve-info@natuportal.org")).toEqual(
      Array(4).fill("mailto:natueve-info@natuportal.org"),
    );
  });

  it("環境省のページは新しいタブで開く", () => {
    const { container } = render(<FaqPage />);
    const links = [
      ...container.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]'),
    ];

    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "https://www.env.go.jp/nature/intro/1law/regulation.html",
      "https://www.env.go.jp/nature/intro/2outline/regulation/kisei.html",
    ]);
    for (const link of links) {
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(link).toHaveTextContent("（外部サイト・新しいタブで開きます）");
    }
  });
});
