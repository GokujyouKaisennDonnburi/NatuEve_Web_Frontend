import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BackToSearchButton } from "@/components/molecules/BackToSearchButton";

// 戻り先の見出し。jsdom はレイアウト計算を持たないため、上端の位置をスタブで作る
const createHeading = (top: number) => {
  const element = document.createElement("h1");
  element.tabIndex = -1;
  document.body.appendChild(element);
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
    top,
    bottom: top + 58,
    left: 0,
    right: 0,
    width: 0,
    height: 58,
    x: 0,
    y: top,
    toJSON: () => ({}),
  } as DOMRect);
  return { element, ref: { current: element } };
};

const stubReducedMotion = (reduce: boolean) => {
  vi.stubGlobal(
    "matchMedia",
    (query: string) =>
      ({
        matches: reduce && query === "(prefers-reduced-motion: reduce)",
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
};

beforeEach(() => {
  Object.defineProperty(window, "scrollY", { value: 2000, configurable: true });
  document.documentElement.style.setProperty("--site-header-height", "56px");
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.documentElement.style.removeProperty("--site-header-height");
});

// 押したときの移動先とフォーカス、隠れているときの扱いを検証する。
// 出す・隠すの判定は useBackToSearchVisibility のテストで確認する。
describe("BackToSearchButton", () => {
  it("押すと見出しの上端がヘッダーの下端から 16px 下に来る位置へ滑らかに移動し、見出しにフォーカスする", () => {
    stubReducedMotion(false);
    const heading = createHeading(-1500);
    render(<BackToSearchButton targetRef={heading.ref} visible />);

    fireEvent.click(screen.getByRole("button", { name: "検索に戻る" }));

    // -1500 + 2000 - 56 - 16 = 428
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 428,
      behavior: "smooth",
    });
    expect(heading.element).toHaveFocus();
  });

  it("動きを減らす設定のときは一瞬で移動する", () => {
    stubReducedMotion(true);
    const heading = createHeading(-1500);
    render(<BackToSearchButton targetRef={heading.ref} visible />);

    fireEvent.click(screen.getByRole("button", { name: "検索に戻る" }));

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 428,
      behavior: "instant",
    });
  });

  it("隠れているときも Tab で到達できるよう、display や visibility ではなく opacity で隠す", () => {
    stubReducedMotion(false);
    const heading = createHeading(-1500);
    render(<BackToSearchButton targetRef={heading.ref} visible={false} />);

    const button = screen.getByRole("button", { name: "検索に戻る" });
    expect(button).toHaveClass(
      "opacity-0",
      "pointer-events-none",
      "focus-visible:opacity-100",
    );
    expect(button).not.toHaveClass("hidden");
    expect(button).not.toHaveClass("invisible");
  });
});
