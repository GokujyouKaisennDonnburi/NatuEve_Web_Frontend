import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import AboutTeamPage, { metadata } from "@/app/(main)/about-team/page";
import { SiteFooter } from "@/components/layouts/SiteFooter";
import { AboutOperatingInfoSection } from "@/components/organisms/about/AboutOperatingInfoSection";
import { ABOUT_TEAM_DESCRIPTION } from "@/constants/config";

const getHref = (name: string) =>
  screen.getByRole("link", { name }).getAttribute("href");

describe("運営団体について（#549）", () => {
  it("専用のタイトル・description・canonical を設定し、noindex を付けない", () => {
    expect(metadata.title).toBe("運営団体について");
    expect(metadata.description).toBe(ABOUT_TEAM_DESCRIPTION);
    expect(metadata.alternates?.canonical).toBe("/about-team");
    expect(metadata.robots).toBeUndefined();
  });

  it("見出しが h1・h2・h3 の順に並ぶ", () => {
    render(<AboutTeamPage />);

    expect(
      screen
        .getAllByRole("heading")
        .map((heading) => [heading.tagName, heading.textContent]),
    ).toEqual([
      ["H1", "運営団体について"],
      ["H2", "団体について"],
      ["H2", "これからの運営"],
      ["H3", "卒業後も続ける開発と運営"],
      ["H3", "自然への入り口づくり"],
      ["H3", "使う人の声を生かした改善"],
      ["H2", "お問い合わせ"],
    ]);
  });

  it("ページ内のリンクが正しい先を指す", () => {
    render(<AboutTeamPage />);

    expect(getHref("なちゅいべ")).toBe("/about");
    expect(getHref("お問い合わせページへ")).toBe("/contact");
  });

  it("フッターの「運営団体について」だけがこのページを指す", () => {
    render(<SiteFooter />);

    expect(getHref("運営団体について")).toBe("/about-team");
    expect(getHref("なちゅぽーたるへ")).toBe("/coming-soon");
    expect(getHref("よくある質問")).toBe("/coming-soon");
  });

  it("/about の運営情報から移動でき、メールアドレスが正しい", () => {
    render(<AboutOperatingInfoSection />);

    expect(getHref("運営団体について詳しく見る")).toBe("/about-team");
    expect(getHref("natueve-info@natuportal.org")).toBe(
      "mailto:natueve-info@natuportal.org",
    );
  });
});
