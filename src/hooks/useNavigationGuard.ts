"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
} from "react";

// 入力中に画面を離れるときの確認（#543）。状態は NavigationGuardProvider が持つ。
export type NavigationGuard = {
  // 確認のために履歴を1つ足しているか。true の間、リンクの遷移は push に任せる
  isActive: () => boolean;
  // 入力中なら確認してから遷移する
  push: (href: string) => void;
  // 入力中なら確認してから前の画面へ戻る
  back: () => void;
  // 入力中なら確認してから action を行う（サインアウトなど、遷移の前に処理があるとき）
  confirm: (action: () => void) => void;
  // 確認せずに遷移する（サインインが切れたときなど、とどまれないとき）
  pushWithoutConfirm: (href: string) => void;
  // 確認せずに、今の画面を履歴に残さず遷移する
  replaceWithoutConfirm: (href: string) => void;
};

export type UnsavedChangesStatus = {
  isDirty: boolean;
  isSubmitting: boolean;
};

export type NavigationGuardContextValue = NavigationGuard & {
  register: (id: string) => () => void;
  setStatus: (id: string, status: UnsavedChangesStatus) => void;
  leaveAfterSave: (id: string, href: string) => void;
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
        confirm: (action) => action(),
        pushWithoutConfirm: (href) => router.push(href),
        replaceWithoutConfirm: (href) => router.replace(href),
      },
    [guard, router],
  );
}

// 入力欄を持つ画面で呼ぶ。isDirty が true の間、画面を離れる前に確認ダイアログを出す。
// 返す関数は保存の完了後の遷移に使う。確認は出さず、送信中に離れていたら何もしない。
export function useUnsavedChanges({
  isDirty,
  isSubmitting,
}: UnsavedChangesStatus): (href: string) => void {
  const id = useId();
  const guard = useContext(NavigationGuardContext);
  const router = useRouter();

  useEffect(() => guard?.register(id), [guard, id]);

  useEffect(() => {
    guard?.setStatus(id, { isDirty, isSubmitting });
  }, [guard, id, isDirty, isSubmitting]);

  return useCallback(
    (href) => {
      if (guard) {
        guard.leaveAfterSave(id, href);
      } else {
        router.push(href);
      }
    },
    [guard, id, router],
  );
}
