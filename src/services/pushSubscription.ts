import { apiFetch } from "@/services/apiClient";
import type {
  PushSubscriptionErrorBody,
  PushSubscriptionPayload,
  UnsubscribePushSubscriptionRequest,
} from "@/types/push";
import { PushSubscriptionError } from "@/types/push";

// エラーレスポンスを PushSubscriptionError へ変換する。
// バックエンドは { error: { code, message } } 形式でエラー詳細を返すため、
// code を取得して呼び出し側で 503 push_unavailable 等を判別できるようにする。
async function toPushSubscriptionError(
  response: Response,
  fallbackMessage: string,
): Promise<PushSubscriptionError> {
  let code = "internal_error";
  let message: string | undefined;
  try {
    const body = (await response.json()) as PushSubscriptionErrorBody;
    code = body?.error?.code ?? code;
    message = body?.error?.message;
  } catch {
    // JSON 以外のボディは無視する
  }

  return new PushSubscriptionError(
    code,
    message ?? `${fallbackMessage} (Status: ${response.status})`,
    response.status,
  );
}

// プッシュ通知の購読登録 API（POST /api/v1/push/subscriptions）を呼ぶ（要認証・#506）。
//
// ボディはブラウザの PushSubscription.toJSON() の結果（ADR-0059）。
// 同じ endpoint の再登録は上書きされ、成功時は 201（ボディなし）。
// VAPID 鍵が未設定の API 環境では 503 push_unavailable となる。
export async function registerPushSubscription(
  payload: PushSubscriptionPayload,
): Promise<void> {
  const response = await apiFetch("/api/v1/push/subscriptions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await toPushSubscriptionError(
      response,
      "プッシュ通知の購読の登録に失敗しました",
    );
  }
}

// プッシュ通知の購読解除 API（POST /api/v1/push/subscriptions/unsubscribe）を呼ぶ（要認証・#506）。
//
// 呼び出したユーザーの購読のうち、endpoint が一致するものだけを削除する。
// 該当する購読がなくても 204 を返す。endpoint は URL には載せずボディで送る（ADR-0059）。
export async function unregisterPushSubscription(
  endpoint: string,
): Promise<void> {
  const payload: UnsubscribePushSubscriptionRequest = { endpoint };

  const response = await apiFetch("/api/v1/push/subscriptions/unsubscribe", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw await toPushSubscriptionError(
      response,
      "プッシュ通知の購読の解除に失敗しました",
    );
  }
}
