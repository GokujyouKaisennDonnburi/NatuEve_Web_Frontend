import type { ReactElement } from "react";
import { buildReport } from "@/__tests__/fixtures/report";
import EventDetailPage from "@/app/(main)/event/[id]/page";
import {
  getEventDetailMetadata,
  loadEventDetailOrNotFound,
} from "@/app/(main)/event/[id]/eventDetailMetadata";
import { buildEventDetail } from "@/__tests__/fixtures/event";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { getEventDetailOrNull } from "@/services/event";
import { getReport } from "@/services/report";
import { notFound } from "next/navigation";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({
  unstable_cache: (callback: unknown) => callback,
}));
vi.mock("@/services/event", () => ({
  getEventDetailOrNull: vi.fn(),
}));
vi.mock("@/services/report", () => ({
  getReport: vi.fn(),
}));
vi.mock("@/components/organisms/EventDetailContent", () => ({
  EventDetailContent: () => null,
}));
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

const mockNotFound = vi.mocked(notFound);
const mockGetEventDetailOrNull = vi.mocked(getEventDetailOrNull);
const mockGetReport = vi.mocked(getReport);

beforeEach(() => {
  mockNotFound.mockClear();
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("getEventDetailMetadata", () => {
  it("イベントが存在する場合は title / description を返す", async () => {
    const event = buildEventDetail();
    const loadEvent = vi.fn(async () => event);

    await expect(
      getEventDetailMetadata(event.id, loadEvent),
    ).resolves.toMatchObject({
      title: event.title,
      description: event.description,
    });
    expect(loadEvent).toHaveBeenCalledWith(event.id);
    expect(mockNotFound).not.toHaveBeenCalled();
  });

  it("イベントが存在しない場合は404用タイトルを返す", async () => {
    const loadEvent = vi.fn(async () => null);

    await expect(getEventDetailMetadata("missing", loadEvent)).resolves.toEqual(
      { title: PAGE_TITLES.EVENT_DETAIL_NOT_FOUND },
    );
    expect(mockNotFound).not.toHaveBeenCalled();
  });
});

describe("loadEventDetailOrNotFound", () => {
  it("イベントが存在する場合はそのまま返す", async () => {
    const event = buildEventDetail();
    const loadEvent = vi.fn(async () => event);

    await expect(
      loadEventDetailOrNotFound(event.id, loadEvent),
    ).resolves.toEqual(event);
    expect(mockNotFound).not.toHaveBeenCalled();
  });

  it("イベントが存在しない場合は notFound() を呼ぶ", async () => {
    const loadEvent = vi.fn(async () => null);

    await expect(
      loadEventDetailOrNotFound("missing", loadEvent),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mockNotFound).toHaveBeenCalledTimes(1);
  });
});

describe("EventDetailPage の初期タブ", () => {
  const now = new Date("2026-12-09T10:00:00+09:00").getTime();

  it.each([
    {
      name: "終了済みでレポートがある",
      event: buildEventDetail({
        eventDate: "2026-12-08T10:00:00+09:00",
        endDate: "2026-12-08T12:00:00+09:00",
      }),
      report: buildReport(),
      expectedTab: "report",
    },
    {
      name: "終了済みでレポートがない",
      event: buildEventDetail({
        eventDate: "2026-12-08T10:00:00+09:00",
        endDate: "2026-12-08T12:00:00+09:00",
      }),
      report: null,
      expectedTab: "detail",
    },
    {
      name: "開催中でレポートがある",
      event: buildEventDetail({
        eventDate: "2026-12-08T10:00:00+09:00",
        endDate: "2026-12-10T12:00:00+09:00",
        applicationDeadline: "2026-12-08T12:00:00+09:00",
      }),
      report: buildReport(),
      expectedTab: "detail",
    },
    {
      name: "開催前でレポートがある",
      event: buildEventDetail({
        eventDate: "2026-12-10T10:00:00+09:00",
        endDate: "2026-12-10T12:00:00+09:00",
      }),
      report: buildReport(),
      expectedTab: "detail",
    },
  ])("$name の場合に条件どおりのタブを初期表示する", async ({
    event,
    report,
    expectedTab,
  }) => {
    vi.spyOn(Date, "now").mockReturnValue(now);
    mockGetEventDetailOrNull.mockResolvedValue(event);
    mockGetReport.mockResolvedValue(report);

    const element = await EventDetailPage({
      params: Promise.resolve({ id: event.id }),
    });
    const props = (
      element as ReactElement<{
        initialEvent: typeof event;
        initialReport: typeof report;
        initialTab: string;
      }>
    ).props;

    expect(props).toMatchObject({
      initialEvent: event,
      initialReport: report,
      initialTab: expectedTab,
      initialNow: now,
    });
  });

  it("レポート取得に失敗した場合はエラーを記録し、詳細を表示する", async () => {
    const error = new Error("report unavailable");
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const event = buildEventDetail({
      eventDate: "2026-12-08T10:00:00+09:00",
      endDate: "2026-12-08T12:00:00+09:00",
    });
    vi.spyOn(Date, "now").mockReturnValue(now);
    mockGetEventDetailOrNull.mockResolvedValue(event);
    mockGetReport.mockRejectedValue(error);

    const element = await EventDetailPage({
      params: Promise.resolve({ id: event.id }),
    });
    const props = (
      element as ReactElement<{ initialTab: string; initialReport: null }>
    ).props;

    expect(props).toMatchObject({
      initialTab: "detail",
      initialReport: null,
    });
    expect(errorSpy).toHaveBeenCalledWith("レポート取得エラー", error);
  });
});
