import { describe, expect, it } from "vitest";

import { detectGuideBrowser, detectGuideView } from "@/utils/platform";

const IOS_SAFARI_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const IOS_CHROME_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.0.0 Mobile/15E148 Safari/604.1";
const IOS_LINE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari/604.1 Line/13.0.0";
const IOS_X_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1 Twitter for iPhone";
const ANDROID_CHROME_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36";
const ANDROID_WEBVIEW_UA =
  "Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36";
const PC_CHROME_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

describe("detectGuideView", () => {
  it("iPhone Safari を ios と判定する", () => {
    expect(detectGuideView(IOS_SAFARI_UA)).toBe("ios");
  });

  it("iPhone Chrome はプロンプトが出ないだけでブラウザなので ios と判定する", () => {
    expect(detectGuideView(IOS_CHROME_UA)).toBe("ios");
  });

  it("iPhone Firefox も WebView のホストではないため ios と判定する", () => {
    expect(
      detectGuideView(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/120.0 Mobile/15E148 Safari/605.1.15",
      ),
    ).toBe("ios");
  });

  it("UA が Macintosh の iPadOS(Safari) を ios と判定する", () => {
    const ua =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";

    expect(detectGuideView(ua, { maxTouchPoints: 5 })).toBe("ios");
  });

  it("Android Chrome を android と判定する", () => {
    expect(detectGuideView(ANDROID_CHROME_UA)).toBe("android");
  });

  it("Android の WebView を inapp と判定する", () => {
    expect(detectGuideView(ANDROID_WEBVIEW_UA)).toBe("inapp");
  });

  it("LINE のアプリ内ブラウザを inapp と判定する", () => {
    expect(detectGuideView(IOS_LINE_UA)).toBe("inapp");
  });

  it("X(Twitter) のアプリ内ブラウザを inapp と判定する", () => {
    expect(detectGuideView(IOS_X_UA)).toBe("inapp");
  });

  it("PC を pc と判定する", () => {
    expect(detectGuideView(PC_CHROME_UA)).toBe("pc");
  });

  it("UA に Android が無くても userAgentData が Android なら android と判定する", () => {
    // 一部の環境では UA 文字列の減色(reduced UA)で OS 名が落ちるため補助判定が必要。
    expect(
      detectGuideView("Mozilla/5.0 (Linux; K) AppleWebKit/537.36", {
        userAgentDataPlatform: "Android",
      }),
    ).toBe("android");
  });
});

describe("detectGuideBrowser", () => {
  it("Android の Chrome を android-chrome と判定する", () => {
    expect(detectGuideBrowser(ANDROID_CHROME_UA)).toBe("android-chrome");
  });

  it("Android の Samsung Internet を other-browser と判定する", () => {
    expect(
      detectGuideBrowser(
        "Mozilla/5.0 (Linux; Android 14; SM-S921B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/25.0 Chrome/122.0.0.0 Mobile Safari/537.36",
      ),
    ).toBe("other-browser");
  });

  it("Android の Firefox を other-browser と判定する", () => {
    expect(
      detectGuideBrowser(
        "Mozilla/5.0 (Android 14; Mobile; rv:123.0) Gecko/123.0 Firefox/123.0",
      ),
    ).toBe("other-browser");
  });

  it("Android の WebView を other-browser と判定する", () => {
    expect(detectGuideBrowser(ANDROID_WEBVIEW_UA)).toBe("other-browser");
  });

  it("Android の DuckDuckGo ブラウザを other-browser と判定する", () => {
    expect(
      detectGuideBrowser(
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0.0.0 Mobile Safari/537.36 DuckDuckGo/5",
      ),
    ).toBe("other-browser");
  });

  it("Android の Yandex ブラウザを other-browser と判定する", () => {
    expect(
      detectGuideBrowser(
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36 YaBrowser/24.0.0.0",
      ),
    ).toBe("other-browser");
  });

  it("iOS の DuckDuckGo ブラウザを other-browser と判定する", () => {
    expect(
      detectGuideBrowser(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1 Ddg/17.0",
      ),
    ).toBe("other-browser");
  });

  it("iPhone の Safari を ios-safari と判定する", () => {
    expect(detectGuideBrowser(IOS_SAFARI_UA)).toBe("ios-safari");
  });

  it("iPhone の Chrome（CriOS）を other-browser と判定する", () => {
    expect(detectGuideBrowser(IOS_CHROME_UA)).toBe("other-browser");
  });

  it("iPhone の Firefox（FxiOS）を other-browser と判定する", () => {
    expect(
      detectGuideBrowser(
        "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/120.0 Mobile/15E148 Safari/605.1.15",
      ),
    ).toBe("other-browser");
  });

  it("UA が Macintosh の iPadOS(Safari) を ios-safari と判定する", () => {
    const ua =
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15";

    expect(detectGuideBrowser(ua, { maxTouchPoints: 5 })).toBe("ios-safari");
  });

  it("UA が減色していても userAgentData が Android なら android-chrome と判定する", () => {
    expect(
      detectGuideBrowser(
        "Mozilla/5.0 (Linux; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Mobile Safari/537.36",
        { userAgentDataPlatform: "Android" },
      ),
    ).toBe("android-chrome");
  });

  it("PC を other-browser と判定する（開き直し案内の対象外のため呼び出し側で捨てられる）", () => {
    expect(detectGuideBrowser(PC_CHROME_UA)).toBe("other-browser");
  });
});
