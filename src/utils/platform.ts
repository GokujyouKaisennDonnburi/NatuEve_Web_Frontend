// PWA ホーム画面追加の案内（#475）のためのプラットフォーム判定。
// UA 文字列を主に、userAgentData やタッチ可能数を補助として判定する。
// 結果は /guide/smartphone の表示切替と、申し込み完了後のボトムシートの表示制御で使う。

export type GuideView = "android" | "ios" | "pc" | "inapp";

type DetectGuideViewOptions = {
  // navigator.userAgentData?.platform。未対応のブラウザでは undefined。
  userAgentDataPlatform?: string;
  // iPadOS 13 以降の Safari は Macintosh と同じ UA を出すため、タッチ可能数で見分ける。
  maxTouchPoints?: number;
};

// アプリ内ブラウザの目印。X(Twitter)・LINE・Facebook・Google アプリなど、
// ホストアプリの WebView で開かれているケースを拾う。
// Firefox iOS(FxiOS) は WebView のホストではなく通常のブラウザのため含めない。
const INAPP_UA_PATTERN = /Line\/|LAR\/|Twitter|FBAN|FBAV|Instagram|GPA\/|GSA\//;

export function detectGuideView(
  userAgent: string,
  options: DetectGuideViewOptions = {},
): GuideView {
  const platform = options.userAgentDataPlatform ?? "";
  const maxTouchPoints = options.maxTouchPoints ?? 0;

  const isIos =
    /iPhone|iPad|iPod/.test(userAgent) ||
    (/Macintosh/.test(userAgent) && maxTouchPoints > 1) ||
    platform === "iOS";

  const isAndroid = /Android/.test(userAgent) || platform === "Android";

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
