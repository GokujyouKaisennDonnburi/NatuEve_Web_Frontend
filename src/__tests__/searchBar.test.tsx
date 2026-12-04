import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SearchBar } from "@/components/molecules/SearchBar";

const createProps = () => ({
  value: "",
  onValueChange: vi.fn(),
  onSearch: vi.fn(),
});

// 入力値を親が管理する制御コンポーネントとしての SearchBar を検証する。
// 検索の確定は「検索」ボタン押下または Enter 押下時のみ。
// 入力値の前後空白の除去は呼び出し側(EventListControls)が行うため、
// ここでは入力値をそのまま onSearch へ渡すことを確認する。
describe("SearchBar", () => {
  it("actions スロットの要素が入力欄と検索ボタンの間に表示される", () => {
    render(
      <SearchBar
        {...createProps()}
        actions={<button type="button">地域</button>}
      />,
    );

    // 入力欄より後ろに差し込まれることを DOM 順で確認する
    const input = screen.getByRole("searchbox");
    const actionButton = screen.getByRole("button", { name: "地域" });
    const searchButton = screen.getByRole("button", { name: "検索" });
    expect(
      input.compareDocumentPosition(actionButton) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      actionButton.compareDocumentPosition(searchButton) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("actions を省略した場合は差し込まれた要素を表示しない", () => {
    render(<SearchBar {...createProps()} />);

    expect(
      screen.queryByRole("button", { name: "地域" }),
    ).not.toBeInTheDocument();
  });

  it("入力変更では onValueChange が呼ばれ、検索は実行されない", () => {
    const props = createProps();
    render(<SearchBar {...props} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "ホタル" },
    });

    expect(props.onValueChange).toHaveBeenCalledWith("ホタル");
    expect(props.onSearch).not.toHaveBeenCalled();
  });

  it("検索ボタン押下で現在の入力値をそのまま onSearch に渡す", () => {
    const props = createProps();
    render(<SearchBar {...props} value="  ホタル  " />);

    fireEvent.click(screen.getByRole("button", { name: "検索" }));

    expect(props.onSearch).toHaveBeenCalledTimes(1);
    expect(props.onSearch).toHaveBeenCalledWith("  ホタル  ");
  });

  it("Enter 押下でも現在の入力値をそのまま onSearch に渡す", () => {
    const props = createProps();
    render(<SearchBar {...props} value="干潟" />);

    fireEvent.keyDown(screen.getByRole("searchbox"), { key: "Enter" });

    expect(props.onSearch).toHaveBeenCalledTimes(1);
    expect(props.onSearch).toHaveBeenCalledWith("干潟");
  });
});
