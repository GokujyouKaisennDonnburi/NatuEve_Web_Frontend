"use client";

import { useAuthContext } from "@/components/layouts/AuthProvider";
import { showCompletionToast } from "@/components/molecules/CompletionToast";
import { ParticipationAbsenceModal } from "@/components/organisms/participation/ParticipationAbsenceModal";
import { ParticipationCancelConfirmModal } from "@/components/organisms/participation/ParticipationCancelConfirmModal";
import { ParticipationDetailModal } from "@/components/organisms/participation/ParticipationDetailModal";
import { ParticipationModal } from "@/components/organisms/participation/ParticipationModal";
import { Button } from "@/components/ui/button";
import { BRAND_PILL_CTA_CLASS } from "@/constants/styles";
import { cn } from "@/lib/utils";
import { leaveEvent, reportAbsence } from "@/services/participate";
import type { EventDetailCost } from "@/types/event";
import type { AbsenceReason, ParticipantEntry } from "@/types/participate";
import {
  AbsenceError,
  AbsenceErrorCode,
  LeaveError,
  LeaveErrorCode,
} from "@/types/participate";
import { formatMonthDayTime } from "@/utils/date";
import { isDeadlinePassed } from "@/utils/participation";
import { resolveSafeExternalUrl } from "@/utils/validation";
import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

// 未参加の申し込み導線（ボタン・外部リンク共通）のスタイル。
// 色・形状・hover / disabled は BRAND_PILL_CTA_CLASS に一元化し、
// button 要素と a 要素（asChild）で同じ見た目を保つため、サイズだけをここで足す。
const APPLY_BUTTON_CLASS = cn(
  BRAND_PILL_CTA_CLASS,
  "h-11 w-[140px] shrink-0 px-2 text-center text-[13px] whitespace-nowrap focus-visible:ring-[#9ABD5A] sm:w-40 sm:text-sm",
);

// 申し込み内容モーダルに表示する、このユーザー自身の申し込み内容。
// 申込内容 API（GET /api/v1/events/{id}/members/me）から取得した値をそのまま渡す。
export type ParticipationDetail = {
  // 申し込み日時(RFC3339)。取得できない場合は null。
  appliedAt: string | null;
  // カテゴリ別の申し込み内訳。取得できない場合は undefined となり、内訳の表示を省略する。
  // 金額は含まれないため、イベントの費用カテゴリ（costs）と突合して補う。
  participants?: ParticipantEntry[];
};

// 参加申し込みボタンのプロパティ
type EventParticipationButtonProps = {
  eventId: string;
  // 申し込みモーダルのヘッダーに出すイベント名
  eventTitle: string;
  // 申し込みモーダルのヘッダーに出す開催日時(RFC3339)
  eventDate: string;
  // 申し込み内容モーダルに出す終了日時(RFC3339)
  eventEndDate: string;
  // 申し込み内容モーダルに出す開催場所
  eventLocation: string;
  // 申し込み内容モーダルのヘッダーに出す主催者名
  organizerName?: string;
  // 参加の取り消し・欠席連絡の期限(RFC3339)。未設定の場合は期限なしとして扱う。
  // バックエンドの判定基準に合わせて申込期限（applicationDeadline）を渡す。
  participationDeadline?: string | null;
  // イベントの参加費用カテゴリ。人数選択の行として表示する。
  costs: EventDetailCost[] | undefined;
  disabled?: boolean; // 主催者自身のイベントなどで、参加申し込みを無効化するためのフラグ
  // イベントの定員（参加人数の上限）。未設定時は上限なし。
  capacity?: number;
  // 現在申込中の合計参加人数。未設定時は 0 として扱う。残り人数は capacity - participantCount で算出する。
  participantCount?: number;
  // 受付終了フラグ。true のとき参加申し込みボタンを無効化し「受付終了」と表示する。
  // 開催終了時（endDate 経過）または申込期限（applicationDeadline）超過で立てる。
  receptionClosed?: boolean;
  // 現在のユーザーが当該イベントに参加中かどうか。true の場合は参加キャンセルボタンを表示する。
  participating?: boolean;
  // 参加中ユーザーの申し込み内容。未参加・未取得の場合は undefined。
  participationDetail?: ParticipationDetail;
  // 現在のユーザーの参加申込人数（代表者を含む）。参加済み表示用。
  // 申込内容 API から取得するため、参加中と判明してから1往復遅れて届く。
  // 未取得の間は undefined となり、人数を伏せて「申し込み済み」とだけ表示する。
  partySize?: number;
  // イベントの外部申し込みURL（externalUrl）。設定されている（不正値を除く）場合は
  // モーダルを開かず、押下時に外部サイトへ新規タブで遷移する。
  // 未設定・null・空文字の場合は従来どおり参加申し込みモーダルを開く。
  externalUrl?: string | null;
  // 参加申し込み成功後に呼ばれるコールバック。参加状態の再取得をトリガーする。
  onParticipateSuccess?: () => void;
  // 参加キャンセル・欠席連絡の成功後に呼ばれるコールバック。参加状態の再取得をトリガーする。
  onCancelSuccess?: () => void;
};

// 参加キャンセルのエラーを種別ごとにトーストへ振り分ける
const handleLeaveError = (error: unknown) => {
  if (error instanceof LeaveError) {
    switch (error.code) {
      // イベント不存在 または 未参加
      case LeaveErrorCode.NotFound:
        toast.error(
          error.message || "イベントが見つからない、または参加していません。",
        );
        return;
      case LeaveErrorCode.Unauthorized:
        toast.error(error.message || "認証が必要です。");
        return;
      case LeaveErrorCode.InvalidRequest:
        toast.error(error.message || "リクエストが不正です。");
        return;
      default:
        toast.error(error.message);
        return;
    }
  }

  console.error("参加キャンセルに失敗しました。", error);
  toast.error("参加キャンセルに失敗しました。時間をおいて再度お試しください。");
};

// 欠席連絡のエラーを種別ごとにトーストへ振り分ける
const handleAbsenceError = (error: unknown) => {
  if (error instanceof AbsenceError) {
    switch (error.code) {
      // イベント不存在 または 未参加
      case AbsenceErrorCode.NotFound:
        toast.error(
          error.message || "イベントが見つからない、または参加していません。",
        );
        return;
      case AbsenceErrorCode.Unauthorized:
        toast.error(error.message || "認証が必要です。");
        return;
      case AbsenceErrorCode.InvalidRequest:
        toast.error(error.message || "リクエストが不正です。");
        return;
      case AbsenceErrorCode.EventEnded:
        toast.error(
          error.message || "イベントは終了しているため、欠席を連絡できません。",
        );
        return;
      case AbsenceErrorCode.EventCancelled:
        toast.error(
          error.message ||
            "イベントが取りやめになっているため、欠席を連絡できません。",
        );
        return;
      default:
        toast.error(error.message);
        return;
    }
  }

  console.error("欠席の連絡に失敗しました。", error);
  toast.error("欠席の連絡に失敗しました。時間をおいて再度お試しください。");
};

// 参加申し込みボタンコンポーネント
//
// 表示は定員・プログレスバー・残り人数を内包したピル形式。
// 申し込みの入力と送信は ParticipationModal が担当し、ここではピル表示とモーダル開閉を扱う。
// 参加中の場合は「申し込み済み + 内容の確認・取り消し」を表示し、
// 押下時はいきなり取り消さず「申し込み内容 → 取り消しの確認」の順にモーダルを重ねる。
export function EventParticipationButton({
  eventId,
  eventTitle,
  eventDate,
  eventEndDate,
  eventLocation,
  organizerName,
  participationDeadline,
  costs,
  disabled,
  capacity,
  participantCount,
  receptionClosed,
  participating = false,
  participationDetail,
  partySize,
  externalUrl,
  onParticipateSuccess,
  onCancelSuccess,
}: EventParticipationButtonProps) {
  // 申し込みに必要なのはセッションのトークンだけなので、
  // プロフィール取得を待たない isSessionLoading で操作可否を判定する。
  const { isSessionLoading } = useAuthContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  // 申し込み内容モーダルの開閉状態
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  // 取り消し確認モーダルの開閉状態
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  // 参加キャンセル送信中フラグ
  const [isCancelSubmitting, setIsCancelSubmitting] = useState(false);
  // 欠席連絡モーダル（理由選択）の開閉状態
  const [isAbsenceModalOpen, setIsAbsenceModalOpen] = useState(false);
  // 欠席の最終確認モーダルの開閉状態
  const [isAbsenceConfirmOpen, setIsAbsenceConfirmOpen] = useState(false);
  // 選択された欠席理由。任意選択のため未選択なら null。
  const [absenceReason, setAbsenceReason] = useState<AbsenceReason | null>(
    null,
  );
  // 欠席連絡送信中フラグ
  const [isAbsenceSubmitting, setIsAbsenceSubmitting] = useState(false);
  // 409 応答でサーバーが教えてくれた実際の期限状態。
  // "beforeDeadline" = 期限内（取り消しが正）/ "deadlinePassed" = 期限後（欠席連絡が正）。
  // クライアント側の判定がずれていた場合に、赤ボタンの分岐とラベルをサーバー基準へ補正する。
  // 補正は保持し続け、次の 409 で上書きされる（時間経過で実態が変わっても自己修復する）。
  const [serverDeadlineState, setServerDeadlineState] = useState<
    "beforeDeadline" | "deadlinePassed" | null
  >(null);

  // 期限を過ぎているかどうか。サーバー応答による補正を優先し、未補正の間は
  // クライアント側の判定を使う。期限内は取り消し、期限後は欠席連絡に導線が分かれる。
  const isDeadlineOver =
    serverDeadlineState === "beforeDeadline"
      ? false
      : serverDeadlineState === "deadlinePassed" ||
        isDeadlinePassed(participationDeadline);

  // 定員・残り人数の計算（残り = capacity - participantCount、swagger 準拠）
  const effectiveCapacity =
    typeof capacity === "number" && capacity >= 0 ? capacity : 0;
  const effectiveCurrent =
    typeof participantCount === "number" ? participantCount : 0;
  const remaining = Math.max(
    effectiveCapacity > 0 ? effectiveCapacity - effectiveCurrent : 0,
    0,
  );
  const hasCapacity = effectiveCapacity > 0;
  const participationRate = hasCapacity
    ? Math.min(effectiveCurrent / effectiveCapacity, 1)
    : 0;
  const isFull = hasCapacity && remaining === 0;
  // 残りわずかの判定は「定員の20%以下、かつ10人以下」とする。
  // 小規模（定員<=50）では20%が実効閾値となり開始時から発火せず、
  // 大規模では上限10人でクランプされ、残り人数が多いのに発火しないのを防ぐ。
  const isFew =
    hasCapacity &&
    !isFull &&
    remaining <= Math.min(effectiveCapacity * 0.2, 10);

  // externalUrl の有効判定は表示とクリックで共通して使うため、ここで一度だけ解決する。
  // 不正値は null に潰れ、未設定と同じ扱い（従来表示・モーダル）になる。
  const externalHref = resolveSafeExternalUrl(externalUrl);
  // 外部URLがあるイベントは外部サイトで定員を管理するため、定員由来の満員判定を無効化する。
  // 定員と externalUrl が併存する既存イベントでも、満員状態で外部URLへ遷移できるようにする。
  const isExternalReception = Boolean(externalHref);
  const isCapacityFull = !isExternalReception && isFull;

  // 未参加ボタンの文言。受付終了が最優先で、次に満員を優先する。
  // 申込期限を過ぎたイベントは満員かどうかに関係なく申し込めないため、先に「受付終了」を出す。
  // 外部URLがあるイベントは申し込み先が外部サイトであることを伝える。
  const buttonLabel = receptionClosed
    ? "受付終了"
    : isCapacityFull
      ? "現在満員です"
      : isExternalReception
        ? "外部サイトから申し込む"
        : "参加を申し込む";

  // 定員・残り人数の表示は、申し込みをなちゅいべ内で受けるイベントのみ。
  // 外部URLがあるイベントは外部サイトで定員を管理するため、ボタンだけを出す。
  // 幅判定と表示分岐の両方でこの値を使い、外部URLと定員表示の条件を一元化する。
  const hasCapacityDisplay = !externalHref && hasCapacity;

  // コントロールの無効状態を判定
  const isControlDisabled = disabled || isSessionLoading;

  // 外部受付リンクの無効条件。
  // 外部サイトでの申し込みにログイン状態は不要なため isSessionLoading は含めない。
  // 受付期限（receptionClosed）は外部URLイベントでも尊重する（外部URLでも受付期限で閉じる）。
  const isExternalApplyBlocked = disabled || receptionClosed;

  // ピル全体の薄見え判定。外部リンク表示時はリンク自体の無効条件に揃える。
  // セッションロード中でも外部サイトへの遷移は可能なため、押せるのに無効に見えないようにする。
  const isControlVisuallyDisabled = externalHref
    ? isExternalApplyBlocked
    : isControlDisabled;

  // 「内容の確認・取り消し」ボタンのクリックハンドラ。
  // 取り消しの前に、何を申し込んだのかと取り消し期限を確認できるようにする。
  const handleCancelClick = () => {
    if (isControlDisabled) return;

    setIsDetailModalOpen(true);
  };

  // 参加申し込みボタンのクリックハンドラ。ピル右側のボタンからモーダルを開く。
  // externalUrl が有効なイベントは外部サイトへのリンク（a 要素）を描画するため、
  // このハンドラはなちゅいべ内で受付するイベントのみでモーダルを開く。
  const handleButtonClick = () => {
    if (disabled || isSessionLoading || isCapacityFull || receptionClosed)
      return;

    setIsModalOpen(true);
  };

  // 申し込み内容モーダルの赤ボタン押下時の分岐。
  // 期限内は取り消しの確認へ、期限を過ぎている場合は欠席連絡へ進む。
  const handleRequestCancel = () => {
    if (isDeadlineOver) {
      setIsAbsenceModalOpen(true);
      return;
    }

    setIsCancelModalOpen(true);
  };

  // 最終確認へ進む。理由は未選択（null）でも進める。
  const handleRequestAbsenceConfirm = () => {
    setIsAbsenceConfirmOpen(true);
  };

  // 欠席連絡モーダルを閉じる。選択中の理由も破棄する。
  const handleCloseAbsenceModal = () => {
    setIsAbsenceModalOpen(false);
    setAbsenceReason(null);
  };

  // 欠席連絡の確定。成功したら重ねたモーダルをすべて閉じ、完了トーストを出す。
  const handleConfirmAbsence = () => {
    if (isAbsenceSubmitting) return;

    setIsAbsenceSubmitting(true);

    void (async () => {
      try {
        // reason は任意。未選択の場合は送らずに欠席だけを伝える。
        await reportAbsence(
          eventId,
          absenceReason ? { reason: absenceReason } : {},
        );

        showCompletionToast("イベントを欠席しました。");

        setIsAbsenceConfirmOpen(false);
        setIsAbsenceModalOpen(false);
        setIsDetailModalOpen(false);
        setAbsenceReason(null);
        onCancelSuccess?.();
      } catch (error) {
        // クライアントの期限判定がサーバーとずれて 409 になった場合は、
        // 取り消しの導線へ引き継いでユーザーが詰まらないようにする。
        // 期限切れ時に欠席連絡へ引き継ぐ leave 側の処理と対称の扱い。
        if (
          error instanceof AbsenceError &&
          error.code === AbsenceErrorCode.BeforeDeadline
        ) {
          // サーバー判定は期限内。以後は取り消し導線を優先して案内する。
          setServerDeadlineState("beforeDeadline");

          toast.error(
            error.message ||
              "申込期限内のため、申し込みの取り消しからお手続きください。",
          );

          setIsAbsenceConfirmOpen(false);
          setIsAbsenceModalOpen(false);
          setAbsenceReason(null);
          setIsCancelModalOpen(true);
          return;
        }

        // 失敗時はモーダルを開いたままにして、やり直せるようにする
        handleAbsenceError(error);
      } finally {
        setIsAbsenceSubmitting(false);
      }
    })();
  };

  // 取り消しの確定。成功したら確認・申し込み内容の両方を閉じ、完了トーストを出す。
  const handleConfirmCancel = () => {
    if (isCancelSubmitting) return;

    setIsCancelSubmitting(true);

    void (async () => {
      try {
        await leaveEvent(eventId);

        showCompletionToast("イベントの参加を取り消しました");

        setIsCancelModalOpen(false);
        setIsDetailModalOpen(false);
        onCancelSuccess?.();
      } catch (error) {
        // クライアントの期限判定がサーバーとずれて 409 になった場合は、
        // ユーザーが詰まらないよう欠席連絡モーダルへ引き継ぐ。
        if (
          error instanceof LeaveError &&
          error.code === LeaveErrorCode.DeadlinePassed
        ) {
          // サーバー判定は期限後。以後は欠席連絡導線を優先して案内する。
          setServerDeadlineState("deadlinePassed");

          toast.error(
            error.message ||
              "申込期限を過ぎています。主催者へ欠席を連絡してください。",
          );

          setIsCancelModalOpen(false);
          setIsAbsenceModalOpen(true);
          return;
        }

        // 失敗時はモーダルを開いたままにして、やり直せるようにする
        handleLeaveError(error);
      } finally {
        setIsCancelSubmitting(false);
      }
    })();
  };

  // 未参加のときに出す申し込みボタン。左右の余白の付け方だけが異なるため、
  // 定員表示ありでは右端（ml-auto）、ボタンだけの外部URLイベントではそのまま出す。
  const renderApplyButton = (positionClassName: string) => (
    <Button
      type="button"
      disabled={isControlDisabled || isCapacityFull || receptionClosed}
      onClick={handleButtonClick}
      className={cn(APPLY_BUTTON_CLASS, positionClassName)}
    >
      {buttonLabel}
    </Button>
  );

  // 外部URLありのイベントは定員表示がなくボタンだけのため、ピルをボタン幅にフィットさせて余白を減らす。
  const isButtonOnly = Boolean(externalHref) && !participating;

  return (
    <>
      <div
        className={cn(
          // 影は外側の帯（EventDetail）が持つため、ピル自体は枠線だけにする
          "mx-auto flex min-h-14 items-center rounded-full border border-slate-200 bg-white py-2 sm:min-h-16 sm:py-2.5",
          isButtonOnly
            ? // ボタンだけのときはコンテンツ幅に合わせる（flex は w-auto だと親幅いっぱいに伸びるため w-fit が必要）
              "w-fit px-4 sm:px-5"
            : // 右のボタンはピルの縁に寄せ、左の文字側だけ余白を広く取る
              "w-full justify-between gap-3 pr-2 pl-5 sm:gap-4 sm:pr-2.5 sm:pl-6",
          // 定員なしは文字が短いため狭くするが、ボタン（最大160px）と
          // 「定員なし」「現在N名」が1行に収まる幅は確保する
          !isButtonOnly &&
            (hasCapacityDisplay || participating
              ? "max-w-[520px]"
              : "max-w-[400px]"),
          isControlVisuallyDisabled && !participating && "opacity-70",
        )}
      >
        {participating ? (
          // 参加済み：チェックアイコン + 申込人数 + 内容の確認・取り消しボタン
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#9ABD5A] text-white"
                aria-hidden="true"
              >
                <Check className="size-3" strokeWidth={2.5} />
              </span>
              {/* 人数が未取得のうちは「1名」等で埋めず、確定してから括弧ごと添える。
                  取得を待つ数百ミリ秒のあいだ、実際と違う人数を見せないようにする。 */}
              <span className="text-xs font-bold text-[#173315] sm:text-sm">
                {typeof partySize === "number"
                  ? `申し込み済み（${partySize}名）`
                  : "申し込み済み"}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={
                disabled ||
                isSessionLoading ||
                isCancelSubmitting ||
                isAbsenceSubmitting
              }
              onClick={handleCancelClick}
              className="h-11 w-[140px] shrink-0 rounded-full border-[#9ABD5A] px-2 text-center text-xs font-bold whitespace-nowrap text-[#173315] hover:bg-[#9ABD5A]/10 focus-visible:ring-[#9ABD5A] disabled:opacity-50 sm:w-[160px] sm:text-sm"
            >
              {isCancelSubmitting || isAbsenceSubmitting
                ? "送信中…"
                : "内容の確認・取り消し"}
            </Button>
          </>
        ) : externalHref ? (
          // 外部URLあり：申し込みは外部サイトで行うため、定員表示なしでリンクだけを出す。
          isExternalApplyBlocked ? (
            // 受付終了など無効のときは href を持たないボタンで描画する。
            // href 付きの a 要素のままでは中クリックやコンテキストメニューで遷移できてしまうため。
            <Button type="button" disabled className={APPLY_BUTTON_CLASS}>
              {buttonLabel}
            </Button>
          ) : (
            // 支援技術に「リンク」と伝わり、URLのコピー・中クリックなどの標準操作も
            // 使えるように、Button（button 要素）ではなく a 要素として描画する。
            // asChild のため type は渡さない（a 要素の type は MIME タイプ用のため）。
            // 文言が長いため、共通クラスより幅を広げる（cn は tailwind-merge で後勝ち）。
            <Button
              asChild
              className={cn(APPLY_BUTTON_CLASS, "w-[164px] sm:w-[180px]")}
            >
              <a href={externalHref} target="_blank" rel="noopener noreferrer">
                {buttonLabel}
                {/* 新しいタブで開くことを、ラベルだけでは分からない支援技術向けに補足する */}
                <span className="sr-only">
                  （外部サイト・新しいタブで開きます）
                </span>
              </a>
            </Button>
          )
        ) : (
          // 未参加：定員・プログレスバー・残り人数 + 参加申込ボタン
          <>
            {hasCapacityDisplay ? (
              <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#838C7D] sm:text-sm">
                    定員{effectiveCapacity}名
                  </span>
                  {isFull ? (
                    <span className="text-xs font-bold text-red-500 sm:text-sm">
                      満員
                    </span>
                  ) : (
                    <span
                      className={cn(
                        "text-xs font-bold sm:text-sm",
                        // 白地で小さい太字でも読めるよう、コントラスト比 4.5:1 以上の濃い緑（約 7:1）にする
                        isFew ? "text-[#DE8F28]" : "text-(--brand-green-icon)",
                      )}
                    >
                      残り{remaining}名
                    </span>
                  )}
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuemin={0}
                  aria-valuemax={effectiveCapacity}
                  aria-valuenow={effectiveCurrent}
                  aria-label="参加状況"
                >
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      isFull || isFew
                        ? "bg-linear-to-r from-[#9ABD5A] to-(--brand-orange)"
                        : "bg-[#9ABD5A]",
                    )}
                    style={{ width: `${participationRate * 100}%` }}
                  />
                </div>
              </div>
            ) : (
              // 左の余白はピルの pl で取るため、ここでは足さない。
              // 「定員なし」「現在N名」はそれぞれ途中で折り返さず、幅が足りない狭い画面
              // （320px で参加人数が3桁など）ではボタンに重ならないよう2行に積む。
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-0.5 whitespace-nowrap sm:gap-x-4">
                <span className="text-xs font-bold text-[#838C7D] sm:text-sm">
                  定員なし
                </span>
                <span className="text-xs font-bold text-(--brand-green-icon) sm:text-sm">
                  現在{effectiveCurrent}名
                </span>
              </div>
            )}
            {renderApplyButton("ml-auto")}
          </>
        )}
      </div>

      {/* 参加申し込みモーダル。未登録者は「お客様情報 → 人数 → 完了」の順に進む。 */}
      <ParticipationModal
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        eventId={eventId}
        eventTitle={eventTitle}
        eventDate={eventDate}
        costs={costs}
        capacity={capacity}
        participantCount={participantCount}
        onParticipateSuccess={onParticipateSuccess}
      />

      {/* 申し込み内容モーダル。参加中のユーザーが内容と取り消し期限を確認する。 */}
      <ParticipationDetailModal
        isOpen={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        eventTitle={eventTitle}
        organizerName={organizerName ?? ""}
        appliedAt={participationDetail?.appliedAt ?? null}
        eventDate={eventDate}
        endDate={eventEndDate}
        location={eventLocation}
        participationDeadline={participationDeadline}
        deadlineOver={isDeadlineOver}
        participants={participationDetail?.participants}
        eventCosts={costs}
        onRequestCancel={handleRequestCancel}
        isBlocked={
          isCancelModalOpen || isAbsenceModalOpen || isAbsenceConfirmOpen
        }
      />

      {/* 取り消し確認モーダル。申し込み内容モーダルの上に重ねて表示する。 */}
      <ParticipationCancelConfirmModal
        isOpen={isCancelModalOpen}
        eventTitle={eventTitle}
        isSubmitting={isCancelSubmitting}
        onConfirm={handleConfirmCancel}
        onClose={() => setIsCancelModalOpen(false)}
      />

      {/* 欠席連絡モーダル。期限を過ぎている場合に、取り消しの代わりに理由を選んで連絡する。 */}
      <ParticipationAbsenceModal
        isOpen={isAbsenceModalOpen}
        eventTitle={eventTitle}
        deadlineLabel={formatMonthDayTime(participationDeadline ?? "")}
        isBlocked={isAbsenceConfirmOpen}
        reason={absenceReason}
        onReasonChange={setAbsenceReason}
        onSubmit={handleRequestAbsenceConfirm}
        onClose={handleCloseAbsenceModal}
      />

      {/* 欠席の最終確認モーダル。欠席連絡モーダルの上に重ねて表示する。 */}
      <ParticipationCancelConfirmModal
        variant="absence"
        isOpen={isAbsenceConfirmOpen}
        eventTitle={eventTitle}
        isSubmitting={isAbsenceSubmitting}
        onConfirm={handleConfirmAbsence}
        onClose={() => setIsAbsenceConfirmOpen(false)}
      />
    </>
  );
}

export default EventParticipationButton;
