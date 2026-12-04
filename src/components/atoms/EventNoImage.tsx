import natuEveLogo from "@/assets/images/NatuEve_logo.png";
import { EVENT_CARD_LABELS } from "@/constants/labels";
import Image from "next/image";

// 写真のないイベントのサムネイル。壊れた画像のマークや「NO IMAGE」はエラーに見えるため、
// ロゴと日本語で写真がないことを伝える。
// 背景をページと同じ葉っぱ柄にするとカードに穴が開いたように見えるため、単色にする。
// 上の pt は、写真の上に重ねるラベル行と重ならないようにするため。
export function EventNoImage() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#E2EBD3] pt-[22px]">
      <span className="flex size-[60px] items-center justify-center rounded-full border border-(--brand-green-line) bg-white">
        <Image
          src={natuEveLogo}
          alt=""
          width={42}
          height={42}
          className="size-[42px] object-contain"
        />
      </span>
      <span className="text-[13px] font-bold text-[#2D401A]">
        {EVENT_CARD_LABELS.NO_IMAGE}
      </span>
    </div>
  );
}
