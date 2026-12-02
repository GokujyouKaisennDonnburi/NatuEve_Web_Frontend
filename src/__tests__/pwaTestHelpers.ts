// getInstalledRelatedApps() は lib.dom に型が無く、jsdom にも実装が無いため、
// テストで差し替えるためのヘルパー。usePwaInstall / SmartphoneGuideContent の
// 両テストで同じスタブ操作が必要になるため共通化した。
type GetInstalledRelatedApps = () => Promise<unknown[]>;

// モジュール読み込み時（テストによる差し替え前）の実装。afterEach での復元に使う。
const originalGetInstalledRelatedApps = (
  navigator as Navigator & { getInstalledRelatedApps?: GetInstalledRelatedApps }
).getInstalledRelatedApps;

export function stubGetInstalledRelatedApps(
  impl: GetInstalledRelatedApps | undefined,
): void {
  Object.defineProperty(navigator, "getInstalledRelatedApps", {
    value: impl,
    configurable: true,
  });
}

export function restoreGetInstalledRelatedApps(): void {
  if (originalGetInstalledRelatedApps) {
    stubGetInstalledRelatedApps(originalGetInstalledRelatedApps);
  } else {
    Reflect.deleteProperty(navigator, "getInstalledRelatedApps");
  }
}
