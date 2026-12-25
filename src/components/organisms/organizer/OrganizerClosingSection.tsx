import { OrganizerContactLink } from "@/components/atoms/organizer/OrganizerContactLink";
import { OrganizerCtaLink } from "@/components/atoms/organizer/OrganizerCtaLink";
import { ORGANIZER_H2_CLASS } from "@/components/atoms/organizer/organizerStyles";

// 8. 最後の案内
export function OrganizerClosingSection() {
  return (
    <section className="bg-[#EEF5DF] px-5 pt-[60px] pb-16">
      <div className="flex flex-col items-center gap-5 text-center min-[1000px]:flex-row min-[1000px]:justify-center min-[1000px]:gap-14 min-[1000px]:text-left">
        <div>
          <h2 className={ORGANIZER_H2_CLASS}>
            準備ができたら、
            <br className="min-[1000px]:hidden" />
            投稿してみましょう。
          </h2>
          <p className="mt-1.5">
            分からないことは、
            <OrganizerContactLink />
            からどうぞ。
          </p>
        </div>
        <OrganizerCtaLink />
      </div>
    </section>
  );
}
