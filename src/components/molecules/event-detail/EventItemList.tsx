import { RequiredBadge } from "@/components/atoms/RequiredBadge";
import { cn } from "@/lib/utils";
import type { EventDetailType } from "./types";

type EventItemListProps = {
  items: NonNullable<EventDetailType["items"]>;
};

// 必須 → 任意の順に並べるグループ。点の色はバッジと同じブランドカラーにそろえる。
const ITEM_GROUPS = [
  { isRequired: true, dotClassName: "bg-(--brand-orange)" },
  { isRequired: false, dotClassName: "bg-(--brand-green)" },
] as const;

type EventItemRowProps = {
  dotClassName: string;
  children: string;
};

// 持ち物1件。先頭の点は1行目の文字の高さの中央にそろえる。
function EventItemRow({ dotClassName, children }: Readonly<EventItemRowProps>) {
  return (
    <li className="flex items-start gap-2.5 py-2.5 text-sm text-slate-800 last:pb-0">
      <span
        aria-hidden="true"
        className={cn(
          "mt-[0.55em] size-1.5 shrink-0 rounded-full",
          dotClassName,
        )}
      />
      {children}
    </li>
  );
}

// イベント詳細の表の持ち物。
// 必須と任意に分けてバッジを1つずつ見出しに出し、その下に持ち物を並べる。
// 1件ごとにバッジを付けると同じバッジが並んで読みにくいため、グループにまとめる。
// 同じグループに複数あるときは薄い線で区切る。持ち物が無いグループは出さない。
export function EventItemList({ items }: Readonly<EventItemListProps>) {
  // 同じ名前の持ち物が並んでも key が重複しないよう、元の並び順の位置を key に含める
  const keyedItems = items.map((item, position) => ({
    ...item,
    key: `${item.item}-${position}`,
  }));

  return (
    <div className="space-y-5">
      {ITEM_GROUPS.map(({ isRequired, dotClassName }) => {
        const groupItems = keyedItems.filter(
          (item) => item.isRequired === isRequired,
        );
        if (groupItems.length === 0) {
          return null;
        }
        return (
          <div key={isRequired ? "required" : "optional"}>
            <RequiredBadge isRequired={isRequired} />
            <ul className="mt-1.5 divide-y divide-slate-100">
              {groupItems.map((item) => (
                <EventItemRow key={item.key} dotClassName={dotClassName}>
                  {item.item}
                </EventItemRow>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
