import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { RegionFilterModal } from "@/components/organisms/RegionFilterModal";

const createProps = () => ({
  isOpen: true,
  onOpenChange: vi.fn(),
  selectedRegions: [] as string[],
  selectedPrefectures: [] as string[],
  selectedCities: [] as string[],
  onRegionsChange: vi.fn(),
  onPrefecturesChange: vi.fn(),
  onCitiesChange: vi.fn(),
  expandedRegions: [] as string[],
  expandedPrefectures: [] as string[],
  onToggleRegion: vi.fn(),
  onTogglePrefecture: vi.fn(),
  onClear: vi.fn(),
  onApply: vi.fn(),
});

// 地域選択モーダルの容器としての挙動を検証する。
// 中身の地域ツリーの操作は RegionFilter、開閉の操作性は useModalDialog の確認に委ねるため、
// ここではページから渡されたハンドラーへの委譲と開閉表示のみを確認する。
describe("RegionFilterModal", () => {
  it("isOpen=false ではダイアログが支援技術・操作の対象外になる", () => {
    const props = createProps();
    render(<RegionFilterModal {...props} isOpen={false} />);

    // aria-hidden により支援技術の対象外になる
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    // 閉じている間もアンマウントせず DOM に保持される(常時マウント方式)
    expect(screen.getByRole("dialog", { hidden: true })).toBeInTheDocument();
  });

  it("閉じるボタン押下で onOpenChange に false が渡される", () => {
    const props = createProps();
    render(<RegionFilterModal {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "地域を閉じる" }));

    expect(props.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("Escape 押下で onOpenChange に false が渡される", () => {
    const props = createProps();
    render(<RegionFilterModal {...props} />);

    fireEvent.keyDown(window, { key: "Escape" });

    expect(props.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("閉じた後に開く前の要素へフォーカスが戻る", () => {
    const props = createProps();
    function Host() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setIsOpen(true)}>
            地域を開く
          </button>
          <RegionFilterModal
            {...props}
            isOpen={isOpen}
            onOpenChange={setIsOpen}
          />
        </>
      );
    }
    render(<Host />);

    const opener = screen.getByRole("button", { name: "地域を開く" });
    opener.focus();
    fireEvent.click(opener);
    // 開いた直後は閉じるボタンへフォーカスが当たる
    expect(screen.getByRole("button", { name: "地域を閉じる" })).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: "地域を閉じる" }));
    expect(opener).toHaveFocus();
  });

  it("クリアボタン押下で onClear が呼ばれる", () => {
    const props = createProps();
    render(<RegionFilterModal {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "クリア" }));

    expect(props.onClear).toHaveBeenCalledTimes(1);
  });

  it("絞り込みボタン押下で onApply が呼ばれる", () => {
    const props = createProps();
    render(<RegionFilterModal {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "絞り込み" }));

    expect(props.onApply).toHaveBeenCalledTimes(1);
  });

  it("クリアと絞り込みのボタン行は本文(地域ツリー)より上に表示される", () => {
    const props = createProps();
    render(<RegionFilterModal {...props} />);

    const clearButton = screen.getByRole("button", { name: "クリア" });
    const firstRegionCheckbox = screen.getByRole("checkbox", {
      name: "北海道（地方）",
    });

    expect(
      clearButton.compareDocumentPosition(firstRegionCheckbox) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("地域ツリーの選択状態が RegionFilter に渡る", () => {
    const props = createProps();
    render(
      <RegionFilterModal
        {...props}
        expandedRegions={["近畿"]}
        selectedPrefectures={["大阪府"]}
      />,
    );

    // 展開された地方に含まれる都道府県のチェック状態が反映される
    const osakaCheckbox = screen.getByRole("checkbox", { name: "大阪府" });
    expect(osakaCheckbox).toHaveAttribute("data-state", "checked");
  });
});
