type OrganizerArrowTextProps = {
  children: string;
};

// 末尾に矢印を付けたリンクの文言。矢印は装飾のため読み上げない。
// flex のリンクの中でも文言と矢印の間の空白が消えないよう、全体を span で包む。
export function OrganizerArrowText({
  children,
}: Readonly<OrganizerArrowTextProps>) {
  return (
    <span>
      {children} <span aria-hidden="true">→</span>
    </span>
  );
}
