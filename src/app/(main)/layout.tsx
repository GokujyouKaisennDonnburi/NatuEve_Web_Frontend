import { AuthProvider } from "@/components/layouts/AuthProvider";
import { SiteFooter } from "@/components/layouts/SiteFooter";
import { SiteHeader } from "@/components/layouts/SiteHeader";
import { PwaNotificationGuideModal } from "@/components/organisms/PwaNotificationGuideModal";
import type { ReactNode } from "react";

// /signin と /auth/callback を除く全ページに
// ヘッダー / フッターを共通適用するための Route Group レイアウト。
// 背景と最小限の padding のみ持ち、max-width は各ページ内で既存のまま維持する。
// 配下に data-fixed-bg を持つページ（申し込みの帯があるイベント詳細）だけ、
// 帯の背景と模様をつなげるため背景を画面に固定する（globals.css の .event-apply-band）。
//
// ヘッダーと配下の画面が同じ認証状態・ユーザー情報を参照できるよう、
// AuthProvider で全体を包む（取得と購読は配下全体で1回）。
export default function MainLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <AuthProvider>
      <div className="flex min-h-screen flex-col bg-[url('/images/bg_common_01.png')] bg-repeat bg-size-[900px_auto] bg-slate-50/60 text-slate-900 has-[[data-fixed-bg]]:bg-fixed antialiased">
        <SiteHeader />
        <main className="flex-1 px-(--main-inline-padding) pt-4 pb-(--main-bottom-padding)">
          {children}
        </main>
        <SiteFooter />
        <PwaNotificationGuideModal />
      </div>
    </AuthProvider>
  );
}
