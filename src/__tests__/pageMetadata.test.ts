import { describe, expect, it } from "vitest";
import { metadata as aboutMetadata } from "@/app/(main)/about/layout";
import { metadata as contactMetadata } from "@/app/(main)/contact/page";
import { metadata as eventListMetadata } from "@/app/(main)/event-list/layout";
import { APP_DESCRIPTION } from "@/constants/config";

describe("ページごとの metadata（#525）", () => {
  it("/about の description はサイト共通・イベント一覧のどちらとも違う", () => {
    expect(aboutMetadata.description).toBeTruthy();
    expect(aboutMetadata.description).not.toBe(APP_DESCRIPTION);
    expect(aboutMetadata.description).not.toBe(eventListMetadata.description);
  });

  it("/contact に専用のタイトルと canonical・og:url を設定する", () => {
    expect(contactMetadata.title).toBe("お問い合わせ");
    expect(contactMetadata.alternates?.canonical).toBe("/contact");
    expect(contactMetadata.openGraph?.url).toBe("/contact");
  });
});
