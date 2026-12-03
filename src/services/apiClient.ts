import { MOCK_SERVER_ORIGIN } from "@/constants/api";
import { getSupabase } from "@/lib/supabase";
import {
  getMockAuthSession,
  isMockAuthEnabled,
  syncMockWorker,
} from "@/services/mockAuth";

// API のベース URL。ブラウザでは未設定時に相対パス（開発時は rewrites / MSW）を使うが、
// サーバー側の実 API 呼び出しでは必須（未設定なら resolveUrl が例外を投げる）。
const API_BASE_URL = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "").replace(
  /\/$/,
  "",
);

// APIリクエスト用のカスタムfetch関数を定義
type ApiFetchOptions = RequestInit & {
  auth?: boolean;
};

// 相対パス（"/api/..." 等）の場合のみベース URL を前置する。
// ブラウザのモック有効時は相対パスのままとする（MSW がインターセプト可能に）。
// サーバー側のモック有効時は Node.js 用 MSW が傍受できる固定オリジンへ変換する。
// 署名付き URL への直 PUT など絶対 URL はそのまま使う。
const resolveUrl = (input: RequestInfo | URL): RequestInfo | URL => {
  if (typeof input !== "string" || !input.startsWith("/")) {
    return input;
  }

  const mockEnabled = isMockAuthEnabled();

  // ブラウザの MSW は Service Worker が相対パスをインターセプトする
  if (mockEnabled && typeof window !== "undefined") {
    return input;
  }

  // Node.js の fetch は相対 URL を受け付けないため、開発時の Node.js 用 MSW が
  // インターセプトできる固定オリジンへ変換する
  if (mockEnabled && process.env.NODE_ENV === "development") {
    return new URL(input, MOCK_SERVER_ORIGIN).toString();
  }

  // サーバー側の実 API 呼び出しでは、相対 URL を Node.js の fetch が解決できないため
  // ベース URL の設定不備を明示する
  if (typeof window === "undefined" && !API_BASE_URL) {
    throw new Error(
      "サーバー側から API を呼び出す場合は NEXT_PUBLIC_API_BASE_URL を設定してください。",
    );
  }

  // 実 API 時は NEXT_PUBLIC_API_BASE_URL を前置
  return `${API_BASE_URL}${input}`;
};

// ヘッダーをマージする関数を定義
const mergeHeaders = (headers: HeadersInit | undefined) => {
  const mergedHeaders = new Headers(headers);
  mergedHeaders.set("Accept", "application/json");
  return mergedHeaders;
};

// APIリクエストを行う関数を定義
export async function apiFetch(
  input: RequestInfo | URL,
  init: ApiFetchOptions = {},
) {
  const { auth = true, headers, ...rest } = init; // authオプションをデフォルトでtrueに設定
  const mergedHeaders = mergeHeaders(headers); // ヘッダーをマージ

  // モック有効時は、認証の有無に関わらず Service Worker の起動完了を待つ。
  // useEffect は子から親（MSWProvider）の順に発火するため、待たないと初回描画の
  // auth: false のリクエストが MSW を素通りし、rewrites でローカル API に転送される（#477）。
  // サーバー側では syncMockWorker が何もしない（Node.js 用 MSW は instrumentation で起動する）。
  // 起動に失敗したとき（非セキュアコンテキストなど）は、モックのつもりで実 API に
  // 素通りさせないよう、auth: false のリクエストも例外にする。
  if (isMockAuthEnabled()) {
    await syncMockWorker(true);
  }

  // 認証が必要な場合は、Supabaseのセッションからアクセストークンを取得してAuthorizationヘッダーに設定
  if (auth) {
    if (isMockAuthEnabled()) {
      const mockSession = getMockAuthSession();
      if (mockSession?.token) {
        mergedHeaders.set("Authorization", `Bearer ${mockSession.token}`);
      }
    } else {
      const {
        data: { session },
      } = await getSupabase().auth.getSession();

      // セッションが存在する場合は、AuthorizationヘッダーにBearerトークンを設定
      if (session?.access_token) {
        mergedHeaders.set("Authorization", `Bearer ${session.access_token}`);
      }
    }
  }

  return fetch(resolveUrl(input), {
    ...rest,
    headers: mergedHeaders,
  });
}
