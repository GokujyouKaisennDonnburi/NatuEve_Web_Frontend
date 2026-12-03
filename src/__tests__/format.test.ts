import { describe, it, expect } from "vitest";
import { formatEventCost, formatNumber } from "@/utils/format";

describe("formatNumber", () => {
  it("formats a number using ja-JP locale", () => {
    expect(formatNumber(12345)).toBe("12,345");
  });

  it("formats zero", () => {
    expect(formatNumber(0)).toBe("0");
  });

  it("formats a negative number", () => {
    expect(formatNumber(-1234)).toBe("-1,234");
  });
});

describe("formatEventCost", () => {
  it("カテゴリと金額を「カテゴリ：金額」で表示する", () => {
    expect(formatEventCost({ category: "大人", cost: 1500 })).toBe(
      "大人：1,500円",
    );
  });

  it("0円は「無料」と表示する", () => {
    expect(formatEventCost({ category: "子ども", cost: 0 })).toBe(
      "子ども：無料",
    );
  });

  it("カテゴリが空なら金額だけを表示する", () => {
    expect(formatEventCost({ category: "  ", cost: 500 })).toBe("500円");
  });
});
