import { ExternalLink, FilePlus2, FileText } from "lucide-react";
import Link from "next/link";

import { PillButton } from "@/components/atoms/PillButton";
import { EventReportImageCarousel } from "@/components/molecules/event-detail/EventReportImageCarousel";
import { SurfaceCard } from "@/components/molecules/SurfaceCard";
import { CardContent } from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";
import type { ReportDetail } from "@/types/report";
import { normalizeAssetUrl } from "@/utils/media";

import {
  EVENT_REPORT_IMAGES_SECTION_ID,
  EVENT_REPORT_PDFS_SECTION_ID,
} from "./eventReportSections";

type EventReportListProps = {
  report?: ReportDetail | null;
  // 「レポートを作成」ボタンからレポート投稿画面へ遷移するためのイベントID。
  eventId?: string;
  // 主催者（サインイン中のユーザー＝投稿者）には、未投稿のとき「レポートを作成」ボタン付きの空状態を出す。
  // 主催者以外には、未投稿のとき活動レポートの予告を出す。
  isOrganizer?: boolean;
  // イベントが開催終了しているか。未投稿の予告の文言を「開催後に公開」と「投稿待ち」で切り替える。
  eventEnded?: boolean;
};

// 投稿日時を「投稿日時 YYYY年M月D日」形式で表示する。
const formatReportDate = (value: string): string =>
  `投稿日時 ${new Date(value).toLocaleDateString("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Tokyo",
  })}`;

type EmptyReportCardProps = {
  eventId?: string;
};

// 主催者向けのレポート未投稿の空状態。レポート作成画面への導線を表示する。
function EmptyReportCard({ eventId }: Readonly<EmptyReportCardProps>) {
  const reportPostUrl = eventId
    ? `${ROUTES.REPORT_POST}?eventId=${encodeURIComponent(eventId)}`
    : ROUTES.REPORT_POST;

  return (
    <SurfaceCard>
      <CardContent className="px-4 sm:px-6">
        <div className="flex flex-col items-center px-4 py-8 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50">
            <FileText className="h-7 w-7 text-emerald-600" />
          </div>
          <p className="mt-5 text-base font-bold text-slate-900">
            まだ活動レポートがありません
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
            開催後にレポートを作成すると、参加者や閲覧者に活動の様子を届けられます。
          </p>
          <PillButton asChild tone="brand" className="mt-6">
            <Link href={reportPostUrl}>
              <FilePlus2 className="h-4 w-4" />
              レポートを作成
            </Link>
          </PillButton>
        </div>
      </CardContent>
    </SurfaceCard>
  );
}

// 活動レポートの予告で、公開後に見られる内容を3つに分けて紹介する。
const REPORT_PREVIEW_ITEMS = [
  { title: "当日の写真", description: "活動の様子を写真で見られます。" },
  {
    title: "活動の内容と成果",
    description:
      "何をして、どんな成果があったか（例：捕獲した数、見られた生き物）。",
  },
  { title: "記録・資料", description: "配布資料や記録をPDFで見られます。" },
] as const;

type ReportPreviewCardProps = {
  eventEnded: boolean;
};

// 主催者以外向けのレポート未投稿の予告（デザイン案A）。
// 何が公開されるのかを先に伝え、タブを開いても空振りに感じさせない。
// 開催終了後は、まだ投稿されていないことが分かる見出しに切り替える。
function ReportPreviewCard({ eventEnded }: Readonly<ReportPreviewCardProps>) {
  return (
    <SurfaceCard>
      <CardContent className="px-5 sm:px-6">
        <span className="inline-flex h-6 items-center rounded-full bg-(--brand-green-tile) px-2.5 text-xs font-bold text-[#1E2C10]">
          {eventEnded ? "投稿待ち" : "開催後に公開"}
        </span>
        <h2 className="mt-2.5 mb-1.5 text-lg leading-[27px] font-extrabold text-slate-900 sm:mt-3 sm:mb-2 sm:text-xl sm:leading-[30px]">
          {eventEnded
            ? "活動レポートは主催者の投稿待ちです"
            : "このイベントの活動レポートは、開催後にここで公開されます"}
        </h2>
        <p className="mb-5 text-[13px] leading-[1.7] text-slate-700 sm:text-sm sm:leading-[1.75]">
          イベントが終わると、主催者が当日の様子や活動の成果を報告します。参加しなかった人も、どんな活動だったかを後から見られます。
        </p>
        <ul className="flex flex-wrap gap-3">
          {REPORT_PREVIEW_ITEMS.map((item) => (
            <li
              key={item.title}
              className="flex-[1_1_200px] rounded-xl border border-slate-200 bg-(--surface-muted) p-4"
            >
              <p className="mb-1 text-sm font-bold text-[#1E2C10]">
                {item.title}
              </p>
              <p className="text-[13px] leading-[1.6] text-slate-600">
                {item.description}
              </p>
            </li>
          ))}
        </ul>
      </CardContent>
    </SurfaceCard>
  );
}

type ExternalReportCardProps = {
  report: ReportDetail;
  externalUrls: string[];
};

// 外部サイトでレポートを公開している場合の専用カード。
function ExternalReportCard({
  report,
  externalUrls,
}: Readonly<ExternalReportCardProps>) {
  const externalUrl = externalUrls[0];
  if (!externalUrl) {
    return null;
  }

  return (
    <SurfaceCard>
      <CardContent className="px-4 sm:px-6">
        <h2 className="text-lg font-bold text-slate-900">活動レポート</h2>
        <p className="mt-1.5 text-xs text-slate-500">
          {formatReportDate(report.createdAt)}
        </p>

        <div className="mt-5 rounded-2xl border border-sky-100 bg-sky-50 px-4 py-6 text-center sm:px-6 sm:py-8">
          <div className="flex justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-sm">
              <ExternalLink className="h-6 w-6 text-sky-600" />
            </div>
          </div>
          <p className="mt-4 text-lg font-bold text-slate-800">
            レポートは主催者のサイトで公開されています
          </p>
          <p className="mt-2 break-all text-sm text-slate-500">
            {externalUrl}
            <span className="sm:whitespace-nowrap"> ／ 別のタブで開きます</span>
          </p>
          <a
            href={normalizeAssetUrl(externalUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#85B7EB] px-6 py-2.5 text-sm font-semibold text-[#1E2C10] transition hover:opacity-90 sm:w-auto"
          >
            レポートを読む
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </CardContent>
    </SurfaceCard>
  );
}

type ReportCardProps = {
  report: ReportDetail;
  imageSources: string[];
  pdfSources: string[];
};

// 通常の活動レポート（本文・画像・PDF）。
function ReportCard({
  report,
  imageSources,
  pdfSources,
}: Readonly<ReportCardProps>) {
  return (
    <SurfaceCard>
      <CardContent className="px-4 sm:px-6">
        <h2 className="text-lg font-bold text-slate-900">活動レポート</h2>
        <p className="mt-1.5 text-xs text-slate-500">
          {formatReportDate(report.createdAt)}
        </p>

        <div className="mt-5 space-y-6">
          {report.content ? (
            <p className="break-words whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {report.content}
            </p>
          ) : (
            <p className="text-sm text-slate-500">レポート本文はありません。</p>
          )}

          {imageSources.length > 0 ? (
            <section id={EVENT_REPORT_IMAGES_SECTION_ID}>
              <EventReportImageCarousel images={imageSources} />
            </section>
          ) : null}

          {pdfSources.length > 0 ? (
            <section id={EVENT_REPORT_PDFS_SECTION_ID}>
              <div className="mt-3 space-y-2">
                {pdfSources.map((url, index) => (
                  <a
                    key={url}
                    href={normalizeAssetUrl(url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-stretch gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between sm:px-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50">
                        <FileText className="h-5 w-5 text-red-400" />
                      </div>
                      <span className="truncate text-sm font-bold text-slate-800">
                        {report.pdfFilenames?.[index] ||
                          url.split("/").pop() ||
                          "PDF"}
                      </span>
                    </div>
                    <span className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 sm:px-4">
                      <ExternalLink className="h-3.5 w-3.5" />
                      開く
                    </span>
                  </a>
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </CardContent>
    </SurfaceCard>
  );
}

export function EventReportList({
  report,
  eventId,
  isOrganizer,
  eventEnded = false,
}: Readonly<EventReportListProps>) {
  if (!report) {
    return isOrganizer ? (
      <EmptyReportCard eventId={eventId} />
    ) : (
      <ReportPreviewCard eventEnded={eventEnded} />
    );
  }

  const externalUrls = report.externalUrls ?? [];

  if (externalUrls.length > 0) {
    return <ExternalReportCard report={report} externalUrls={externalUrls} />;
  }

  const imageSources = report.imageUrls?.length
    ? report.imageUrls
    : (report.imageObjectKeys ?? []);
  const pdfSources = report.pdfUrls?.length
    ? report.pdfUrls
    : (report.pdfObjectKeys ?? []);

  return (
    <ReportCard
      report={report}
      imageSources={imageSources}
      pdfSources={pdfSources}
    />
  );
}
