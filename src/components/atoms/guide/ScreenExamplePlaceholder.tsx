import Image, { type StaticImageData } from "next/image";

// iPhone 手順の横に出す「画面例」。破線の枠に 5:7 のスクリーンショットを収める（#475）。
type ScreenExamplePlaceholderProps = {
  src: StaticImageData;
  alt: string;
};

export function ScreenExamplePlaceholder({
  src,
  alt,
}: Readonly<ScreenExamplePlaceholderProps>) {
  return (
    <span className="relative block h-28 w-20 shrink-0 overflow-hidden rounded-lg border border-dashed border-slate-300 bg-slate-50">
      <Image src={src} alt={alt} fill sizes="80px" className="object-cover" />
    </span>
  );
}
