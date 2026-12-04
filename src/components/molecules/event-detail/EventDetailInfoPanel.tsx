import { SurfaceCard } from "@/components/molecules/SurfaceCard";
import { CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

import {
  EVENT_DETAIL_ATTACHMENTS_SECTION_ID,
  EVENT_DETAIL_INFO_SECTION_ID,
  EVENT_DETAIL_OVERVIEW_SECTION_ID,
} from "./eventDetailTocSections";
import { EventInfoTable } from "./EventInfoTable";
import { type EventPdfItem, EventPdfList } from "./EventPdfList";
import type { EventDetailType } from "./types";

// イベントの添付資料（PDF）を EventPdfList に渡す形にする。URL が無い場合は objectKey にフォールバックする。
export const buildEventPdfItems = (
  event: Pick<EventDetailType, "pdfUrls" | "pdfObjectKeys" | "pdfFilenames">,
): EventPdfItem[] => {
  const sources = event.pdfUrls?.length
    ? event.pdfUrls
    : (event.pdfObjectKeys ?? []);
  return sources.map((source, index) => ({
    source,
    filename: event.pdfFilenames?.[index] ?? "",
  }));
};

type EventDetailInfoPanelProps = {
  event: Pick<EventDetailType, "description"> &
    Parameters<typeof EventInfoTable>[0]["event"];
  // 添付資料（PDF）。空なら添付資料の欄を出さない。
  // 目次の出し分けや blob: の URL の用意など、画面ごとに事情があるため呼び出し側で組み立てて渡す。
  pdfItems: EventPdfItem[];
  // 表の主催者欄のリンク先。投稿画面のプレビューでは、押すと入力が消えるため渡さない。
  organizerHref?: string;
  // 概要が空のときに代わりに出す文言（投稿画面のプレビューで未入力を示す）。
  emptyDescription?: string;
  className?: string;
};

// イベント詳細の「詳細」タブの中身（イベント概要・イベント詳細の表・添付資料）。
// イベント詳細と、イベント投稿・レポート投稿のプレビューで同じ見た目にするため共通にしている。
// タブパネルの枠と目次は、配置が画面ごとに違うため呼び出し側に置く。
export function EventDetailInfoPanel({
  event,
  pdfItems,
  organizerHref,
  emptyDescription,
  className,
}: Readonly<EventDetailInfoPanelProps>) {
  return (
    <div className={cn("min-w-0 flex-1 space-y-6", className)}>
      {/* イベント概要 */}
      <section id={EVENT_DETAIL_OVERVIEW_SECTION_ID} className="scroll-mt-24">
        <SurfaceCard>
          <CardContent>
            <h2 className="section-title">イベント概要</h2>
            <p className="text-sm leading-relaxed whitespace-pre-wrap text-slate-800">
              {event.description || emptyDescription}
            </p>
          </CardContent>
        </SurfaceCard>
      </section>

      {/* イベント詳細（表形式） */}
      <section id={EVENT_DETAIL_INFO_SECTION_ID} className="scroll-mt-24">
        <EventInfoTable event={event} organizerHref={organizerHref} />
      </section>

      {/* 添付資料（PDF） */}
      {pdfItems.length > 0 ? (
        <section
          id={EVENT_DETAIL_ATTACHMENTS_SECTION_ID}
          className="scroll-mt-24"
        >
          <EventPdfList pdfItems={pdfItems} />
        </section>
      ) : null}
    </div>
  );
}
