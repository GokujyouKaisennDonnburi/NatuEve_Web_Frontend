import { buildEvent } from "@/__tests__/eventListFixtures";
import { loadInitialEventList } from "@/app/(main)/event-list/initialEventList";
import { EventListContent } from "@/components/organisms/EventListContent";
import * as eventService from "@/services/event";
import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const NOW = new Date("2026-06-01T00:00:00Z");
const upcoming = buildEvent(
  "upcoming",
  "2026-06-20T01:00:00Z",
  "2026-06-20T03:00:00Z",
);
const ended = buildEvent(
  "ended",
  "2026-05-01T01:00:00Z",
  "2026-05-01T03:00:00Z",
);

const stubApi = (body: unknown, status = 200) => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: status === 200,
    status,
    json: async () => body,
  } as Response);
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("loadInitialEventList", () => {
  it("初期条件の 1 ページ目を、認証なし・タイムアウト付きで取得する", async () => {
    const fetchMock = stubApi({ events: [ended, upcoming], totalCount: 20 });

    const view = await loadInitialEventList();

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    const params = new URL(url, "http://localhost").searchParams;
    expect(Object.fromEntries(params)).toEqual({
      sort: "event_date",
      order: "asc",
      limit: "15",
      offset: "0",
    });
    expect(new Headers(options.headers).has("Authorization")).toBe(false);
    expect(options.signal).toBeInstanceOf(AbortSignal);
    expect(view?.totalCount).toBe(20);
    expect(view?.events.map(({ id, status }) => [id, status])).toEqual([
      ["upcoming", "open"],
      ["ended", "closed"],
    ]);
  });

  it("画面に出さない項目をブラウザに渡さない", async () => {
    stubApi({
      events: [{ ...upcoming, latitude: 35.1, longitude: 139.1 }],
      totalCount: 1,
    });

    const view = await loadInitialEventList();

    expect(view?.events[0]).not.toHaveProperty("latitude");
    expect(view?.events[0]).not.toHaveProperty("longitude");
    expect(view?.events[0]).not.toHaveProperty("createdAt");
  });

  it("60 秒は API を呼ばず、保存した内容からも開催状況を現在時刻で計算する", async () => {
    let stored: Response | undefined;
    const cache = {
      match: async () => stored?.clone(),
      put: async (_: string, response: Response) => {
        stored = response;
      },
    };
    vi.stubGlobal("caches", { open: async () => cache });
    const fetchMock = stubApi({ events: [upcoming], totalCount: 1 });

    vi.setSystemTime(new Date("2026-06-20T02:59:30Z"));
    expect((await loadInitialEventList())?.events[0].status).toBe("open");
    vi.setSystemTime(new Date("2026-06-20T03:00:20Z"));
    expect((await loadInitialEventList())?.events[0].status).toBe("closed");
    expect(fetchMock).toHaveBeenCalledTimes(1);

    vi.setSystemTime(new Date("2026-06-20T03:00:30Z"));
    await loadInitialEventList();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it.each([429, 503])("API が %d のときは例外にせず null を返す", async (s) => {
    stubApi({}, s);
    await expect(loadInitialEventList()).resolves.toBeNull();
  });

  it("タイムアウトや、形の違う 200 の応答でも null を返す", async () => {
    stubApi({});
    await expect(loadInitialEventList()).resolves.toBeNull();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new DOMException("timeout", "TimeoutError")),
    );
    await expect(loadInitialEventList()).resolves.toBeNull();
  });
});

describe("EventListContent の最初の HTML", () => {
  it("イベントの内容と詳細へのリンクが入り、読み込み中と 0 件が出ない", async () => {
    stubApi({ events: [upcoming], totalCount: 1 });

    const html = renderToString(
      <EventListContent initialData={await loadInitialEventList()} />,
    );

    expect(html).toContain("イベント upcoming");
    expect(html).toContain("6/20");
    expect(html).toContain("東京都新宿区");
    expect(html).toContain('href="/event/upcoming"');
    expect(html).not.toContain("読み込み中");
    expect(html.replaceAll("<!-- -->", "")).toContain(">1件<");
  });

  it("サーバーで取得できなかったときは、読み込み中を出してブラウザに任せる", () => {
    const html = renderToString(<EventListContent initialData={null} />);
    expect(html).toContain("イベント一覧</h1>");
    expect(html).toContain(">読み込み中...<");
    expect(html.replaceAll("<!-- -->", "")).not.toContain(">0件<");
  });
});

describe("EventListContent の取得失敗時", () => {
  it("エラーだけを出し、0 件やイベントなしとは表示しない", async () => {
    // beforeEach の Date だけの差し替えを外し、再試行の setTimeout も進められるようにする
    vi.useRealTimers();
    vi.useFakeTimers({ now: NOW });
    // jsdom には matchMedia がない
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    vi.spyOn(eventService, "fetchEventList").mockRejectedValue(
      new Error("Status: 503"),
    );

    render(<EventListContent initialData={null} />);
    await act(() => vi.advanceTimersByTimeAsync(5_000));

    expect(screen.getByText("Status: 503")).toBeTruthy();
    expect(screen.queryByText("0件")).toBeNull();
    expect(screen.queryByText("表示するイベントがありません。")).toBeNull();
  });
});
