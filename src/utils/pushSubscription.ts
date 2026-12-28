// プッシュ通知の購読の取得・登録・解除を行うユーティリティ（#506）。
//
// アプリ用の Service Worker（public/sw.js）が登録されている環境でのみ
// PushManager を使える。MSW モード（NEXT_PUBLIC_USE_MSW=true）では
// ServiceWorkerRegistrar がアプリ用 SW を登録しないため PushManager が使えず、
// 代わりにダミーの購読情報を生成して MSW のモック API へ送る。
// これによりローカル開発でも登録・解除の流れ（許可 → 登録 → ログアウト時の解除）を
// 確認できる（#506 の AC）。
import { MOCK_PUSH_ENDPOINT_STORAGE_KEY } from "@/constants/push";
import { isMockAuthEnabled } from "@/services/mockAuth";
import { unregisterPushSubscription } from "@/services/pushSubscription";
import { isAppServiceWorkerEnabled } from "@/utils/environment";
import type { PushSubscriptionPayload } from "@/types/push";

// VAPID 公開鍵。ビルド時に埋め込まれ、ブラウザに渡る前提の値（NatuEve_API ADR-0059）。
// 未設定の環境では購読の導線を出さない（#506）。
export function getVapidPublicKey(): string {
  return process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";
}

// このアプリでプッシュ通知の購読の導線を出してよいかどうか。
// アプリ用 SW を登録するビルド（本番）と、MSW で流れを確認する開発時だけ有効にする。
// 登録の要否の判定（#438 の gating）は utils/environment に寄せている。
export function isPushFlowEnabled(): boolean {
  if (isMockAuthEnabled()) {
    return true;
  }
  return isAppServiceWorkerEnabled();
}

// この環境がプッシュ通知の購読に対応しているかどうか。
// 未対応環境（PushManager や Notification がない）でも呼び出し側が壊れないよう false を返す。
export function isPushSupported(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return (
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

// 現在の通知の許可状態。未対応環境では null を返す。
export function getPushPermission(): NotificationPermission | null {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return null;
  }
  return Notification.permission;
}

// VAPID 公開鍵（base64url）を PushManager.subscribe の applicationServerKey 用の
// Uint8Array に変換する。
export function urlBase64ToUint8Array(
  base64Url: string,
): Uint8Array<ArrayBuffer> {
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const padding =
    base64.length % 4 === 0 ? "" : "=".repeat(4 - (base64.length % 4));
  const binary = atob(base64 + padding);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// バイト列を base64url に変換する。モック購読の endpoint・keys の生成に使う。
function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

// 長さ length バイトのランダムな base64url 文字列を生成する。
function randomBase64Url(length: number): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return toBase64Url(bytes);
}

// localStorage へのアクセス自体が SecurityError を投げる環境があるため、
// モック購読の endpoint の保存は補助機能として失敗しても続行する。
function readMockPushEndpoint(): string | null {
  try {
    return window.localStorage.getItem(MOCK_PUSH_ENDPOINT_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeMockPushEndpoint(endpoint: string): void {
  try {
    window.localStorage.setItem(MOCK_PUSH_ENDPOINT_STORAGE_KEY, endpoint);
  } catch {
    // 保存できない場合は解除の流れだけ省略する（確認には支障しない）
  }
}

function clearMockPushEndpoint(): void {
  try {
    window.localStorage.removeItem(MOCK_PUSH_ENDPOINT_STORAGE_KEY);
  } catch {
    // 読み取りに失敗している環境では何も消すものがない
  }
}

// MSW モード用のダミーの購読情報を生成する。
// endpoint は API の許可リスト（NatuEve_API ADR-0059）に一致する
// fcm.googleapis.com の形に合わせる。
function createMockPushSubscription(): PushSubscriptionPayload {
  const endpoint = `https://fcm.googleapis.com/fcm/send/mock-${randomBase64Url(16)}`;
  writeMockPushEndpoint(endpoint);
  return {
    endpoint,
    keys: {
      p256dh: randomBase64Url(65),
      auth: randomBase64Url(16),
    },
    expirationTime: null,
  };
}

// プッシュ通知を購読し、API へ送る購読情報を返す。
//
// 実環境では userVisibleOnly: true・applicationServerKey に VAPID 公開鍵を
// 指定して PushManager.subscribe を呼ぶ（#506）。
export async function subscribePushNotifications(): Promise<PushSubscriptionPayload> {
  if (isMockAuthEnabled()) {
    return createMockPushSubscription();
  }

  const vapidPublicKey = getVapidPublicKey();
  if (!vapidPublicKey) {
    throw new Error("VAPID 公開鍵が設定されていません");
  }

  // ready は SW が 1 つも登録されないオリジンでは永遠に解決しないため
  // getRegistration を使い、登録が無い場合は即座に失敗させる（#438）。
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) {
    throw new Error("Service Worker が登録されていないため購読できません");
  }
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
  });

  const json = subscription.toJSON();
  return {
    endpoint: json.endpoint ?? "",
    keys: {
      p256dh: json.keys?.p256dh ?? "",
      auth: json.keys?.auth ?? "",
    },
    expirationTime: json.expirationTime ?? null,
  };
}

// 現在このブラウザが持っている購読の endpoint を返す。購読がなければ null。
export async function getCurrentPushEndpoint(): Promise<string | null> {
  if (isMockAuthEnabled()) {
    return readMockPushEndpoint();
  }

  // ready は SW が 1 つも登録されないオリジンでは永遠に解決しないため
  // getRegistration を使う（dev の実 API モードでは SW が登録されない。#438）。
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) {
    return null;
  }
  const subscription = await registration.pushManager.getSubscription();
  return subscription?.endpoint ?? null;
}

// すでにこのブラウザで購読済みかどうか。許可を促す表示の抑止に使う。
export async function hasActivePushSubscription(): Promise<boolean> {
  return (await getCurrentPushEndpoint()) !== null;
}

// プッシュ通知の購読を解除する。
//
// PushSubscription.unsubscribe() を先に呼び、その後に解除 API を呼ぶ（#506）。
// 解除 API が失敗してもブラウザ側の購読は消えており、API 側に残った行は
// 送信時の 404 / 410 で削除される（NatuEve_API ADR-0059）。
export async function unsubscribePushNotifications(): Promise<void> {
  if (isMockAuthEnabled()) {
    const endpoint = readMockPushEndpoint();
    if (!endpoint) {
      return;
    }
    await unregisterPushSubscription(endpoint);
    clearMockPushEndpoint();
    return;
  }

  // ready は SW が 1 つも登録されないオリジンでは永遠に解決しないため
  // getRegistration を使う。登録が無い場合は解除すべき購読も無いので何もしない
  // （登録失敗を「非致命」として続行する ServiceWorkerRegistrar の方の方針と揃える）。
  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) {
    return;
  }
  const subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    return;
  }

  const endpoint = subscription.endpoint;
  await subscription.unsubscribe();
  await unregisterPushSubscription(endpoint);
}

// サインアウト時の購読解除。解除に失敗してもサインアウト自体は
// 続行させたい（失敗時は API 側の送信エラーによる行削除に任せる）ため、
// エラーを握りつぶしてログだけ出す。
export async function unsubscribePushSubscriptionQuietly(): Promise<void> {
  try {
    await unsubscribePushNotifications();
  } catch (error) {
    console.warn("プッシュ通知の購読の解除に失敗しました", error);
  }
}
