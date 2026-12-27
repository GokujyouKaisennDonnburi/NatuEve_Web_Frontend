"use client";

import { PillButton } from "@/components/atoms/PillButton";
import { ActivityReportHelp } from "@/components/molecules/event-detail/ActivityReportHelp";
import {
  EventDetailHeader,
  getEventHeaderImage,
} from "@/components/molecules/event-detail/EventDetailHeader";
import {
  buildEventPdfItems,
  EventDetailInfoPanel,
} from "@/components/molecules/event-detail/EventDetailInfoPanel";
import {
  type EventDetailTab,
  EventDetailTabs,
  eventDetailTabId,
} from "@/components/molecules/event-detail/EventDetailTabs";
import { EventReportList } from "@/components/molecules/event-detail/EventReportList";
import type { EventDetailType } from "@/components/molecules/event-detail/types";
import type { ReportDetail } from "@/types/report";
import { resolveEventStatus } from "@/utils/eventStatus";
import { preventImplicitSubmit } from "@/utils/form";
import { Eye } from "lucide-react";
import { useMemo, useState } from "react";

import { REPORT_PREVIEW_REPORT_ID } from "./reportPostPreviewScroll";

// レポート投稿フォームの入力状態（プレビューに必要な項目のみ）。
// フォーム状態の管理は別issueのため、構造を重複させず必要分だけ受け取る。
type ReportPostPreviewFormState = {
  content: string;
  reportImages: File[];
  externalUrlEnabled: boolean;
  externalUrl: string;
  reportPdfs: File[];
};

type ReportPostPreviewProps = {
  formState: ReportPostPreviewFormState;
  // プレビューの見出しカードと詳細タブに使うイベント情報。未取得の間は null。
  event: EventDetailType | null;
  // 添付画像・PDF の表示用 URL（formState の reportImages / reportPdfs と同じ並び）。
  // 切替直後の描画から表示できるよう、画面側で入力中から用意したものを受け取る。
  imageUrls: string[];
  pdfUrls: string[];
  onSubmit: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
};

// レポート投稿フォームの入力値を、イベント詳細の活動レポートで表示される
// 形式へ変換してプレビューする。見た目はイベント詳細画面（EventDetail）にそろえ、
// 見出しカード・詳細 / 活動レポートのタブ・本文を出す。参加申し込みの帯は、
// 下の「レポートを投稿」などのボタンと紛らわしいため出さない（イベント投稿のプレビューと同じ）。
export function ReportPostPreview({
  formState,
  event,
  imageUrls,
  pdfUrls,
  onSubmit,
  onCancel,
  isSubmitting,
}: Readonly<ReportPostPreviewProps>) {
  // 入力値から EventReportList へ渡すレポートを合成する。
  const previewReport = useMemo<ReportDetail>(() => {
    const now = new Date().toISOString();
    const base = {
      id: "",
      eventId: event?.id ?? "",
      createdAt: now,
      updatedAt: now,
    };

    // 外部URLがオンの間も本文・画像・PDF は入力に残っているが、送信されないためプレビューにも出さない。
    if (formState.externalUrlEnabled) {
      const trimmedExternalUrl = formState.externalUrl.trim();
      return {
        ...base,
        externalUrls: trimmedExternalUrl ? [trimmedExternalUrl] : undefined,
      };
    }

    return {
      ...base,
      content: formState.content,
      imageUrls,
      imageFilenames: formState.reportImages.map((file) => file.name),
      pdfUrls,
      pdfFilenames: formState.reportPdfs.map((file) => file.name),
    };
  }, [formState, event, imageUrls, pdfUrls]);

  // 表示中のタブ（詳細 / 活動レポート）。投稿するのは活動レポートのため、レポートのタブから始める。
  // 入力に戻ると作り直されるため、プレビューを開くたびにレポートのタブから始まる。
  const [activeTab, setActiveTab] = useState<EventDetailTab>("report");

  // 編集側の form と揃えて共通のガードを付けている（この画面に input はまだない）
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      onKeyDown={preventImplicitSubmit}
      noValidate
      className="min-w-0 space-y-4"
    >
      {/* イベント投稿のプレビューと同じ枠・余白 */}
      <div className="min-w-0 space-y-5 rounded-2xl border border-slate-300 p-4 shadow-sm sm:space-y-6 sm:p-6">
        {/* プレビュー注釈 */}
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5">
          <Eye className="h-4 w-4 text-blue-600" />
          <span className="text-sm font-semibold text-blue-700">
            参加者に表示されるプレビュー
          </span>
        </div>

        {/* 画面上部：見出しカード（イベント詳細と共通）。
            この画面のページの見出し（h1）は「活動レポートを投稿」のため、イベント名は h2 にする */}
        {event ? (
          <EventDetailHeader
            event={event}
            status={resolveEventStatus({
              eventDate: event.eventDate,
              endDate: event.endDate,
              applicationDeadline: event.applicationDeadline,
            })}
            imageUrl={getEventHeaderImage(event)}
            headingLevel="h2"
          />
        ) : (
          <p className="text-sm text-slate-500">イベント情報を取得中…</p>
        )}

        {/* 詳細 / 活動レポート の切り替えタブと「活動レポートとは」の？ボタン（イベント詳細と共通） */}
        <div className="flex items-center gap-2">
          <EventDetailTabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
            className="flex-1 lg:flex-none"
          />
          {/* 同じタブで移動すると入力中の内容が消えるため、よくある質問は新しいタブで開く */}
          <ActivityReportHelp openLinkInNewTab />
        </div>

        {activeTab === "report" ? (
          // 活動レポート（通常 / 外部URL のどちらかを表示）
          <div
            id={REPORT_PREVIEW_REPORT_ID}
            role="tabpanel"
            aria-labelledby={eventDetailTabId("report")}
          >
            <EventReportList report={previewReport} />
          </div>
        ) : (
          // 対象イベントの詳細（イベント詳細と共通）。
          // 主催者欄は、押すと入力中の内容が消えるためリンクにしない。
          <div role="tabpanel" aria-labelledby={eventDetailTabId("detail")}>
            {event ? (
              <EventDetailInfoPanel
                event={event}
                pdfItems={buildEventPdfItems(event)}
              />
            ) : (
              <p className="text-sm text-slate-500">イベント情報を取得中…</p>
            )}
          </div>
        )}
      </div>

      {/* 投稿・キャンセルボタン */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <PillButton
          tone="outline"
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          キャンセル
        </PillButton>
        <PillButton
          tone="brand"
          type="submit"
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          {isSubmitting ? "投稿中..." : "レポートを投稿"}
        </PillButton>
      </div>
    </form>
  );
}
