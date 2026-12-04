import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FilterPillButton } from "@/components/atoms/FilterPillButton";

// 「地域」「絞り込み」で共用する文字のみのピル型ボタンを検証する。
describe("FilterPillButton", () => {
  it("count が 0 のとき label のみを表示する", () => {
    render(<FilterPillButton label="絞り込み" onClick={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: "絞り込み" }),
    ).toBeInTheDocument();
  });

  it("count が 1 以上のとき全角括弧の件数を添えて表示する", () => {
    render(<FilterPillButton label="絞り込み" count={2} onClick={vi.fn()} />);

    expect(
      screen.getByRole("button", { name: "絞り込み（2）" }),
    ).toBeInTheDocument();
  });

  it("押下で onClick が呼ばれる", () => {
    const onClick = vi.fn();
    render(<FilterPillButton label="地域" onClick={onClick} />);

    fireEvent.click(screen.getByRole("button", { name: "地域" }));

    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
