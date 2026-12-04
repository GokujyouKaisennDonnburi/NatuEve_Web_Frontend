// PWA ホーム画面追加の案内（#475）のためのプラットフォーム判定。
// UA 文字列を主に、userAgentData やタッチ可能数を補助として判定する。
// 結果は /guide/smartphone の表示切替と、申し込み完了後のボトムシートの表示制御で使う。

export type GuideView = "android" | "ios" | "pc" | "inapp";

export type PlatformDetectOptions = {
  // navigator.userAgentData?.platform。未対応のブラウザでは undefined。
  userAgentDataPlatform?: string;
  // iPadOS 13 以降の Safari は Macintosh と同じ UA を出すため、タッチ可能数で見分ける。
  maxTouchPoints?: number;
};

// アプリ内ブラウザの目印。X(Twitter)・LINE・Facebook・Google アプリなど、
// ホストアプリの WebView で開かれているケースを拾う。
// Firefox iOS(FxiOS) は WebView のホストではなく通常のブラウザのため含めない。
const INAPP_UA_PATTERN = /Line\/|LAR\/|Twitter|FBAN|FBAV|Instagram|GPA\/|GSA\//;

type PlatformMatch = {
  isIos: boolean;
  isAndroid: boolean;
};

// UA と補助情報から OS（iOS / Android / それ以外）を判定する共通部分。
// detectGuideView と detectGuideBrowser で同じ判定を使うため切り出した。
function matchPlatform(
  userAgent: string,
  options: PlatformDetectOptions,
): PlatformMatch {
  const platform = options.userAgentDataPlatform ?? "";
  const maxTouchPoints = options.maxTouchPoints ?? 0;

  const isIos =
    /iPhone|iPad|iPod/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && maxTouchPoints > 1) ||
    platform === "iOS";

  const isAndroid = /Android/.test(userAgent) || platform === "Android";

  return { isIos, isAndroid };
}

export function detectGuideView(
  userAgent: string,
  options: PlatformDetectOptions = {},
): GuideView {
  const { isIos, isAndroid } = matchPlatform(userAgent, options);

  if (!isIos && !isAndroid) {
    return "pc";
  }

  // Android の WebView は UA に "; wv)" を含む。ホストアプリ固有の目印が
  // なくても WebView なら追加案内が動かないため、アプリ内ブラウザ扱いにする。
  const isInApp =
    INAPP_UA_PATTERN.test(userAgent) ||
    (isAndroid && /;\s*wv\)/.test(userAgent));

  if (isInApp) {
    return "inapp";
  }

  return isIos ? "ios" : "android";
}

// ブラウザの種類判定（#487）。#487 の表示条件に従い、Android では Chrome 以外、
// iPhone/iPad では Safari 以外で開き直しの案内を出す。
// ※ iOS 16.4 以降は Chrome iOS なども独自メニューからホーム画面に追加できるため、
//   実機では開き直しが不要になる可能性がある（issue の備考どおり実機確認を別途行う）。
// detectGuideView と独立した純関数とし、既存の判定は壊さない。
export type GuideBrowser = "android-chrome" | "ios-safari" | "other-browser";

export function detectGuideBrowser(
  userAgent: string,
  options: PlatformDetectOptions = {},
): GuideBrowser {
  const { isIos, isAndroid } = matchPlatform(userAgent, options);

  if (isIos) {
    // ガイドの手順は Safari の共有メニュー前提で書かれているため（#487 の表示条件）、
    // Safari 以外は Safari で開き直す案内の対象にする。
    // iOS 16.4 以降は他社ブラウザでも追加できる場合があるため、案内は
    // 「確実にできるのは Safari」という扱いにする（実機確認は別途）。
    // 除外リストは主要なもののみ。DuckDuckGo(Ddg) など漏れたものは
    // Safari 向け案内になり、従来の挙動と同じになる。
    const isIosSafari =
      /Safari\//.test(userAgent) &&
      !/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|Ddg\//.test(userAgent);

    return isIosSafari ? "ios-safari" : "other-browser";
  }

  if (isAndroid) {
    // Samsung Internet や Edge・Opera などは Chrome の UA を引き継いで出すため、
    // 目印の有無で Chrome 本家かどうかを見分ける。
    // Firefox は Chrome の UA を引き継がないため、Chrome/ の前提条件で除外される。
    // 除外リストは主要なもののみ。Brave・Vivaldi など UA が Chrome と同じものは
    // 判別できず Chrome 向け案内になり、従来の挙動と同じになる。
    // WebView（"; wv)"）も Chrome の UA を持つがブラウザではないため除外する。
    // WebView は detectGuideView で inapp 扱いになるため、実際の表示ではそちらが優先される。
    const isAndroidChrome =
      /Chrome\//.test(userAgent) &&
      !/SamsungBrowser|EdgA\/|OPR\/|DuckDuckGo\/|YaBrowser\/|UCBrowser\/|MiuiBrowser\/|HuaweiBrowser\//.test(
        userAgent,
      ) &&
      !/;\s*wv\)/.test(userAgent);

    return isAndroidChrome ? "android-chrome" : "other-browser";
  }

  // PC は開き直し案内の対象外のため、返す値は呼び出し側で捨てられる。
  return "other-browser";
}

// ホーム画面から開いた（スタンドアロン表示）かどうか。
// 追加済みの端末に追加案内を出さないために使う。
export function isStandaloneDisplay(): boolean {
  if (window.matchMedia("(display-mode: standalone)").matches) {
    return true;
  }

  // iOS Safari 専用のプロパティ。標準の display-mode では判定できない。
  const iosStandalone = (navigator as Navigator & { standalone?: boolean })
    .standalone;

  return iosStandalone === true;
}

// 判定に使う補助情報をクライアントからまとめて取り出す。
// navigator へのアクセスはクライアントでしかできないため、useEffect 内から呼ぶこと。
// 判定フック（useGuideView・useGuideBrowser）で共有するため切り出した。
export function getPlatformDetectOptions(): PlatformDetectOptions {
  // userAgentData は lib.dom に型が無い（実験的 API）ため、安全に任意の値として取り出す。
  const uaData = (
    navigator as Navigator & {
      userAgentData?: { platform: string };
    }
  ).userAgentData;

  return {
    userAgentDataPlatform: uaData?.platform,
    maxTouchPoints: navigator.maxTouchPoints,
  };
}
