import { EventListContent } from "@/components/organisms/EventListContent";
import { connection } from "next/server";
import { loadInitialEventList } from "./initialEventList";

// loading.tsx は置かない。置くと本文が後から JavaScript で差し込まれる形になり、
// JavaScript を実行しない相手にイベントが見えなくなる（ADR-0009）。
export default async function EventListPage() {
  // layout の connection() とページの描画は並行して進むため、ここでも待つ。
  // 待たないと、API の URL が空の CI のビルドでも API を呼ぼうとする。
  await connection();
  const initialData = await loadInitialEventList();

  return <EventListContent initialData={initialData} />;
}
