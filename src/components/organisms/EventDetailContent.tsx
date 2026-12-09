"use client";

import type { EventDetailType } from "@/components/molecules/event-detail/types";
import type { EventDetailTab } from "@/components/molecules/event-detail/EventDetailTabs";
import { EventGoneNotice } from "@/components/molecules/EventGoneNotice";
import { EventDetail } from "@/components/organisms/EventDetail";
import { APP_NAME } from "@/constants/config";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { useEventDetail } from "@/hooks/useEventDetail";
import type { ReportDetail } from "@/types/report";

type EventDetailContentProps = {
  // サーバー側で取得済みのイベント詳細。
  initialEvent: EventDetailType;
  // サーバー側で取得済みの活動レポート。未投稿時は null。
  initialReport: ReportDetail | null;
  // サーバーで判定した初期タブ。初回描画とハイドレーションを一致させる。
  initialTab: EventDetailTab;
  // SSR 時の描画時刻(epoch ms)。サーバー HTML とハイドレーション時の表示を揃える。
  initialNow: number;
};

// イベント詳細ページのクライアント側エントリーポイント。
// サーバーで描画した初期データを表示しつつ、操作に必要な再取得を担当する。
export function EventDetailContent({
  initialEvent,
  initialReport,
  initialTab,
  initialNow,
}: Readonly<EventDetailContentProps>) {
  const { event, report, refetchEvent, isGone } = useEventDetail(
    initialEvent,
    initialNow,
    initialReport,
  );

  // 開いている間に取りやめられた場合は、古い内容を表示し続けない（ADR-0008）。
  // EventDetail の h1 ごと差し替えるため見出しを h1 にし、失われるフォーカスを見出しへ移す。
  // SSR 時の metadata のタイトル（イベント名）も残さないよう、タブのタイトルも差し替える。
  if (isGone) {
    return (
      <>
        <title>{`${PAGE_TITLES.EVENT_DETAIL_GONE} | ${APP_NAME}`}</title>
        <EventGoneNotice headingLevel="h1" focusOnMount />
      </>
    );
  }

  return (
    <EventDetail
      event={event}
      report={report}
      initialTab={initialTab}
      onEventRefetch={refetchEvent}
      initialNow={initialNow}
    />
  );
}
