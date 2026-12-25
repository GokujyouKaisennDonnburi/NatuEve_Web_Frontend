import { ORGANIZER_DESCRIPTION } from "@/constants/config";
import { PAGE_TITLES } from "@/constants/pageTitles";
import { ROUTES } from "@/constants/routes";
import { canonicalMetadata } from "@/utils/metadata";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: PAGE_TITLES.ORGANIZER,
  description: ORGANIZER_DESCRIPTION,
  ...canonicalMetadata(ROUTES.ORGANIZER),
};

export default function OrganizerLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return children;
}
