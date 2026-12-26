"use client";

import { fetchEventList } from "@/services/event";
import type { EventItem, EventListSort, EventListStatus } from "@/types/event";
import {
  type EventListView,
  getEventListOrder,
  toEventListView,
} from "@/utils/eventListView";
import { buildLocationFilters } from "@/utils/regionFilterState";
import { useEffect, useRef, useState } from "react";

type UseEventListParams = {
  currentPage: number;
  sortBy: EventListSort;
  searchQuery: string;
  selectedTagIds: string[];
  selectedStatuses: string[];
  // 適用済みの地域フィルター（都道府県・市区町村）
  prefectures: string[];
  cities: string[];
  // true のときはレポートが投稿されたイベントだけに絞り込む
  hasReport: boolean;
  itemsPerPage: number;
  // サーバーで取得済みの、最初の条件の内容。なければ null か未指定。
  initialData?: EventListView | null;
};

type UseEventListReturn = {
  events: EventItem[];
  totalCount: number;
  loading: boolean;
  error: string | null;
};

export function useEventList({
  currentPage,
  sortBy,
  searchQuery,
  selectedTagIds,
  selectedStatuses,
  prefectures,
  cities,
  hasReport,
  itemsPerPage,
  initialData = null,
}: UseEventListParams): UseEventListReturn {
  const [events, setEvents] = useState<EventItem[]>(initialData?.events ?? []);
  const [totalCount, setTotalCount] = useState(initialData?.totalCount ?? 0);
  const [loading, setLoading] = useState(initialData === null);
  const [error, setError] = useState<string | null>(null);

  const requestKey = JSON.stringify([
    currentPage,
    sortBy,
    searchQuery,
    selectedTagIds,
    selectedStatuses,
    prefectures,
    cities,
    hasReport,
    itemsPerPage,
  ]);
  // initialData を表示している間の、最初の条件。条件が一度でも変わったら null にする。
  // effect の実行回数ではなく条件で見分けるのは、StrictMode で effect が 2 回動くため。
  const initialRequestKeyRef = useRef(initialData ? requestKey : null);

  useEffect(() => {
    let cancelled = false;

    if (initialRequestKeyRef.current !== requestKey) {
      initialRequestKeyRef.current = null;
    }
    // サーバーの内容は少し古いことがあるため、表示したまま裏で取り直す（ADR-0009）。
    // 読み込み中にはせず、失敗しても表示中の内容を残す。
    const isBackground = initialRequestKeyRef.current !== null;

    const fetchEvents = async (attempt = 0): Promise<void> => {
      if (cancelled) return;
      if (!isBackground) {
        setLoading(true);
        setError(null);
      }

      try {
        const offset = (currentPage - 1) * itemsPerPage;

        // 検索クエリが空・空白のみの場合は keywords を未指定にして、
        // キーワードなしの通常の一覧取得とする
        let keywords: string[] | undefined;
        if (searchQuery) {
          keywords = searchQuery
            .split(/[\s\u3000]+/)
            .map((keyword) => keyword.trim())
            .filter((keyword) => keyword.length > 0)
            .slice(0, 10);
          if (keywords.length === 0) keywords = undefined;
        }

        const tagIds = selectedTagIds.length > 0 ? selectedTagIds : undefined;
        const locations = buildLocationFilters(prefectures, cities);

        const validSelectedStatuses: EventListStatus[] =
          selectedStatuses.filter(
            (s): s is EventListStatus =>
              s === "upcoming" || s === "ongoing" || s === "ended",
          );

        // 開催状況はユーザーの選択をそのまま絞り込みとして渡す。
        // ソートに応じた status の強制は行わない（終了済みイベントも表示対象とし、
        // 「開催日が近い順」ではフロント側で末尾に並べ替える）。
        const statuses: EventListStatus[] | undefined =
          validSelectedStatuses.length > 0 ? validSelectedStatuses : undefined;

        const data = await fetchEventList({
          sort: sortBy,
          order: getEventListOrder(sortBy),
          limit: itemsPerPage,
          offset,
          keywords,
          tagIds,
          status: statuses,
          locations: locations.length > 0 ? locations : undefined,
          hasReport: hasReport || undefined,
        });

        if (!cancelled) {
          const view = toEventListView(data, sortBy, Date.now());
          setEvents(view.events);
          setTotalCount(view.totalCount);
          setLoading(false);
        }
      } catch (err) {
        // 再試行を待つ間は読み込み中のままにする。解除すると「0件」が一瞬出るため。
        if (!cancelled && attempt < 5) {
          setTimeout(() => void fetchEvents(attempt + 1), 200 * (attempt + 1));
          return;
        }
        if (cancelled) return;
        if (isBackground) {
          console.error("イベント一覧の取り直しに失敗しました", err);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "イベント一覧の取得に失敗しました",
          );
          setLoading(false);
        }
      }
    };

    void fetchEvents();
    return () => {
      cancelled = true;
    };
  }, [
    requestKey,
    currentPage,
    sortBy,
    searchQuery,
    selectedTagIds,
    selectedStatuses,
    prefectures,
    cities,
    hasReport,
    itemsPerPage,
  ]);

  return { events, totalCount, loading, error };
}
