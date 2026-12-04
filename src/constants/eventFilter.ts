// イベント一覧の絞り込みで使う、開催状態フィルターの選択肢。
// StatusFilter の表示と、絞り込みボタンの選択内容表示で共有する
export const EVENT_STATUS_FILTER_OPTIONS = [
  { id: "upcoming", label: "開催前" },
  { id: "ongoing", label: "開催中" },
  { id: "ended", label: "開催終了" },
] as const;
