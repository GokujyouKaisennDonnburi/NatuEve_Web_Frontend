import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FilterPillButton } from "@/components/atoms/FilterPillButton";

// 「地域」「絞り込み」で共用する文字のみのピル型ボタンを検証する。
// 選択内容・件数を含むラベルの組み立ては eventFilterCount のテストで確認するため、
// ここでは label の表示と押下の委譲のみを確認する。
describe("FilterPillButton", () => {
  it("label を表示する", () => {
    render(<FilterPillButton label="絞り込み：ホタル" onClick={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: "絞り込み：ホタル" }),
    ).toBeInTheDocument();
  });

  it("押下で onClick が呼ばれる", () => {
    const onClick = vi.fn();
    render(<FilterPillButton label="地域" onClick={onClick} />);

    fireEvent.click(screen.getByRole("button", { name: "地域" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
