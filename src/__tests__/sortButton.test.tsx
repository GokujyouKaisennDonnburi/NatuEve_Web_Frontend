import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SortButton } from "@/components/atoms/SortButton";

const options = [
  { value: "event_date", label: "開催日が近い順" },
  { value: "created_at", label: "投稿が新しい順" },
];

// ボタン全体をクリック判定にするため、透過 select をボタン全体に被せる構造の
// 挙動を検証する。表示テキストは選択中オプションのラベルで、onChange は
// ネイティブ select の変更時にのみ呼ばれる。
describe("SortButton", () => {
  it("iconOnlyBelowDesktop のときも、選択中のラベルは横長比率用に残し、読み上げ名は「並び替え」のまま", () => {
    render(
      <SortButton
        options={options}
        value="event_date"
        onChange={() => {}}
        iconOnlyBelowDesktop
      />,
    );

    // 縦長比率では CSS で隠し、横長比率でだけ表示する
    const label = screen.getByText("開催日が近い順", { selector: "span" });
    expect(label).toHaveClass("hidden", "desktop:inline");
    expect(
      screen.getByRole("combobox", { name: "並び替え" }),
    ).toBeInTheDocument();
  });

  it("選択中の値のラベルを表示する", () => {
    render(
      <SortButton options={options} value="created_at" onChange={() => {}} />,
    );

    // 選択中の値は option にも同名のテキストが存在するため、表示テキストの span に限定して検証する
    expect(
      screen.getByText("投稿が新しい順", { selector: "span" }),
    ).toBeInTheDocument();
  });

  it("セレクトの変更で選択した値が onChange に渡される", () => {
    const onChange = vi.fn();
    render(
      <SortButton options={options} value="created_at" onChange={onChange} />,
    );

    fireEvent.change(screen.getByRole("combobox", { name: "並び替え" }), {
      target: { value: "event_date" },
    });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith("event_date");
  });

  it("label 指定時は aria-label にその値が使われる", () => {
    render(
      <SortButton
        options={options}
        value="created_at"
        onChange={() => {}}
        label="並び替え"
      />,
    );

    expect(
      screen.getByRole("combobox", { name: "並び替え" }),
    ).toBeInTheDocument();
  });
});
