import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  countTextLines,
  EventDetailTitle,
} from "@/components/molecules/event-detail/EventDetailTitle";

const LINE_HEIGHT = 40;

// jsdom はレイアウトを計算しないため、折り返し後の高さと行の高さを差し替える
const mockTitleLines = (lines: number) => {
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(
    lines * LINE_HEIGHT,
  );
  vi.spyOn(window, "getComputedStyle").mockReturnValue({
    lineHeight: `${LINE_HEIGHT}px`,
  } as CSSStyleDeclaration);
};

describe("countTextLines", () => {
  it("高さを行の高さで割った行数を返す", () => {
    expect(countTextLines(120, 40)).toBe(3);
    expect(countTextLines(159.5, 40)).toBe(4);
  });

  it("行の高さが取れないときは 0 を返す", () => {
    expect(countTextLines(120, 0)).toBe(0);
    expect(countTextLines(120, Number.NaN)).toBe(0);
  });
});

describe("EventDetailTitle", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("3行に収まるときは省略せず、吹き出しも出さない", () => {
    mockTitleLines(3);
    render(<EventDetailTitle title="ヌートリア捕獲" />);

    const heading = screen.getByText("ヌートリア捕獲");
    expect(heading.tagName).toBe("H1");
    expect(heading).not.toHaveClass("line-clamp-2");
    fireEvent.focus(heading);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("4行以上になるときは2行で省略し、吹き出しで全文を出す", () => {
    const longTitle = "とても長いイベントタイトル".repeat(10);
    mockTitleLines(4);
    render(<EventDetailTitle title={longTitle} />);

    const heading = screen.getByText(longTitle);
    expect(heading).toHaveClass("line-clamp-2");
    // jsdom ではマウスオーバーの判定が難しいため、吹き出しを開くきっかけとして focus を送る
    // （h1 はフォーカスできないため、キーボードで開けることの確認ではない）
    fireEvent.focus(heading);
    expect(screen.getByRole("tooltip")).toHaveTextContent(longTitle);
    // 見た目だけの省略のため、要素の文字は全文のまま
    expect(heading).toHaveTextContent(longTitle);
  });
});
