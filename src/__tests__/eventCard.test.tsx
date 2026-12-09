import { fireEvent, render, screen } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EventCard } from "@/components/organisms/EventCard";
import type { EventItem } from "@/types/event";
import { EventThumbnailCard } from "@/components/organisms/EventThumbnailCard";
import type { TagItem } from "@/types/tag";

vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: { href: string; children: ReactNode } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    "href"
  >) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
  // EventCard は遷移中の読み込み表示に useLinkStatus を使う
  useLinkStatus: () => ({ pending: false }),
}));

vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    className,
    onError,
  }: {
    // 静的 import の画像は、Vite ではパスの文字列になる
    src: string | { src: string };
    alt: string;
    className?: string;
    onError?: () => void;
  }) => (
    // biome-ignore lint/performance/noImgElement: テスト用のスタブ
    <img
      src={typeof src === "string" ? src : src.src}
      alt={alt}
      className={className}
      onError={onError}
    />
  ),
}));

const tags: TagItem[] = [
  { id: "tag-1", name: "野鳥観察" },
  { id: "tag-2", name: "とても長いタグ名のイベントタグ" },
  { id: "tag-3", name: "双眼鏡" },
];

const buildEvent = (tags?: TagItem[]): EventItem => ({
  id: "event-1",
  title: "テストイベント",
  eventDate: "2026-12-01T10:00:00+09:00",
  endDate: "2026-12-01T12:00:00+09:00",
  location: "東京都",
  profileId: "user-1",
  hostName: "主催者",
  hostAvatarUrl: "",
  tags,
  status: "open",
  hasReport: false,
});

const makeRect = (width: number) => ({ width }) as DOMRect;

// タグ領域かどうかを判定する関数。新旧のカードでタグ領域のクラスが違うため、カードごとに渡す
type IsTagRow = (element: Element | null) => boolean;

// 今の EventCard のタグ領域
const isEventCardTagRow: IsTagRow = (element) =>
  element?.classList.contains("flex-wrap") ?? false;

// jsdom はレイアウト計算を行わないため、矩形を実測値相当に差し替えて
// 「収まるタグの個数」の計算を再現する。
// タグ幅は 文字数 x 10 + 左右パディング 24px の近似値とする。
// sr-only の読み上げテキストは実レイアウトの幅に影響しないため、幅の近似からは除外する。
const stubRects = (
  containerWidth: number,
  isTagRow: IsTagRow = isEventCardTagRow,
) =>
  vi
    .spyOn(Element.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: Element) {
      // タグ領域
      if (isTagRow(this)) {
        return makeRect(containerWidth);
      }
      // FilterTag 本体と「+N」チップのラッパー(タグ領域の直下)。
      // ラッパーの幅は可視ラベル(+N)から求めるため、最初の子要素のテキストを使う
      if (isTagRow(this.parentElement)) {
        const labelElement = this.firstElementChild ?? this;
        const text = labelElement.textContent ?? "";
        return makeRect(text.length * 10 + 24);
      }
      return makeRect(0);
    });

// jsdom には window.matchMedia が無いため、マッチ状態を切り替えられるスタブに差し替える
const originalMatchMedia = window.matchMedia;
let smMatches = false;

beforeEach(() => {
  smMatches = false;
  window.matchMedia = vi.fn(
    (query: string) =>
      ({
        media: query,
        get matches() {
          return smMatches;
        },
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  if (originalMatchMedia) {
    window.matchMedia = originalMatchMedia;
  } else {
    Reflect.deleteProperty(window, "matchMedia");
  }
});

describe("EventCard のタグ表示", () => {
  it("スマホ幅では全件のタグを折り返して表示する", () => {
    stubRects(150);
    render(<EventCard event={buildEvent(tags)} />);

    for (const tag of tags) {
      expect(screen.getByText(tag.name)).toBeInTheDocument();
      expect(screen.getByTitle(tag.name)).toBeInTheDocument();
    }
    // 折り返し表示のため「+N」チップは使わない
    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument();
  });

  it("sm 以上ではすべてのタグが収まる場合は全件を固定サイズで表示する", () => {
    smMatches = true;
    stubRects(500);
    render(<EventCard event={buildEvent(tags)} />);

    for (const tag of tags) {
      const label = screen.getByText(tag.name);
      expect(label).toBeInTheDocument();
      // FilterTag 本体は縮まず固定サイズ(shrink-0)
      expect(label.parentElement).toHaveClass("shrink-0");
      expect(screen.getByTitle(tag.name)).toBeInTheDocument();
    }
    // あふれていないので「+N」チップは表示しない
    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument();
  });

  it("sm 以上で収まりきらないタグは「+N」チップにまとめられ、表示タグは固定サイズのままになる", () => {
    smMatches = true;
    stubRects(150);
    render(<EventCard event={buildEvent(tags)} />);

    // 1枚目のタグのみ表示し、残り 2 件は「+2」チップにまとめる
    expect(screen.getByText("野鳥観察")).toBeInTheDocument();
    expect(screen.queryByText(tags[1].name)).not.toBeInTheDocument();
    expect(screen.queryByText(tags[2].name)).not.toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
  });

  it("sm 以上では表示中のタグと「+N」チップの title で、タグ名の全文を確認できる", () => {
    smMatches = true;
    stubRects(150);
    render(<EventCard event={buildEvent(tags)} />);

    expect(screen.getByTitle("野鳥観察")).toBeInTheDocument();
    expect(
      screen.getByTitle("とても長いタグ名のイベントタグ、双眼鏡"),
    ).toBeInTheDocument();
  });

  it("タグが設定されていないイベントカードでもレイアウトが崩れない", () => {
    smMatches = true;
    stubRects(150);
    render(<EventCard event={buildEvent(undefined)} />);

    expect(screen.getByText("テストイベント")).toBeInTheDocument();
    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument();
  });
});

describe("EventThumbnailCard", () => {
  const THUMBNAIL_URL = "https://assets.natuportal.org/events/photo.jpg";

  const buildThumbnailEvent = (overrides: Partial<EventItem> = {}) => ({
    ...buildEvent(tags),
    ...overrides,
  });

  // サムネイルの写真は装飾扱い(alt="")のため、src で探す
  const queryPhoto = (container: HTMLElement) =>
    container.querySelector(`img[src="${THUMBNAIL_URL}"]`);

  it("写真がないときは、ロゴと「写真はありません」を表示する", () => {
    const { container } = render(
      <EventThumbnailCard event={buildThumbnailEvent()} />,
    );

    expect(screen.getByText("写真はありません")).toBeInTheDocument();
    expect(queryPhoto(container)).not.toBeInTheDocument();
  });

  it.each([
    "open",
    "closed",
  ] as const)("写真があるときは、状態(%s)によらず写真を薄くせずに表示する", (status) => {
    const { container } = render(
      <EventThumbnailCard
        event={buildThumbnailEvent({ thumbnailUrl: THUMBNAIL_URL, status })}
      />,
    );

    const photo = queryPhoto(container);
    expect(photo).toBeInTheDocument();
    expect(photo?.className).not.toMatch(/opacity-/);
    expect(screen.queryByText("写真はありません")).not.toBeInTheDocument();
  });

  it("写真の読み込みに失敗したときは、写真なしの表示に切り替える", () => {
    const { container } = render(
      <EventThumbnailCard
        event={buildThumbnailEvent({ thumbnailUrl: THUMBNAIL_URL })}
      />,
    );

    const photo = queryPhoto(container);
    if (!photo) throw new Error("写真が表示されていない");
    fireEvent.error(photo);

    expect(queryPhoto(container)).not.toBeInTheDocument();
    expect(screen.getByText("写真はありません")).toBeInTheDocument();
  });

  it("読み込みに失敗した後に写真の URL が変わったら、新しい写真を表示する", () => {
    const NEXT_URL = "https://assets.natuportal.org/events/next.jpg";
    const { container, rerender } = render(
      <EventThumbnailCard
        event={buildThumbnailEvent({ thumbnailUrl: THUMBNAIL_URL })}
      />,
    );
    const photo = queryPhoto(container);
    if (!photo) throw new Error("写真が表示されていない");
    fireEvent.error(photo);

    rerender(
      <EventThumbnailCard
        event={buildThumbnailEvent({ thumbnailUrl: NEXT_URL })}
      />,
    );

    expect(
      container.querySelector(`img[src="${NEXT_URL}"]`),
    ).toBeInTheDocument();
    expect(screen.queryByText("写真はありません")).not.toBeInTheDocument();
  });

  // 新しいカードのタグ領域(写真の上の 1 行)の幅を差し替える。タグ幅の近似は stubRects と同じ。
  // tags の幅は 野鳥観察=64・とても長いタグ名のイベントタグ=174・双眼鏡=54、全件で 64+6+174+6+54=304(間隔 6px)。
  // 数えるときは領域の幅から余裕の 8px を差し引く。
  const stubThumbnailTagRow = (rowWidth: number) =>
    stubRects(
      rowWidth,
      (element) =>
        (element?.classList.contains("flex-1") &&
          element.classList.contains("overflow-hidden")) ??
        false,
    );

  it("タグが 1 行に収まるときは、すべて表示して「+N」を出さない", () => {
    stubThumbnailTagRow(400);
    render(<EventThumbnailCard event={buildThumbnailEvent()} />);

    for (const tag of tags) {
      expect(screen.getByText(tag.name)).toBeInTheDocument();
    }
    expect(screen.queryByText(/^\+\d+$/)).not.toBeInTheDocument();
  });

  it("収まらないタグは「+N」にまとめ、隠れたタグの名前を読めるようにする", () => {
    // 1 件目 + 「+2」: 64 + 6 + 44 = 114 <= 200 - 8。2 件目まで並べると 294 で収まらない
    stubThumbnailTagRow(200);
    render(<EventThumbnailCard event={buildThumbnailEvent()} />);

    expect(screen.getByText("野鳥観察")).toBeInTheDocument();
    expect(
      screen.queryByText("とても長いタグ名のイベントタグ"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("双眼鏡")).not.toBeInTheDocument();
    expect(screen.getByText("+2")).toBeInTheDocument();
    // 隠れたタグの名前はスクリーンリーダー(sr-only)で読める。title は補助として付ける
    expect(
      screen.getByTitle("とても長いタグ名のイベントタグ、双眼鏡"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "ほか 2 件のタグ: とても長いタグ名のイベントタグ、双眼鏡",
      ),
    ).toBeInTheDocument();
  });

  it("ぎりぎり収まる幅でも、余裕がなければ「+N」にまとめる", () => {
    // 全件の 304px は領域 310px に入るが、余裕の 8px を差し引くと入らない
    stubThumbnailTagRow(310);
    render(<EventThumbnailCard event={buildThumbnailEvent()} />);

    expect(screen.getByText(/^\+\d+$/)).toBeInTheDocument();
  });

  it("1 件も収まらないときは「+N」だけを表示する", () => {
    stubThumbnailTagRow(60);
    render(<EventThumbnailCard event={buildThumbnailEvent()} />);

    for (const tag of tags) {
      expect(screen.queryByText(tag.name)).not.toBeInTheDocument();
    }
    expect(screen.getByText("+3")).toBeInTheDocument();
  });

  it.each([
    ["ended_registration", "受付終了"],
    ["closed", "開催終了"],
  ] as const)("%s のラベルは、写真の上でも透けない配色にする", (status, label) => {
    render(<EventThumbnailCard event={buildThumbnailEvent({ status })} />);

    const statusLabel = screen.getByText(label);
    expect(statusLabel).toHaveClass("bg-[#E3E8DF]", "text-[#3A4237]");
    expect(statusLabel).not.toHaveClass("bg-[rgba(5,5,5,0.1)]");
  });

  it("受付中のラベルは、今の配色のまま表示する", () => {
    render(<EventThumbnailCard event={buildThumbnailEvent()} />);

    expect(screen.getByText("受付中")).toHaveClass("bg-[#85B7EB]");
  });

  it("開催日を日本時間の「月/日」と「（曜日）」で表示する", () => {
    // 日本時間の 0 時台は UTC では前日のため、時刻帯の扱いを誤ると前日になる。
    // 開発機が日本時間でもずれを検出できるよう、端末の時刻帯を UTC にする
    vi.stubEnv("TZ", "UTC");
    render(
      <EventThumbnailCard
        event={buildThumbnailEvent({
          eventDate: "2026-12-01T00:30:00+09:00",
        })}
      />,
    );

    expect(screen.getByText("12/1")).toBeInTheDocument();
    expect(screen.getByText("（火）")).toBeInTheDocument();
  });

  it("カード全体は詳細ページへ、主催者名はプロフィールへのリンクになる", () => {
    render(<EventThumbnailCard event={buildThumbnailEvent()} />);

    expect(
      screen.getByRole("link", { name: "テストイベント の詳細へ移動" }),
    ).toHaveAttribute("href", "/event/event-1");
    expect(
      screen.getByRole("link", { name: "主催者 のプロフィールへ移動" }),
    ).toHaveAttribute("href", "/users/user-1");
  });

  it("主催者のアバターがないときは、名前の頭文字を表示する", () => {
    render(
      <EventThumbnailCard
        event={buildThumbnailEvent({ hostName: "いたみ探鳥クラブ" })}
      />,
    );

    expect(screen.getByText("い")).toBeInTheDocument();
  });

  it("主催者のアバターがあるときは、画像を表示する", () => {
    const { container } = render(
      <EventThumbnailCard
        event={buildThumbnailEvent({
          hostAvatarUrl: "https://lh3.googleusercontent.com/avatar.png",
        })}
      />,
    );

    expect(
      container.querySelector(
        'img[src="https://lh3.googleusercontent.com/avatar.png"]',
      ),
    ).toBeInTheDocument();
  });
});

// 「活動レポートあり」ラベルは、開催終了かつレポートがあるイベントにだけ、
// 状態ラベルの代わりに表示する (#502)。新旧どちらのカードでも共通の条件で出し分ける。
describe("活動レポートありラベル", () => {
  type RenderCard = (event: EventItem) => ReactNode;

  const cards: [string, RenderCard][] = [
    ["EventCard", (event) => <EventCard event={event} />],
    ["EventThumbnailCard", (event) => <EventThumbnailCard event={event} />],
  ];

  const buildEventWith = (overrides: Partial<EventItem>): EventItem => ({
    ...buildEvent(),
    ...overrides,
  });

  it.each(
    cards,
  )("%s では、開催終了かつレポートがあるときは状態ラベルの代わりに表示する", (_, renderCard) => {
    render(renderCard(buildEventWith({ status: "closed", hasReport: true })));

    expect(screen.getByText("活動レポートあり")).toBeInTheDocument();
    expect(screen.queryByText("開催終了")).not.toBeInTheDocument();
  });

  it.each(
    cards,
  )("%s では、開催終了でもレポートがなければ状態ラベルのままにする", (_, renderCard) => {
    render(renderCard(buildEventWith({ status: "closed", hasReport: false })));

    expect(screen.getByText("開催終了")).toBeInTheDocument();
    expect(screen.queryByText("活動レポートあり")).not.toBeInTheDocument();
  });

  it.each(
    cards,
  )("%s では、開催終了でなければレポートがあっても表示しない", (_, renderCard) => {
    render(renderCard(buildEventWith({ status: "open", hasReport: true })));

    expect(screen.getByText("受付中")).toBeInTheDocument();
    expect(screen.queryByText("活動レポートあり")).not.toBeInTheDocument();
  });
});
