import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SearchBar } from "@/components/molecules/SearchBar";

// 検索は「検索」ボタン押下または Enter 押下時のみ実行される仕様を検証する。
// 入力変更だけでは onSearch が呼ばれず、API リクエストが発生しないことを保証する。
describe("SearchBar", () => {
  it("actions スロットの要素が入力欄と検索ボタンの間に表示される", () => {
    render(
      <SearchBar
        onSearch={vi.fn()}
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
    render(<SearchBar onSearch={vi.fn()} />);

    expect(
      screen.queryByRole("button", { name: "地域" }),
    ).not.toBeInTheDocument();
  });

  it("入力変更だけでは onSearch が呼ばれない", () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "ホタル" },
    });

    expect(onSearch).not.toHaveBeenCalled();
  });

  it("検索ボタン押下で入力値の前後空白を trim して onSearch が呼ばれる", () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "  ホタル  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "検索" }));

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("ホタル");
  });

  it("Enter 押下でも onSearch が呼ばれる", () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "干潟" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith("干潟");
  });

  it("空白のみの入力で検索すると空文字が渡される", () => {
    const onSearch = vi.fn();
    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "  　 " },
    });
    fireEvent.click(screen.getByRole("button", { name: "検索" }));

    expect(onSearch).toHaveBeenCalledWith("");
  });
});
