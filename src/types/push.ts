// プッシュ通知の購読 API（POST /api/v1/push/subscriptions・
// POST /api/v1/push/subscriptions/unsubscribe）の DTO 群。
// バックエンドの契約は NatuEve_API ADR-0059 に従う（#506）。

// ブラウザの PushSubscription.keys に対応する DTO。
export type PushSubscriptionKeys = {
  p256dh: string;
  auth: string;
};

// ブラウザの PushSubscription.toJSON() と同じ形の購読情報。
// expirationTime は UNIX 時間のミリ秒。ブラウザが null を返した場合は null か省略。
export type PushSubscriptionPayload = {
  endpoint: string;
  keys: PushSubscriptionKeys;
  expirationTime?: number | null;
};

// 解除エンドポイントへのリクエストボディ DTO。
export type UnsubscribePushSubscriptionRequest = {
  endpoint: string;
};

// 購読 API のエラーレスポンスボディ DTO。
export type PushSubscriptionErrorBody = {
  error: {
    code: string;
    message: string;
  };
};

// 購読 API のエラーコード（ハンドリングで区別するもの）。
export const PushSubscriptionErrorCode = {
  InvalidRequest: "invalid_request",
  Unauthorized: "unauthorized",
  PushUnavailable: "push_unavailable",
  InternalError: "internal_error",
} as const;

// 購読 API のエラー。code を保持し、呼び出し側で 503 push_unavailable 等を判別できるようにする。
export class PushSubscriptionError extends Error {
  readonly code: string;
  readonly status: number;

  // コンストラクタ
  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = "PushSubscriptionError";
    this.code = code;
    this.status = status;
  }
}
