// ヘッダー画像は飾りのため、読み上げの対象にならない CSS の背景で表示する。
export function AboutTeamHeroSection() {
  return (
    <div className="h-[150px] bg-(--brand-green-mist) bg-[url('/images/about-team/header.webp')] bg-cover bg-position-[74%_100%] bg-no-repeat min-[1000px]:h-[220px] min-[1000px]:bg-position-[50%_100%]">
      <div className="mx-auto max-w-[1240px] px-5 pt-6 min-[1000px]:px-10 min-[1000px]:pt-[34px]">
        <h1 className="text-[30px] leading-[1.4] font-bold tracking-[-0.01em] min-[1000px]:text-[44px]">
          運営団体について
        </h1>
      </div>
    </div>
  );
}
