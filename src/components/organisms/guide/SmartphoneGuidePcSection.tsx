"use client";

import dynamic from "next/dynamic";

import { SMARTPHONE_GUIDE_URL_DISPLAY } from "@/constants/pwa";
import { GuidePageHeader } from "@/components/molecules/guide/GuidePageHeader";

// QR 生成は PC ビューでしか使わないため、他のビューの利用者のために遅延ロードする。
const SmartphoneGuideQrCode = dynamic(
  () =>
    import("@/components/molecules/guide/SmartphoneGuideQrCode").then(
      (m) => m.SmartphoneGuideQrCode,
    ),
  // 判定確定後の描画なので SSR で描かれることはなく、オプションの意味がない。
  { ssr: false },
);

const TARGET_BADGES = ["iPhone・iPad", "Android", "無料"] as const;

// PC 向けの案内セクション（#475）。
// このページの QR コードを見せ、スマホで開いた先で追加操作をしてもらう。
export function SmartphoneGuidePcSection() {
  return (
    <div className="grid gap-10 md:grid-cols-2 md:items-center">
      <GuidePageHeader
        badge="スマホ向け"
        title={
          <>
            スマホで
            <br />
            開いてください
          </>
        }
        lead="スマホのカメラでQRコードを読み取ってください。開いたページから、ホーム画面に追加できます。"
      />

      <div className="mx-auto w-full max-w-xs rounded-[20px] border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-center rounded-xl border border-dashed border-(--brand-green-line) bg-(--brand-green-soft) p-5">
          <SmartphoneGuideQrCode />
        </div>
        <p className="mt-4 text-center font-bold text-slate-900">
          スマホのカメラで読み取る
        </p>
        <p className="mt-2 text-center text-xs break-all text-slate-500">
          {SMARTPHONE_GUIDE_URL_DISPLAY}
        </p>
      </div>

      <div className="md:col-span-2">
        <ul className="flex flex-wrap gap-2">
          {TARGET_BADGES.map((badge) => (
            <li
              key={badge}
              className="rounded-full border border-slate-300 bg-white px-4 py-1 text-sm text-slate-600"
            >
              {badge}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
