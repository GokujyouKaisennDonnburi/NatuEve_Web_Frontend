import Link from "next/link";

import { GuideCircleCheckIcon } from "@/components/atoms/guide/GuideCircleCheckIcon";
import { GuidePageHeader } from "@/components/molecules/guide/GuidePageHeader";
import { ROUTES } from "@/constants/routes";

// インストール完了（プロンプト承諾または appinstalled 捕捉）で出す画面（#478）。
// iOS Safari では完了イベントが取れないため、完了画面は Android のみの表示で、
// iOS では追加済み画面（スタンドアロン表示になったとき）で代替する。
export function SmartphoneGuideCompleteSection() {
  return (
    <div className="space-y-8">
      <GuidePageHeader
        badge="Android"
        title={
          <>
            なちゅいべを
            <br />
            ホーム画面に追加
          </>
        }
      />

      <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
        <div className="flex justify-center">
          <GuideCircleCheckIcon />
        </div>
        <div className="space-y-1">
          <p className="text-lg font-bold text-slate-900">
            ホーム画面に追加しました
          </p>
          <p className="text-sm text-slate-600">
            次からはアイコンをタップするだけで開けます。
          </p>
        </div>
        <Link
          href={ROUTES.EVENT_LIST}
          className="block w-full rounded-full bg-(--brand-green) py-3.5 text-center text-base font-bold text-slate-900 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          イベントを探す
        </Link>
        <p className="text-xs text-slate-500">
          ホーム画面にないときは、アプリ一覧を見てください。
        </p>
      </div>
    </div>
  );
}
