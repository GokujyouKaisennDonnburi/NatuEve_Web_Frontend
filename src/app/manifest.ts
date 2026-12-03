import {
  APP_DESCRIPTION,
  APP_NAME,
  SITE_URL,
  THEME_COLOR,
} from "@/constants/config";
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_NAME,
    description: APP_DESCRIPTION,
    start_url: "/",
    // getInstalledRelatedApps() で自アプリのインストール状態を検証するための
    // 識別子（#478）。start_url と同じスコープを表す "/" を使う。
    id: "/",
    // getInstalledRelatedApps() の検出対象は related_applications に定義された
    // アプリに限られるため、自アプリ（webapp）を登録しないと常に空配列になる
    //（#478 レビュー）。url・id は manifest URL を基準に解決されるため、
    // 解析の確実性を優先して SITE_URL からの絶対 URL で指定する。
    // prefer_related_applications は意図的に付けない（true にすると
    // インストールプロンプトが出なくなるため）。
    related_applications: [
      {
        platform: "webapp",
        // app/manifest.ts は /manifest.webmanifest として配信される。
        url: `${SITE_URL}/manifest.webmanifest`,
        id: `${SITE_URL}/`,
      },
    ],
    display: "standalone",
    theme_color: THEME_COLOR,
    // background_color は globals.css の --background と同じ値。変更時は同期する。
    background_color: "#f8fafc",
    icons: [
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
    ],
  };
}
