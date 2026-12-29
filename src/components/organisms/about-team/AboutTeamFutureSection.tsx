import { MessageCircleMore, Sprout, UserPlus } from "lucide-react";

import { AboutTeamPlanItem } from "@/components/molecules/about-team/AboutTeamPlanItem";
import { AboutTeamSection } from "@/components/molecules/about-team/AboutTeamSection";

export function AboutTeamFutureSection() {
  return (
    <AboutTeamSection title="これからの運営">
      <ul className="grid gap-8 min-[1000px]:gap-11">
        {/* TODO: 2027年春の卒業後に、「2027年春の卒業後も」の文を更新する（#549） */}
        <AboutTeamPlanItem icon={Sprout} title="卒業後も続ける開発と運営">
          2027年春の卒業後も、代表を含む数人のメンバーで開発と運営を続けます。サーバーなどの維持費も小さく抑えており、少人数でも無理なく運営できます。
        </AboutTeamPlanItem>
        <AboutTeamPlanItem icon={UserPlus} title="自然への入り口づくり">
          自然や生き物に関わる人が増えれば、イベントや保全の活動も
          <span className="whitespace-nowrap">盛り上がり、</span>
          生態系を守ることにつながると考えています。
          <br />
          <span className="whitespace-nowrap">その第一歩として、</span>
          参加したい人が開催前に気づけて、開く人の活動も届きやすくなる
          <span className="whitespace-nowrap">「なちゅいべ」を</span>
          育てていきます。
        </AboutTeamPlanItem>
        <AboutTeamPlanItem
          icon={MessageCircleMore}
          title="使う人の声を生かした改善"
        >
          主催者が投稿しやすく、参加したい人が探しやすいサイトになるよう、ご意見を
          <span className="whitespace-nowrap">取り入れながら</span>
          良くしていきます。
        </AboutTeamPlanItem>
      </ul>
    </AboutTeamSection>
  );
}
