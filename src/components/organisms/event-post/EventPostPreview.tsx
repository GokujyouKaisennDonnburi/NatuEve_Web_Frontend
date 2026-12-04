"use client";

import { useCurrentUserContext } from "@/components/layouts/AuthProvider";
import { ActivityReportHelp } from "@/components/molecules/event-detail/ActivityReportHelp";
import { EventDetailHeader } from "@/components/molecules/event-detail/EventDetailHeader";
import {
  type EventDetailTab,
  EventDetailTabs,
  eventDetailTabId,
} from "@/components/molecules/event-detail/EventDetailTabs";
import {
  EVENT_DETAIL_ATTACHMENTS_SECTION_ID,
  EVENT_DETAIL_INFO_SECTION_ID,
  EVENT_DETAIL_OVERVIEW_SECTION_ID,
} from "@/components/molecules/event-detail/eventDetailTocSections";
import { EventImageCarousel } from "@/components/molecules/event-detail/EventImageCarousel";
import { EventInfoTable } from "@/components/molecules/event-detail/EventInfoTable";
import { EventPdfList } from "@/components/molecules/event-detail/EventPdfList";
import { EventReportList } from "@/components/molecules/event-detail/EventReportList";
import type { EventDetailType } from "@/components/molecules/event-detail/types";
import { SurfaceCard } from "@/components/molecules/SurfaceCard";
import { CardContent } from "@/components/ui/card";
import type { EventPostFormState } from "@/hooks/useEventPostForm";
import { buildLocation } from "@/utils/regionSearch";
import { resolveEventStatus } from "@/utils/eventStatus";
import { Eye } from "lucide-react";
import { useMemo, useState } from "react";

import { EVENT_PREVIEW_IMAGE_ID } from "./eventPostPreviewScroll";

// datetime-local の入力値を RFC3339 へ変換する。空や不正な値は空文字のまま返す。
const toRfc3339OrEmpty = (value: string): string => {
  if (!value.trim()) {
    return "";
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? "" : parsed.toISOString();
};

// イベント投稿プレビューのprops型
// imageUrls / pdfUrls は formState の画像・PDF を object URL にしたもの。
// 切替直後の最初の描画から画像・PDF を表示できるよう、入力中から画面側で用意して渡す。
type EventPostPreviewProps = {
  formState: EventPostFormState;
  imageUrls: string[];
  pdfUrls: string[];
};

// イベント投稿フォームの入力値を、イベント詳細画面で表示される形式へ変換する。
// 見た目はイベント詳細画面（EventDetail）にそろえ、見出しカード・詳細 / 活動レポートのタブ・
// 本文を出す。参加申し込みの帯は、下の「投稿する」などのボタンと紛らわしいため出さない。
export function EventPostPreview({
  formState,
  imageUrls,
  pdfUrls,
}: Readonly<EventPostPreviewProps>) {
  const { user } = useCurrentUserContext();

  // 表示中のタブ（詳細 / 活動レポート）。入力に戻ると作り直されるため、プレビューを開くたびに詳細から始まる。
  const [activeTab, setActiveTab] = useState<EventDetailTab>("detail");

  const previewEvent = useMemo<EventDetailType>(() => {
    const costs = formState.feeCategoryGroups
      .filter((group) => group.category.trim() || group.amount.trim())
      .map((group) => ({
        category: group.category,
        cost: Number(group.amount) || 0,
      }));

    const items = formState.requiredItems.map((item) => ({
      item: item.itemName,
      isRequired: item.isRequired,
    }));

    return {
      id: "",
      title: formState.eventName,
      description: formState.eventContent,
      eventDate: toRfc3339OrEmpty(formState.eventDateTime),
      endDate: toRfc3339OrEmpty(formState.endDateTime),
      location: buildLocation(
        formState.prefecture,
        formState.city,
        formState.address,
      ),
      costs,
      items,
      capacity: formState.capacity ? Number(formState.capacity) : 0,
      participantCount: 0,
      // 締切なしのときは undefined にして、詳細画面と同じ「なし」表示にする。
      applicationDeadline:
        toRfc3339OrEmpty(formState.applicationDeadline) || undefined,
      externalUrl: formState.applicationUrl || undefined,
      imageUrls,
      imageObjectKeys: [],
      imageFilenames: [],
      pdfUrls,
      pdfObjectKeys: [],
      pdfFilenames: formState.eventDocuments.map((file) => file.name),
      tags: formState.tags,
      profile: user
        ? {
            id: user.id,
            displayName: user.displayName,
            avatarUrl: user.avatarUrl,
          }
        : { id: "", displayName: "", avatarUrl: "" },
      organizerName: user?.displayName,
      organizerAvatarUrl: user?.avatarUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reports: [],
    };
  }, [formState, user, imageUrls, pdfUrls]);

  const status = resolveEventStatus({
    eventDate: previewEvent.eventDate,
    endDate: previewEvent.endDate,
    applicationDeadline: previewEvent.applicationDeadline,
  });

  // 投稿前のイベントにレポートは無いため、詳細画面の未投稿時と同じく開催終了の前後でバッジを出し分ける。
  const eventEnded = status === "closed";

  const pdfItems = useMemo(() => {
    // Blob URL が未生成の間は描画しない（空 source による key 重複を防ぐ）
    if (pdfUrls.length !== formState.eventDocuments.length) {
      return [];
    }
    return formState.eventDocuments.map((file, index) => ({
      source: pdfUrls[index] ?? "",
      filename: file.name,
    }));
  }, [formState.eventDocuments, pdfUrls]);
  const hasPdf = pdfItems.length > 0;

  return (
    // スマホは枠の余白を詰め、見出しカードと表の幅を確保する（レポート投稿のプレビューと同じ余白）
    <div className="space-y-5 rounded-2xl border border-slate-300 p-4 shadow-sm sm:space-y-6 sm:p-6">
      {/* プレビュー注釈 */}
      <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5">
        <Eye className="h-4 w-4 text-blue-600" />
        <span className="text-sm font-semibold text-blue-700">
          参加者に表示されるプレビュー
        </span>
      </div>

      {/* 画面上部：見出しカード。主催者はイベント詳細の表に出す */}
      <EventDetailHeader
        event={{
          ...previewEvent,
          title: previewEvent.title || "（タイトル未入力）",
        }}
        status={status}
        imageUrl={imageUrls[0]}
        unoptimized
      />

      {/* 詳細 / 活動レポート の切り替えタブと「活動レポートとは」の？ボタン */}
      <div className="flex items-center gap-2">
        <EventDetailTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          reportBadge={eventEnded ? "投稿待ち" : "開催後に公開"}
          className="flex-1 lg:flex-none"
        />
        <ActivityReportHelp />
      </div>

      {activeTab === "detail" ? (
        <div
          role="tabpanel"
          aria-labelledby={eventDetailTabId("detail")}
          className="min-w-0 flex-1 space-y-6"
        >
          {/* イベント画像 */}
          {imageUrls.length > 0 ? (
            <div id={EVENT_PREVIEW_IMAGE_ID}>
              <SurfaceCard>
                <CardContent>
                  <EventImageCarousel images={imageUrls} unoptimized />
                </CardContent>
              </SurfaceCard>
            </div>
          ) : null}

          {/* イベント概要 */}
          <section
            id={EVENT_DETAIL_OVERVIEW_SECTION_ID}
            className="scroll-mt-24"
          >
            <SurfaceCard>
              <CardContent>
                <h2 className="section-title">イベント概要</h2>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                  {previewEvent.description || "（概要未入力）"}
                </p>
              </CardContent>
            </SurfaceCard>
          </section>

          {/* イベント詳細 */}
          <section id={EVENT_DETAIL_INFO_SECTION_ID} className="scroll-mt-24">
            <EventInfoTable event={previewEvent} />
          </section>

          {/* 添付資料 */}
          {hasPdf ? (
            <section
              id={EVENT_DETAIL_ATTACHMENTS_SECTION_ID}
              className="scroll-mt-24"
            >
              <EventPdfList pdfItems={pdfItems} />
            </section>
          ) : null}
        </div>
      ) : (
        // 活動レポート（投稿前のため、参加者に表示されるのと同じ予告を出す）
        <div role="tabpanel" aria-labelledby={eventDetailTabId("report")}>
          <EventReportList report={null} eventEnded={eventEnded} />
        </div>
      )}
    </div>
  );
}
