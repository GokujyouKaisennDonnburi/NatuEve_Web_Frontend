import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EventListControls } from "@/components/organisms/EventListControls";

const sortOptions = [
  { value: "event_date", label: "開催日が近い順" },
  { value: "created_at", label: "投稿が新しい順" },
];

const createProps = () => ({
  searchInitialValue: "",
  onSearch: vi.fn(),
  onRegionClick: vi.fn(),
  regionFilterLabel: "地域",
  hasReport: false,
  onHasReportToggle: vi.fn(),
  sortOptions,
  sortValue: "event_date",
  onSortChange: vi.fn(),
  onFilterClick: vi.fn(),
  conditionFilterLabel: "絞り込み",
});

// 検索バー・地域/検索/活動レポートあり/絞り込みボタン・並び替えをまとめて扱うコンテナの挙動を検証する。
// それぞれの内部仕様は各コンポーネントのテストで確認済みのため、
// ここではページから渡されたハンドラーへの委譲と、検索確定時の trim、並び順を確認する。
describe("EventListControls", () => {
  it("開催日が近い順が選択状態で表示される", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    expect(screen.getByRole("combobox", { name: "並び替え" })).toHaveValue(
      "event_date",
    );
  });

  it("初期値が検索入力欄に反映される", () => {
    const props = createProps();
    render(<EventListControls {...props} searchInitialValue="ホタル" />);

    expect(screen.getByRole("searchbox")).toHaveValue("ホタル");
  });

  it("検索ボタン押下で入力値が onSearch に渡される", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "干潟" },
    });
    fireEvent.click(screen.getByRole("button", { name: "検索" }));

    expect(props.onSearch).toHaveBeenCalledTimes(1);
    expect(props.onSearch).toHaveBeenCalledWith("干潟");
  });

  it("検索ボタン押下で入力値の前後空白を trim して onSearch に渡される", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "  干潟  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "検索" }));

    expect(props.onSearch).toHaveBeenCalledTimes(1);
    expect(props.onSearch).toHaveBeenCalledWith("干潟");
  });

  it("Enter 押下でも入力値の前後空白を trim して onSearch に渡される", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "  ホタル  " } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(props.onSearch).toHaveBeenCalledTimes(1);
    expect(props.onSearch).toHaveBeenCalledWith("ホタル");
  });

  it("検索確定後、入力欄は trim 済みの値に整形される", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "  干潟  " },
    });
    fireEvent.click(screen.getByRole("button", { name: "検索" }));

    // 入力欄が一覧に反映済みの検索クエリと一致する
    expect(screen.getByRole("searchbox")).toHaveValue("干潟");
  });

  it("入力欄と検索ボタンを隣り合わせ、入力欄→検索→地域→活動レポートあり→絞り込み→並び替え の順に並ぶ", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    const input = screen.getByRole("searchbox");
    const regionButton = screen.getByRole("button", { name: "地域" });
    const searchButton = screen.getByRole("button", { name: "検索" });
    const reportButton = screen.getByRole("button", {
      name: "活動レポートあり",
    });
    const filterButton = screen.getByRole("button", { name: "絞り込み" });
    const sortSelect = screen.getByRole("combobox", { name: "並び替え" });

    expect(
      input.compareDocumentPosition(searchButton) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      searchButton.compareDocumentPosition(regionButton) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      regionButton.compareDocumentPosition(reportButton) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      reportButton.compareDocumentPosition(filterButton) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      filterButton.compareDocumentPosition(sortSelect) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("並び替えの変更で onSortChange に選択値が渡される", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    fireEvent.change(screen.getByRole("combobox", { name: "並び替え" }), {
      target: { value: "event_date" },
    });

    expect(props.onSortChange).toHaveBeenCalledTimes(1);
    expect(props.onSortChange).toHaveBeenCalledWith("event_date");
  });

  it("絞り込みボタン押下で onFilterClick が呼ばれる", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "絞り込み" }));

    expect(props.onFilterClick).toHaveBeenCalledTimes(1);
  });

  it("適用済みの条件がないとき絞り込みボタンは「絞り込み」と表示される", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    expect(
      screen.getByRole("button", { name: "絞り込み" }),
    ).toBeInTheDocument();
  });

  it("絞り込みボタンには渡されたラベルが表示される", () => {
    const props = createProps();
    render(
      <EventListControls {...props} conditionFilterLabel="絞り込み（2）" />,
    );

    expect(
      screen.getByRole("button", { name: "絞り込み（2）" }),
    ).toBeInTheDocument();
  });

  it("地域ボタン押下で onRegionClick が呼ばれる", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "地域" }));

    expect(props.onRegionClick).toHaveBeenCalledTimes(1);
  });

  it("適用済みの地域がないとき地域ボタンは「地域」と表示される", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    expect(screen.getByRole("button", { name: "地域" })).toBeInTheDocument();
  });

  it("地域ボタンには渡されたラベルが表示される", () => {
    const props = createProps();
    render(<EventListControls {...props} regionFilterLabel="地域：北海道" />);

    expect(
      screen.getByRole("button", { name: "地域：北海道" }),
    ).toBeInTheDocument();
  });

  it("活動レポートありボタン押下で onHasReportToggle が呼ばれる", () => {
    const props = createProps();
    render(<EventListControls {...props} />);

    fireEvent.click(screen.getByRole("button", { name: "活動レポートあり" }));

    expect(props.onHasReportToggle).toHaveBeenCalledTimes(1);
  });

  it("活動レポートありボタンの押下状態に hasReport が反映される", () => {
    const props = createProps();
    const { rerender } = render(<EventListControls {...props} />);
    const reportButton = screen.getByRole("button", {
      name: "活動レポートあり",
    });
    expect(reportButton).toHaveAttribute("aria-pressed", "false");

    rerender(<EventListControls {...props} hasReport />);
    expect(reportButton).toHaveAttribute("aria-pressed", "true");
  });
});
