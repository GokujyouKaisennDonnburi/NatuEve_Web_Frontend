import { ContactCtaLink } from "@/components/atoms/ContactCtaLink";
import { AboutTeamSection } from "@/components/molecules/about-team/AboutTeamSection";

export function AboutTeamContactSection() {
  return (
    <AboutTeamSection title="お問い合わせ">
      <div>
        <p className="text-pretty">
          ご意見やご質問は、
          <span className="whitespace-nowrap">お問い合わせページから</span>
          お寄せください。
        </p>
        <ContactCtaLink className="mt-5" />
      </div>
    </AboutTeamSection>
  );
}
