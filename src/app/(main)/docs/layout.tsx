import { PAGE_TITLES } from "@/constants/pageTitles";
import { ROUTES } from "@/constants/routes";
import { canonicalMetadata } from "@/utils/metadata";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: PAGE_TITLES.DOCS,
  // 中身のない仮ページのため検索に載せない。中身ができたら外し、sitemap.ts に戻す（#525）。
  robots: { index: false },
  ...canonicalMetadata(ROUTES.DOCS),
};

export default function DocsLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return children;
}
