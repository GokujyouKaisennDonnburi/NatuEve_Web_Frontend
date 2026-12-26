"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useId, useMemo } from "react";

// 入力中に画面を離れるときの確認（#543）。状態は NavigationGuardProvider が持つ。
export type NavigationGuard = {
  // 確認のために履歴を1つ足しているか。true の間、リンクの遷移は push に任せる
  isActive: () => boolean;
  // 入力中なら確認してから遷移する
  push: (href: string) => void;
  // 入力中なら確認してから前の画面へ戻る
  back: () => void;
  // 確認せずに遷移する（投稿の完了後など、入力を残す必要がないとき）
  pushWithoutConfirm: (href: string) => void;
};

export type NavigationGuardContextValue = NavigationGuard & {
  register: (id: string) => () => void;
  setDirty: (id: string, isDirty: boolean) => void;
};

export const NavigationGuardContext =
  createContext<NavigationGuardContextValue | null>(null);

// 画面を離れる操作（ボタンからの遷移・キャンセルなど）に使う。
// Provider の外では入力中の画面を検知できないため、確認せずそのまま遷移する。
export function useNavigationGuard(): NavigationGuard {
  const guard = useContext(NavigationGuardContext);
  const router = useRouter();

  return useMemo(
    () =>
      guard ?? {
        isActive: () => false,
        push: (href) => router.push(href),
        back: () => router.back(),
        pushWithoutConfirm: (href) => router.push(href),
      },
    [guard, router],
  );
}

// 入力欄を持つ画面で呼ぶ。isDirty が true の間、画面を離れる前に確認ダイアログを出す。
export function useUnsavedChanges(isDirty: boolean) {
  const id = useId();
  const guard = useContext(NavigationGuardContext);

  useEffect(() => guard?.register(id), [guard, id]);

  useEffect(() => {
    guard?.setDirty(id, isDirty);
  }, [guard, id, isDirty]);
}
