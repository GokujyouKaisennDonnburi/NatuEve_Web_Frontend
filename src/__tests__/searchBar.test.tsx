import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SearchBar } from "@/components/molecules/SearchBar";

const createProps = () => ({
  value: "",
  onValueChange: vi.fn(),
  onSearch: vi.fn(),
});

// 入力欄のみのピルとしての SearchBar を検証する。
// 検索ボタン・地域ボタンは EventListControls が隣に並べて描画するため、
// ここでは Enter での検索確定のみを扱う。
// 入力値の前後空白の除去は呼び出し側(EventListControls)が行うため、
// 入力値をそのまま onSearch へ渡すことも確認する。
describe("SearchBar", () => {
  it("入力変更では onValueChange が呼ばれ、検索は実行されない", () => {
    const props = createProps();
    render(<SearchBar {...props} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "ホタル" },
    });

    expect(props.onValueChange).toHaveBeenCalledWith("ホタル");
    expect(props.onSearch).not.toHaveBeenCalled();
  });

  it("Enter 押下で現在の入力値をそのまま onSearch に渡す", () => {
    const props = createProps();
    render(<SearchBar {...props} value="  干潟  " />);

    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Enter" });

    expect(props.onSearch).toHaveBeenCalledTimes(1);
    expect(props.onSearch).toHaveBeenCalledWith("  干潟  ");
  });
});
