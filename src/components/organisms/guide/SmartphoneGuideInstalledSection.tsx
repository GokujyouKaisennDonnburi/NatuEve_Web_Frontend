import Link from "next/link";

import { GuideBadge } from "@/components/atoms/guide/GuideBadge";
import { GuideCircleCheckIcon } from "@/components/atoms/guide/GuideCircleCheckIcon";
import { ROUTES } from "@/constants/routes";

// 追加済み端末（スタンドアロン表示）で案内の代わりに出す画面（#478）。
// 既に追加されているため案内は不要で、アプリとしての入り口を示す。
// カンプに合わせてページ全面を淡い緑で塗るため、(main) レイアウト main の
// px-4 pt-4 を打ち消して全幅に広げている。
export function SmartphoneGuideInstalledSection() {
  return (
    <div className="-mx-4 -mt-4 min-h-[calc(100dvh_-_var(--site-header-height)_+_1rem)] bg-(--brand-green-soft)">
      <div className="mx-auto w-full max-w-[640px] space-y-6 px-6 pb-20 pt-20">
        <GuideCircleCheckIcon />
        <GuideBadge>追加済み</GuideBadge>
        <div className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            追加済みです
          </h1>
          <p className="text-[15px] leading-relaxed text-slate-600">
            イベント探しも、申し込みの確認も、ここからできます。
          </p>
        </div>
        <div className="space-y-3">
          <Link
            href={ROUTES.EVENT_LIST}
            className="block w-full rounded-full bg-(--brand-green) py-3.5 text-center text-base font-bold text-slate-900 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            イベントを探す
          </Link>
          <Link
            href={ROUTES.MYPAGE}
            className="block w-full rounded-full border border-slate-200 bg-white py-3.5 text-center text-base font-bold text-slate-700 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            マイページを見る
          </Link>
        </div>
      </div>
    </div>
  );
}
