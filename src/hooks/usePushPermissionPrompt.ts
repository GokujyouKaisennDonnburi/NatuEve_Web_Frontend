"use client";

import { PUSH_PERMISSION_SUPPRESS_KEY } from "@/constants/push";
import { registerPushSubscription } from "@/services/pushSubscription";
import { PushSubscriptionError, PushSubscriptionErrorCode } from "@/types/push";
import {
  getPushPermission,
  getVapidPublicKey,
  hasActivePushSubscription,
  isPushFlowEnabled,
  isPushSupported,
  subscribePushNotifications,
} from "@/utils/pushSubscription";
import { useCallback } from "react";
import { toast } from "sonner";

// プッシュ通知の許可を促すトーストの表示と、許可後の購読登録の流れ（#506）。
//
// 許可を求めるタイミングは #441 の決定に従い、ログイン参加者の参加申込の成功後と、
// 主催者のイベント投稿の成功後に出す。初回訪問時には出さない。
// トーストは sonner（top-right）で出す。参加申込の完了画面では PWA インストールの
// ボトムシート（#475）が既に出るため、ボトムシートにすると重なる。
// ブラウザの許可ダイアログはトーストのボタン押下（ユーザー操作の途中）で出す。
// 表示の要否判定（対応環境・鍵の有無・許可状態など）は utils/pushSubscription に寄せ、
// このフックはトーストの表示と流れの進行だけを担当する（#475 の usePwaInstall と同じ分業）。

// トーストの文言。
const PROMPT_TITLE = "イベントのリマインドをプッシュ通知で受け取りますか？";
const PROMPT_DESCRIPTION =
  "参加・投稿したイベントの開始前日 18 時にお知らせします。";
const ACCEPT_LABEL = "受け取る";
const LATER_LABEL = "後で";
const SUBSCRIBED_MESSAGE =
  "プッシュ通知のリマインドを受け取れるようにしました。";
const SUBSCRIBE_FAILED_MESSAGE =
  "プッシュ通知の設定に失敗しました。時間をおいて再度お試しください。";
const PUSH_UNAVAILABLE_MESSAGE = "この環境ではプッシュ通知を利用できません。";

// トーストの表示時間。ms。許可ダイアログを出す判断をさせるため、通常より長めに取る。
const PROMPT_DURATION_MS = 10_000;

// 二重表示の防止。同じセッションで連続して呼ばれてもトーストは 1 つにする。
// フックをマウントしたコンポーネントが別々でも共有したい値のためモジュールレベルに置く。
let isPromptVisible = false;

// sessionStorage へのアクセス自体が SecurityError を投げる環境（Safari で
// すべての Cookie をブロックした場合など）があるため、抑制は補助機能として
// 失敗しても「抑制なし」で続行する（#475 の PWA インストール案内と同じ扱い）。
function isSuppressed(): boolean {
  try {
    return window.sessionStorage.getItem(PUSH_PERMISSION_SUPPRESS_KEY) !== null;
  } catch {
    return false;
  }
}

function suppressForSession(): void {
  try {
    window.sessionStorage.setItem(PUSH_PERMISSION_SUPPRESS_KEY, "1");
  } catch {
    // 抑制を記録できない環境では、次のトリガーで再度促す
  }
}

// 許可のリクエストから購読の登録までを行う。
// 「受け取る」ボタンと、すでに許可済みだった場合の自動購読の両方から使う。
async function subscribeAfterPermission(): Promise<void> {
  let permission = getPushPermission();
  if (permission === "default") {
    permission = await Notification.requestPermission();
  }

  if (permission !== "granted") {
    // 拒否された・ダイアログを閉じた場合は、そのセッション中は再度促さない
    suppressForSession();
    return;
  }

  try {
    const payload = await subscribePushNotifications();
    await registerPushSubscription(payload);
    toast.success(SUBSCRIBED_MESSAGE);
  } catch (error) {
    console.error("プッシュ通知の購読の登録に失敗しました", error);
    if (
      error instanceof PushSubscriptionError &&
      error.code === PushSubscriptionErrorCode.PushUnavailable
    ) {
      toast.error(PUSH_UNAVAILABLE_MESSAGE);
      return;
    }
    toast.error(SUBSCRIBE_FAILED_MESSAGE);
  }
}

// 許可を促すトーストを出す。
function showPromptToast(): void {
  isPromptVisible = true;
  toast(PROMPT_TITLE, {
    description: PROMPT_DESCRIPTION,
    duration: PROMPT_DURATION_MS,
    action: {
      label: ACCEPT_LABEL,
      onClick: () => {
        isPromptVisible = false;
        void subscribeAfterPermission();
      },
    },
    cancel: {
      label: LATER_LABEL,
      onClick: () => {
        isPromptVisible = false;
        suppressForSession();
      },
    },
    // 閉じるボタン・自動で消えた場合もフラグを戻す。抑制は「後で」の押下でのみ行う
    onDismiss: () => {
      isPromptVisible = false;
    },
    onAutoClose: () => {
      isPromptVisible = false;
    },
  });
}

// プッシュ通知の許可を促す。参加申込・イベント投稿の成功後などの
// ログイン済みのタイミングで呼ぶ（呼び出し側でログインを保証する）。
//
// 次の場合は何もしない。
// - 導線を出せるビルドでない（開発時の実 API モードなど）
// - この環境がプッシュ通知に未対応（PushManager・Notification がない）
// - VAPID 公開鍵が未設定（導線を出さない。#506）
// - すでに拒否している（permission が denied）
// - 同じセッションで「後で」を選んでいる
// - すでに購読済み
export function usePushPermissionPrompt() {
  const promptIfPossible = useCallback(async () => {
    if (isPromptVisible || isSuppressed()) {
      return;
    }
    if (!isPushFlowEnabled() || !isPushSupported() || !getVapidPublicKey()) {
      return;
    }

    const permission = getPushPermission();
    if (permission === "denied") {
      return;
    }

    if (await hasActivePushSubscription()) {
      return;
    }

    if (permission === "granted") {
      // すでに許可済みで購読が無い場合は、確認なしで購読して登録する
      await subscribeAfterPermission();
      return;
    }

    showPromptToast();
  }, []);

  return { promptIfPossible };
}

// テスト間でモジュールレベルの状態（二重表示の防止フラグ）を持ち越さないためのリセット。
// 本番コードでは使わない。
export function resetPushPermissionPromptForTest(): void {
  isPromptVisible = false;
}
