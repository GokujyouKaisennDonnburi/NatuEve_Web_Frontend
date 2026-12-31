import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GuidelineChecklistSection } from "@/components/organisms/guideline/GuidelineChecklistSection";
import { GuidelineEventPostSection } from "@/components/organisms/guideline/GuidelineEventPostSection";

describe("投稿ガイドラインの希少な生き物の場所（#557）", () => {
  it("開催場所の節に、生息地で開く場合の例外がある", () => {
    render(<GuidelineEventPostSection />);

    const section = screen
      .getByRole("heading", { name: /開催場所を正確に入力する/ })
      .closest("section");
    expect(section).toHaveTextContent("希少な生き物の生息地で開く場合");
    expect(section).toHaveTextContent("市区町村までにしてください");
  });

  it("投稿前チェックリストに、希少な生き物の場所の項目がある", () => {
    render(<GuidelineChecklistSection />);

    expect(
      screen.getByRole("checkbox", {
        name: "希少な生き物の場所が分かる情報が含まれていない",
      }),
    ).toBeInTheDocument();
  });
});
