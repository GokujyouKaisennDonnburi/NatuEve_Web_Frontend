import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import PrivacyPage, { metadata } from "@/app/(main)/privacy/page";
import { PrivacyPolicyModal } from "@/components/molecules/PrivacyPolicyModal";
import { PRIVACY_DESCRIPTION } from "@/constants/config";
import { PRIVACY_POLICY } from "@/constants/privacyPolicy";

afterEach(cleanup);

// 画面に出る順の、見出し・段落・箇条書きの文字列
const getTexts = (root: HTMLElement) =>
  Array.from(root.querySelectorAll("h2, h3, h4, p, li")).map(
    (element) => element.textContent,
  );

describe("/privacy", () => {
  it("専用の title・description と canonical を設定する", () => {
    expect(metadata.title).toBe("プライバシーポリシー");
    expect(metadata.description).toBe(PRIVACY_DESCRIPTION);
    expect(metadata.alternates?.canonical).toBe("/privacy");
    expect(metadata).not.toHaveProperty("robots");
  });

  it("h1 が文書名、h2 が章の見出しになる", () => {
    render(<PrivacyPage />);

    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      PRIVACY_POLICY.title,
    );
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(
      PRIVACY_POLICY.sections.length,
    );
  });

  it("対象のアプリとデータ保存先のリージョンが書かれている", () => {
    render(<PrivacyPage />);

    expect(
      screen.getByText(
        "本ポリシーは、本サービスのWebサイトおよびAndroidアプリに適用されます。",
      ),
    ).toBeTruthy();
    expect(
      screen.getByText("利用するデータ保存先のリージョン：東京（日本）"),
    ).toBeTruthy();
  });

  // 段落以外や文の途中に URL を書くとリンクにならないため、文面全体から URL を集めて比べる
  it("文面に含まれる URL をすべてリンクで表示する", () => {
    const urls = JSON.stringify(PRIVACY_POLICY).match(
      /https?:\/\/[\w./?=&%#~-]+/g,
    );
    render(<PrivacyPage />);

    const linkedUrls = screen
      .getAllByRole("link")
      .map((link) => link.getAttribute("href"))
      .filter((href) => href?.startsWith("http"));

    expect(urls).not.toBeNull();
    expect(linkedUrls).toEqual(urls);
  });

  it("サインイン画面のモーダルと同じ本文を表示する", () => {
    const page = render(<PrivacyPage />);
    const pageTexts = getTexts(page.container);
    page.unmount();

    render(<PrivacyPolicyModal isOpen onOpenChange={vi.fn()} />);
    const dialog = screen.getByRole("dialog", { name: PRIVACY_POLICY.title });
    const body = within(dialog).getByRole("region", {
      name: "プライバシーポリシーの本文",
    });

    expect(pageTexts.length).toBeGreaterThan(0);
    expect(getTexts(body)).toEqual(pageTexts);
  });
});
