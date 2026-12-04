import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { FilterModal } from "@/components/organisms/FilterModal";

const allTags = [
  { id: "tag-1", name: "ホタル" },
  { id: "tag-2", name: "干潟" },
];

const createProps = () => ({
  isOpen: true,
  onOpenChange: vi.fn(),
  allTags,
  frequentTags: allTags,
  tagFilterKey: 0,
  selectedTagIds: [] as string[],
  onTagSelect: vi.fn(),
  selectedStatuses: [] as string[],
  onStatusChange: vi.fn(),
  freeOnly: false,
  onFreeOnlyChange: vi.fn(),
  minPrice: undefined,
  maxPrice: undefined,
  onMinPriceChange: vi.fn(),
  onMaxPriceChange: vi.fn(),
  onClear: vi.fn(),
  onApply: vi.fn(),
});

// 絞り込みモーダルの容器としての挙動を検証する。
// 中身の各フィルターの操作は TagFilter / StatusFilter / PriceFilter のテストに委ねるため、
// ここではページから渡されたハンドラーへの委譲と開閉表示のみを確認する。
describe("FilterModal", () => {
  it("isOpen=false ではダイアログが支援技術・操作の対象外になる", () => {
    const props = createProps();
    render(<FilterModal {...props} isOpen={false} />);

    // aria-hidden により支援技術の対象外になる
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    // 閉じている間もアンマウントせず DOM に保持される(常時マウント方式)
    expect(screen.getByRole("dialog", { hidden: true })).toBeInTheDocument();
  });

  it("閉じている間も TagFilter の入力途中のテキストが保持される", () => {
    const props = createProps();
    const { rerender } = render(<FilterModal {...props} />);

    fireEvent.change(screen.getByPlaceholderText("タグを検索（例: 双眼鏡）"), {
      target: { value: "ホタル" },
    });
    rerender(<FilterModal {...props} isOpen={false} />);
    rerender(<FilterModal {...props} />);

    // 本文は閉じている間もアンマウントされず、ドラフト選択と同様に入力状態も保持される
    expect(screen.getByPlaceholderText("タグを検索（例: 双眼鏡）")).toHaveValue(
      "ホタル",
    );
  });

  it("閉じるボタン押下で onOpenChange に false が渡される", () => {
    const props = createProps();
    render(<FilterModal {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "絞り込みを閉じる" }));

    expect(props.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("Escape 押下で onOpenChange に false が渡される", () => {
    const props = createProps();
    render(<FilterModal {...props} />);

    fireEvent.keyDown(window, { key: "Escape" });

    expect(props.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("クリアボタン押下で onClear が呼ばれる", () => {
    const props = createProps();
    render(<FilterModal {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "クリア" }));

    expect(props.onClear).toHaveBeenCalledTimes(1);
  });

  it("絞り込みボタン押下で onApply が呼ばれる", () => {
    const props = createProps();
    render(<FilterModal {...props} />);

    // タイトル直下の「絞り込み」ボタン。閉じるボタンは名前が「絞り込みを閉じる」のため一意
    fireEvent.click(screen.getByRole("button", { name: "絞り込み" }));

    expect(props.onApply).toHaveBeenCalledTimes(1);
  });

  it("開催状態の選択で onStatusChange が呼ばれる", () => {
    const props = createProps();
    render(<FilterModal {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "開催前" }));

    expect(props.onStatusChange).toHaveBeenCalledTimes(1);
    expect(props.onStatusChange).toHaveBeenCalledWith(["upcoming"]);
  });
});
