"use client";

import { ConfirmModal } from "@/components/molecules/ConfirmModal";

// 用途ごとの文言と重ね順。
// 期限内の取り消しと、期限後の欠席連絡で同じ確認モーダルを使い分ける。
const CONFIRM_VARIANTS = {
  cancel: {
    title: "申し込みを取り消しますか？",
    // 本文はイベント名に続けて表示する
    description: "の申込を取り消します。",
    confirmLabel: "取り消す",
    closeLabel: "申し込み取り消し確認を閉じる",
    // 申し込み内容モーダル（z-50）の上に重ねる
    overlayZIndex: "z-[60]",
  },
  absence: {
    title: "イベントを欠席しますか？",
    description: "のイベントを欠席します。",
    confirmLabel: "欠席する",
    closeLabel: "欠席確認を閉じる",
    // 欠席連絡モーダル（z-[60]）の上に重ねる
    overlayZIndex: "z-[70]",
  },
} as const;

type ParticipationCancelConfirmVariant = keyof typeof CONFIRM_VARIANTS;

type ParticipationCancelConfirmModalProps = {
  isOpen: boolean;
  // イベント名。本文に埋め込む
  eventTitle: string;
  // 確認の用途。期限内の取り消しは "cancel"、期限後の欠席連絡は "absence"。
  variant?: ParticipationCancelConfirmVariant;
  // 送信中かどうか。true の間は閉じさせない
  isSubmitting: boolean;
  // 「取り消す」「欠席する」押下時に呼ぶ
  onConfirm: () => void;
  // 「やめる」「背景」「Escape」で呼ぶ
  onClose: () => void;
};

// 参加の取り消し・欠席連絡の最終確認モーダル。
//
// 直前のモーダルの上に重ねて表示するため、用途に応じた z-index を variant から引く。
export function ParticipationCancelConfirmModal({
  isOpen,
  eventTitle,
  variant = "cancel",
  isSubmitting,
  onConfirm,
  onClose,
}: Readonly<ParticipationCancelConfirmModalProps>) {
  const texts = CONFIRM_VARIANTS[variant];

  return (
    <ConfirmModal
      isOpen={isOpen}
      title={texts.title}
      confirmLabel={texts.confirmLabel}
      cancelLabel="やめる"
      closeLabel={texts.closeLabel}
      overlayClassName={texts.overlayZIndex}
      isSubmitting={isSubmitting}
      onConfirm={onConfirm}
      onClose={onClose}
    >
      「{eventTitle}」{texts.description}
      <br />
      この操作は取り消せません。
    </ConfirmModal>
  );
}
