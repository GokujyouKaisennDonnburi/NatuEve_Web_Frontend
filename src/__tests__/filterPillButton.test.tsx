import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FilterPillButton } from "@/components/atoms/FilterPillButton";

// 「地域」「活動レポートあり」「絞り込み」で共用する文字のみのピル型ボタンを検証する。
// 選択内容・件数を含むラベルの組み立ては eventFilterCount のテストで確認するため、
// ここでは label・shortLabel の表示、トグル状態と押下の委譲のみを確認する。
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

  it("pressed を指定しないときはトグルボタンとして扱わない", () => {
    render(<FilterPillButton label="地域" onClick={vi.fn()} />);

    expect(screen.getByRole("button", { name: "地域" })).not.toHaveAttribute(
      "aria-pressed",
    );
  });

  it("pressed の値が aria-pressed に反映される", () => {
    const { rerender } = render(
      <FilterPillButton
        label="活動レポートあり"
        pressed={false}
        onClick={vi.fn()}
      />,
    );
    const button = screen.getByRole("button", { name: "活動レポートあり" });
    expect(button).toHaveAttribute("aria-pressed", "false");

    rerender(
      <FilterPillButton label="活動レポートあり" pressed onClick={vi.fn()} />,
    );
    expect(button).toHaveAttribute("aria-pressed", "true");
  });

  it("shortLabel を指定すると短い表記も描画し、読み上げ名は label を使う", () => {
    render(
      <FilterPillButton
        label="活動レポートあり"
        shortLabel="レポートあり"
        onClick={vi.fn()}
      />,
    );

    const button = screen.getByRole("button", { name: "活動レポートあり" });
    // toHaveTextContent は部分一致で「活動レポートあり」にも一致するため、それぞれの表記を完全一致で探す
    expect(within(button).getByText("レポートあり")).toBeInTheDocument();
    expect(within(button).getByText("活動レポートあり")).toBeInTheDocument();
  });
});
