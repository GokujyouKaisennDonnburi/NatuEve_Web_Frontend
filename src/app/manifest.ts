import { APP_DESCRIPTION, APP_NAME, THEME_COLOR } from "@/constants/config";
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
    //（#478 レビュー）。url はドキュメント上相対パスを許容し、manifest URL を
    // 基準に解決されるため、検証環境・ローカルでもそのオリジンの manifest を
    // 指す相対指定にする（SITE_URL の固定値だと検証環境で一致しなくなる）。
    // id はデスクトップ Chrome（140+）でのみ必須で Android では不要。
    // 完了画面は Android 限定のため省き、デスクトップでは検出されずに
    // 完了状態が解除されても表示に影響しない（PC では完了画面を出さない）。
    // prefer_related_applications は意図的に付けない（true にすると
    // インストールプロンプトが出なくなるため）。
    related_applications: [
      {
        platform: "webapp",
        // app/manifest.ts は /manifest.webmanifest として配信される。
        url: "/manifest.webmanifest",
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
