import { GuideCircleCheckIcon } from "@/components/atoms/guide/GuideCircleCheckIcon";
import { GuidePillLink } from "@/components/atoms/guide/GuidePillLink";
import { GuideFullBleedContainer } from "@/components/molecules/guide/GuideFullBleedContainer";
import { GuidePageHeader } from "@/components/molecules/guide/GuidePageHeader";
import { ROUTES } from "@/constants/routes";

// インストール完了（プロンプト承諾または appinstalled 捕捉）で出す画面（#478）。
// 表示は Android 判定のときに限定される（PC Chrome でも appinstalled は
// 発火するため、判定は SmartphoneGuideContent 側で行う）。
// iOS Safari では完了イベントが取れないため、完了画面は Android のみの表示で、
// iOS では追加済み画面（スタンドアロン表示になったとき）で代替する。
export function SmartphoneGuideCompleteSection() {
  return (
    <GuideFullBleedContainer>
      <div className="mx-auto w-full max-w-[640px] px-6 pb-20 pt-6">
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
            <div className="space-y-1.5">
              <p className="text-lg font-bold text-slate-900">
                ホーム画面に追加しました
              </p>
              <p className="text-sm text-slate-600">
                次からはアイコンをタップするだけで開けます。
              </p>
            </div>
            <GuidePillLink href={ROUTES.EVENT_LIST}>
              イベントを探す
            </GuidePillLink>
            <p className="text-xs text-slate-500">
              ホーム画面にないときは、アプリ一覧を見てください。
            </p>
          </div>
        </div>
      </div>
    </GuideFullBleedContainer>
  );
}
