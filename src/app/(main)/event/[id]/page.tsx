import { EventDetailContent } from "@/components/organisms/EventDetailContent";
import { getEventDetailOrNull } from "@/services/event";
import { getReport } from "@/services/report";
import type { ReportDetail } from "@/types/report";
import { resolveEventStatus } from "@/utils/eventStatus";
import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import {
  getEventDetailMetadata,
  loadEventDetailOrNotFound,
} from "./eventDetailMetadata";

// 全ページ動的レンダリング（layout の connection()）のため、ISR（revalidate・
// generateStaticParams）は使わない。OpenNext の incremental cache は既定の dummy で
// unstable_cache の revalidate: 60 は実際にはキャッシュせず、イベント詳細の API も
// HTML も毎リクエストで取り直す（docs/Deployment.md「イベント詳細の SSR / メタデータ」）。
// 鮮度はこれで担保され、変わりやすい値はクライアント側でも再取得する。

type EventDetailPageProps = {
  params: Promise<{ id: string }>;
};

// generateMetadata とページ本体で同じ結果を使い、API の二重呼び出しを避ける。
// 同一リクエスト内は React cache、別RSCリクエスト間は Data Cache で共有する。
// 404（イベント不存在）と 410（取りやめ済み）は null を返し、呼び出し側で notFound() を呼ぶ。
const getEventDetailCached = unstable_cache(
  getEventDetailOrNull,
  ["event-detail"],
  { revalidate: 60 },
);
const getEventDetailForPage = cache(getEventDetailCached);

async function getReportForPage(eventId: string): Promise<ReportDetail | null> {
  try {
    return await getReport(eventId);
  } catch (error) {
    console.error("レポート取得エラー", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: EventDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  return getEventDetailMetadata(id, getEventDetailForPage);
}

export default async function EventDetailPage({
  params,
}: EventDetailPageProps) {
  const { id } = await params;
  const [event, report] = await Promise.all([
    loadEventDetailOrNotFound(id, getEventDetailForPage),
    getReportForPage(id),
  ]);

  // SSR とハイドレーションでステータス表示がずれないよう、描画時刻を渡す。
  const initialNow = Date.now();
  const status = resolveEventStatus({
    eventDate: event.eventDate,
    endDate: event.endDate,
    applicationDeadline: event.applicationDeadline,
    now: initialNow,
  });
  const initialTab = status === "closed" && report ? "report" : "detail";

  // 本文の最大幅（max-w-5xl）は EventDetail 側で持つ。申し込みの帯を画面幅いっぱいに出すため。
  return (
    <EventDetailContent
      key={event.id}
      initialEvent={event}
      initialReport={report}
      initialTab={initialTab}
      initialNow={initialNow}
    />
  );
}
