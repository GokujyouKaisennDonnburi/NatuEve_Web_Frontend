import {
  ORGANIZER_H2_CLASS,
  ORGANIZER_H3_CLASS,
} from "@/components/atoms/organizer/organizerStyles";
import { OrganizerSection } from "@/components/molecules/organizer/OrganizerSection";
import { OrganizerTemplateCopy } from "@/components/molecules/organizer/OrganizerTemplateCopy";
import { MAX_EVENT_PDF_COUNT } from "@/constants/config";
import { cn } from "@/lib/utils";

const REQUIRED_ITEMS = [
  "サインイン用のGoogleアカウント",
  "イベントの名前",
  "開催場所（都道府県・市区町村）",
  "開始と終了の日時",
  "参加費用（無料なら0円）",
  "内容の説明",
  "タグ（1つ以上。例：魚、親子参加）",
] as const;

// 5. 準備するもの
export function OrganizerPreparationSection() {
  return (
    <OrganizerSection className="bg-(--brand-green-soft)">
      <h2 className={ORGANIZER_H2_CLASS}>準備するもの</h2>
      <div className="mt-7 grid gap-8 min-[1000px]:mt-10 min-[1000px]:grid-cols-2 min-[1000px]:gap-14">
        <div>
          <h3 className={ORGANIZER_H3_CLASS}>必要なもの</h3>
          <ul className="mt-2">
            {REQUIRED_ITEMS.map((item) => (
              <li
                key={item}
                className="border-b border-[#DDE3D8] py-[11px] font-bold"
              >
                {item}
              </li>
            ))}
          </ul>
          <h3 className={cn(ORGANIZER_H3_CLASS, "mt-7")}>あるとよいもの</h3>
          <p className="mt-1.5">
            {`写真1枚（JPG / PNG）、定員、申し込み締切、持ち物、案内のPDF（${MAX_EVENT_PDF_COUNT}つまで）`}
          </p>
        </div>
        <OrganizerTemplateCopy />
      </div>
    </OrganizerSection>
  );
}
