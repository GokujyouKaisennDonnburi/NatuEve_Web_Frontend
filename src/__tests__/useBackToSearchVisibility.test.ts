import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useBackToSearchVisibility } from "@/hooks/useBackToSearchVisibility";

const HEADER_HEIGHT = 56;

// jsdom はレイアウト計算を持たないため、件数表示の行の上端を getBoundingClientRect のスタブで作る。
// 上端の値は scrollTo のたびに書き換える
const createListStart = () => {
  const element = document.createElement("div");
  let top = 600;
  vi.spyOn(element, "getBoundingClientRect").mockImplementation(
    () =>
      ({
        top,
        bottom: top + 24,
        left: 0,
        right: 0,
        width: 0,
        height: 24,
        x: 0,
        y: top,
        toJSON: () => ({}),
      }) as DOMRect,
  );
  return {
    ref: { current: element },
    setTop: (value: number) => {
      top = value;
    },
  };
};

// window.scrollY を書き換えて scroll イベントを送る。
// 件数表示の行はページ上の 600px の位置にある想定で、上端もあわせて動かす
const scrollTo = (
  listStart: ReturnType<typeof createListStart>,
  scrollY: number,
) => {
  Object.defineProperty(window, "scrollY", {
    value: scrollY,
    configurable: true,
  });
  listStart.setTop(600 - scrollY);
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
};

beforeEach(() => {
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  document.documentElement.style.setProperty(
    "--site-header-height",
    `${HEADER_HEIGHT}px`,
  );
  // jsdom の requestAnimationFrame は描画に合わせて遅れて動くため、同期実行のスタブに置き換える
  vi.stubGlobal("requestAnimationFrame", (callback: (time: number) => void) => {
    callback(0);
    return 1;
  });
  vi.stubGlobal("cancelAnimationFrame", () => {});
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.documentElement.style.removeProperty("--site-header-height");
});

describe("useBackToSearchVisibility", () => {
  it("ページを開いた直後は隠す", () => {
    const listStart = createListStart();
    const { result } = renderHook(() =>
      useBackToSearchVisibility(listStart.ref),
    );

    expect(result.current.visible).toBe(false);
  });

  it("一覧の中で上へ続けて 24px スクロールしたら出す", () => {
    const listStart = createListStart();
    const { result } = renderHook(() =>
      useBackToSearchVisibility(listStart.ref),
    );

    scrollTo(listStart, 1500);
    scrollTo(listStart, 1490);
    // 合計 23px ではまだ出さない
    scrollTo(listStart, 1477);
    expect(result.current.visible).toBe(false);

    scrollTo(listStart, 1476);
    expect(result.current.visible).toBe(true);
  });

  it("出ているときに下へ続けて 24px スクロールしたら隠す", () => {
    const listStart = createListStart();
    const { result } = renderHook(() =>
      useBackToSearchVisibility(listStart.ref),
    );

    scrollTo(listStart, 1500);
    scrollTo(listStart, 1450);
    expect(result.current.visible).toBe(true);

    scrollTo(listStart, 1473);
    expect(result.current.visible).toBe(true);
    scrollTo(listStart, 1474);
    expect(result.current.visible).toBe(false);
  });

  it("向きが変わったら動いた量を 0 から数え直す", () => {
    const listStart = createListStart();
    const { result } = renderHook(() =>
      useBackToSearchVisibility(listStart.ref),
    );

    scrollTo(listStart, 1500);
    // 上へ 20px → 下へ 5px → 上へ 20px。向きが変わるたびに数え直すため、どこでも 24px に届かない
    scrollTo(listStart, 1480);
    scrollTo(listStart, 1485);
    scrollTo(listStart, 1465);
    expect(result.current.visible).toBe(false);

    scrollTo(listStart, 1461);
    expect(result.current.visible).toBe(true);
  });

  it("件数表示がヘッダーの下端より下に見えている間は、上へスクロールしても出さない", () => {
    const listStart = createListStart();
    const { result } = renderHook(() =>
      useBackToSearchVisibility(listStart.ref),
    );

    // 件数表示の上端 = 600 - 400 = 200px で、ヘッダー下端(56px)より下に見えている
    scrollTo(listStart, 500);
    scrollTo(listStart, 400);
    expect(result.current.visible).toBe(false);
  });

  it("出ているときに件数表示が見える位置まで戻ったら隠す", () => {
    const listStart = createListStart();
    const { result } = renderHook(() =>
      useBackToSearchVisibility(listStart.ref),
    );

    scrollTo(listStart, 1500);
    scrollTo(listStart, 1400);
    expect(result.current.visible).toBe(true);

    // 件数表示の上端 = 600 - 544 = 56px で、ヘッダー下端と同じ高さ(一覧より上)
    scrollTo(listStart, 544);
    expect(result.current.visible).toBe(false);
  });

  it("hideUntilAboveList を呼んだあとは、一覧より上に戻るまで上へスクロールしても出さない", () => {
    const listStart = createListStart();
    const { result } = renderHook(() =>
      useBackToSearchVisibility(listStart.ref),
    );

    scrollTo(listStart, 1500);
    scrollTo(listStart, 1400);
    expect(result.current.visible).toBe(true);

    // ページ送りで上へ戻す途中
    act(() => {
      result.current.hideUntilAboveList();
    });
    expect(result.current.visible).toBe(false);
    scrollTo(listStart, 1000);
    expect(result.current.visible).toBe(false);

    // 一覧より上まで戻ったあとは、また上へのスクロールで出す
    scrollTo(listStart, 0);
    scrollTo(listStart, 1500);
    scrollTo(listStart, 1400);
    expect(result.current.visible).toBe(true);
  });
});
