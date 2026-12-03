import manifest from "@/app/manifest";
import { describe, expect, it } from "vitest";

describe("manifest", () => {
  it("ホーム画面起動と配色のメタデータを宣言する", () => {
    expect(manifest()).toMatchObject({
      name: expect.any(String),
      short_name: expect.any(String),
      description: expect.any(String),
      start_url: "/",
      // getInstalledRelatedApps() で自アプリを検証するために必要な識別子（#478）。
      id: "/",
      display: "standalone",
      theme_color: "#ffffff",
      background_color: "#f8fafc",
    });
  });

  it("getInstalledRelatedApps() の検出対象となる自アプリを related_applications に登録する", () => {
    // 検出対象は related_applications に限られるため、自アプリ（webapp）の
    // 登録が無いと常に空配列になり、完了状態の検証が機能しない（#478 レビュー）。
    expect(manifest().related_applications).toEqual([
      {
        platform: "webapp",
        // app/manifest.ts は /manifest.webmanifest として配信される。
        // 相対指定は manifest URL を基準に解決されるため、検証環境・ローカルでも
        // そのオリジンを指す（SITE_URL の固定値だと検証環境で一致しなくなる）。
        url: "/manifest.webmanifest",
      },
    ]);
  });

  it("通常アイコンを192pxと512px、maskableアイコンを512pxで宣言する", () => {
    expect(manifest().icons).toEqual([
      {
        src: "/icons/pwa-icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/pwa-icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/pwa-icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ]);
  });
});
