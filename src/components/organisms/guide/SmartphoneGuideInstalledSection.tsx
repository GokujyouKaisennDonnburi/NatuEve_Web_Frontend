import { GuideBadge } from "@/components/atoms/guide/GuideBadge";
import { GuideCircleCheckIcon } from "@/components/atoms/guide/GuideCircleCheckIcon";
import { GuidePillLink } from "@/components/atoms/guide/GuidePillLink";
import { GuideFullBleedContainer } from "@/components/molecules/guide/GuideFullBleedContainer";
import { ROUTES } from "@/constants/routes";

// 追加済み端末（スタンドアロン表示）で案内の代わりに出す画面（#478）。
// 既に追加されているため案内は不要で、アプリとしての入り口を示す。
export function SmartphoneGuideInstalledSection() {
  return (
    <GuideFullBleedContainer>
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
          <GuidePillLink href={ROUTES.EVENT_LIST}>イベントを探す</GuidePillLink>
          <GuidePillLink href={ROUTES.MYPAGE} variant="outline">
            マイページを見る
          </GuidePillLink>
        </div>
      </div>
    </GuideFullBleedContainer>
  );
}
