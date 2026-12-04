"use client";

import { Loading } from "@/components/atoms/Loading";
import { useLinkStatus } from "next/link";

// イベント詳細へのクライアント遷移中に、カード上へ読み込み表示を重ねる。
// useLinkStatus は親の Link の状態を返すため、カード全体を覆う Link の子として置く。
export function EventCardPendingIndicator() {
  const { pending } = useLinkStatus();

  return (
    <>
      <span className="sr-only" role="status" aria-live="polite">
        {pending ? "イベントを読み込み中..." : null}
      </span>
      {pending ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/75"
        >
          <Loading label="イベントを読み込み中..." />
        </div>
      ) : null}
    </>
  );
}
