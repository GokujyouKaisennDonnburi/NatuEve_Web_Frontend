"use client";

import { useRouter } from "next/navigation";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { ConfirmModal } from "@/components/molecules/ConfirmModal";
import { ROUTES } from "@/constants/routes";
import {
  NavigationGuardContext,
  type NavigationGuardContextValue,
} from "@/hooks/useNavigationGuard";

// 「戻る」を受け止めるために足した履歴
type GuardEntry = {
  url: string;
  // history.state に入れる値。Next.js の状態と、足した履歴だと分かる目印を持つ
  state: Record<string, unknown>;
  // 足した履歴の1つ下に、元の投稿画面の履歴があるか
  hasOriginBelow: boolean;
  // 投稿画面より前に、戻り先の画面があるか。
  // history.length は「進む」側も数えるため、離れるときではなく足したときに調べておく
  hasPreviousPage: boolean;
};

// 足した履歴の history.state に付ける目印。再読み込みすると変数は消えるが履歴は残るため、
// これで見分けて引き継ぐ（引き継がないと二重に足し、「破棄して移動」で離れられなくなる）
const GUARD_ENTRY_KEY = "__natueveNavigationGuard";

type GuardEntryMark = Pick<GuardEntry, "hasOriginBelow" | "hasPreviousPage">;

const readGuardEntryMark = (): GuardEntryMark | undefined =>
  window.history.state?.[GUARD_ENTRY_KEY];

const handleBeforeUnload = (event: BeforeUnloadEvent) => {
  event.preventDefault();
};

const toggle = (ids: Set<string>, id: string, isIncluded: boolean) => {
  if (isIncluded) {
    ids.add(id);
  } else {
    ids.delete(id);
  }
};

const isCurrentPage = (href: string) => {
  const { origin, pathname, search } = new URL(href, window.location.href);
  return (
    origin === window.location.origin &&
    pathname === window.location.pathname &&
    search === window.location.search
  );
};

// 入力中に画面を離れるとき、確認ダイアログを出す（#543）。
//
// ブラウザの「戻る」は止められないため、入力が始まった時点で同じ URL の履歴を1つ足す。
// 「戻る」を押すと足した履歴だけが消費されるので、popstate で受けて元の位置へ進み直し、
// ダイアログを出す。離れるときは、足した分も含めて2つ戻る（リンクなら置き換える）ことで、
// 余分な履歴を残さない。
// 入力を消しても履歴はすぐには取り除かず、次に画面を離れるときにまとめて片付ける。
export function NavigationGuardProvider({
  children,
}: Readonly<{ children: ReactNode }>) {
  const router = useRouter();
  // ダイアログの「破棄して移動」で実行する処理。null の間はダイアログを閉じている
  const [pendingLeave, setPendingLeave] = useState<{
    proceed: () => void;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const registeredIdsRef = useRef(new Set<string>());
  const dirtyIdsRef = useRef(new Set<string>());
  const submittingIdsRef = useRef(new Set<string>());
  const guardEntryRef = useRef<GuardEntry | null>(null);
  // 「戻る」を受け止めたあと、足した履歴へ進み直している間 true
  const isReturningRef = useRef(false);
  // 足した履歴を1つ戻って取り除いたあとに行う処理
  const afterRemoveEntryRef = useRef<(() => void) | null>(null);
  // 離れることが決まってから、画面が切り替わるまでの間 true
  const isLeavingRef = useRef(false);

  const isDirty = useCallback(
    () => dirtyIdsRef.current.size > 0 && !isLeavingRef.current,
    [],
  );

  // タブを閉じる・再読み込みは独自のダイアログを出せないため、ブラウザ標準の警告に任せる
  const syncBeforeUnload = useCallback(() => {
    if (isDirty()) {
      window.addEventListener("beforeunload", handleBeforeUnload);
    } else {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    }
  }, [isDirty]);

  // 今の履歴が、再読み込みの前などに足したものなら引き継ぐ
  const adoptGuardEntry = useCallback(() => {
    const mark = readGuardEntryMark();
    if (guardEntryRef.current || !mark) return;

    guardEntryRef.current = {
      url: window.location.href,
      state: window.history.state,
      ...mark,
    };
  }, []);

  const addGuardEntry = useCallback(() => {
    const url = window.location.href;
    // Next.js が履歴に持たせている状態もそのまま写す。
    // 写さないと、この履歴に戻ったときに Next.js が画面を復元できない
    const nextState = window.history.state;
    window.history.pushState(nextState, "", url);
    // 履歴を足すと「進む」側は消えるので、2件なら投稿画面が最初の履歴だったと分かる
    const mark: GuardEntryMark = {
      hasOriginBelow: true,
      hasPreviousPage: window.history.length > 2,
    };
    const state = { ...nextState, [GUARD_ENTRY_KEY]: mark };
    window.history.replaceState(state, "", url);
    guardEntryRef.current = { url, state, ...mark };
  }, []);

  const startLeaving = useCallback(() => {
    isLeavingRef.current = true;
    setPendingLeave(null);
    syncBeforeUnload();
  }, [syncBeforeUnload]);

  const leaveBack = useCallback(() => {
    // 離れることが決まったあと、画面が切り替わる前にもう一度押されても重ねて戻らない
    if (isLeavingRef.current) return;

    const entry = guardEntryRef.current;
    if (!entry) {
      router.back();
      return;
    }

    startLeaving();
    if (!entry.hasOriginBelow) {
      window.history.back();
    } else if (entry.hasPreviousPage) {
      window.history.go(-2);
    } else {
      // 投稿画面を直接開いたときは戻り先が無いため、イベント一覧へ移る
      router.replace(ROUTES.EVENT_LIST);
    }
  }, [router, startLeaving]);

  const pushWithoutConfirm = useCallback(
    (href: string) => {
      if (!guardEntryRef.current) {
        router.push(href);
        return;
      }
      // 足した履歴を遷移先で置き換え、戻ったときに投稿画面が2回出ないようにする
      startLeaving();
      router.replace(href);
    },
    [router, startLeaving],
  );

  const replaceWithoutConfirm = useCallback(
    (href: string) => {
      if (isLeavingRef.current) return;
      if (!guardEntryRef.current?.hasOriginBelow) {
        router.replace(href);
        return;
      }
      // 足した履歴だけでなく元の投稿画面も残さないよう、1つ戻ってから置き換える
      startLeaving();
      afterRemoveEntryRef.current = () => router.replace(href);
      window.history.back();
    },
    [router, startLeaving],
  );

  const contextValue = useMemo<NavigationGuardContextValue>(() => {
    const confirmLeave = (proceed: () => void) => {
      if (isDirty()) {
        setPendingLeave({ proceed });
      } else {
        proceed();
      }
    };

    return {
      isActive: () => guardEntryRef.current !== null,
      push: (href) => {
        // 今と同じ画面への遷移では入力が消えないため、確認も遷移もしない
        if (guardEntryRef.current && isCurrentPage(href)) return;
        confirmLeave(() => pushWithoutConfirm(href));
      },
      back: () => confirmLeave(leaveBack),
      confirm: confirmLeave,
      pushWithoutConfirm,
      replaceWithoutConfirm,
      leaveAfterSave: (id, href) => {
        // 送信中に離れていたら、移動先の画面から勝手に移さない
        if (!registeredIdsRef.current.has(id) || isLeavingRef.current) return;
        pushWithoutConfirm(href);
      },
      register: (id) => {
        registeredIdsRef.current.add(id);
        adoptGuardEntry();

        return () => {
          registeredIdsRef.current.delete(id);
          dirtyIdsRef.current.delete(id);
          submittingIdsRef.current.delete(id);
          setIsSubmitting(submittingIdsRef.current.size > 0);
          // 入力欄のある画面が無くなったら、次の画面に状態を持ち越さない
          if (registeredIdsRef.current.size === 0) {
            guardEntryRef.current = null;
            isReturningRef.current = false;
            isLeavingRef.current = false;
            afterRemoveEntryRef.current = null;
            setPendingLeave(null);
          }
          syncBeforeUnload();
        };
      },
      setStatus: (id, status) => {
        toggle(dirtyIdsRef.current, id, status.isDirty);
        toggle(submittingIdsRef.current, id, status.isSubmitting);
        setIsSubmitting(submittingIdsRef.current.size > 0);

        // 確認を出している間に保存が終わったら、失う入力が無いため確認も閉じる
        if (dirtyIdsRef.current.size === 0) {
          setPendingLeave(null);
        }
        if (isDirty() && !guardEntryRef.current) {
          addGuardEntry();
        }
        syncBeforeUnload();
      },
    };
  }, [
    addGuardEntry,
    adoptGuardEntry,
    isDirty,
    leaveBack,
    pushWithoutConfirm,
    replaceWithoutConfirm,
    syncBeforeUnload,
  ]);

  useEffect(() => {
    // 外部サイトなどへ離れたあと、ブラウザが画面を入力ごと復元したとき（bfcache）。
    // 離れる前の状態が残っているため、今いる履歴に合わせて取り直す
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted || registeredIdsRef.current.size === 0) return;

      guardEntryRef.current = null;
      isReturningRef.current = false;
      isLeavingRef.current = false;
      adoptGuardEntry();
      if (isDirty() && !guardEntryRef.current) {
        addGuardEntry();
      }
      syncBeforeUnload();
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [addGuardEntry, adoptGuardEntry, isDirty, syncBeforeUnload]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const entry = guardEntryRef.current;
      if (afterRemoveEntryRef.current) {
        event.stopImmediatePropagation();
        afterRemoveEntryRef.current();
        afterRemoveEntryRef.current = null;
        return;
      }
      if (isLeavingRef.current) return;
      if (!entry) {
        // 投稿画面を開いたまま「進む」で、前に足した履歴へ移ったときは引き継ぐ
        if (registeredIdsRef.current.size > 0) adoptGuardEntry();
        return;
      }

      if (window.location.href !== entry.url) {
        // 「戻る」の長押しなどで、投稿画面より前の履歴へ一度に移ったとき
        if (!isDirty()) {
          guardEntryRef.current = null;
          return;
        }
        event.stopImmediatePropagation();
        // 何件戻ったか分からず進み直せないため、移った先の上に履歴を足し直す
        const mark: GuardEntryMark = {
          hasOriginBelow: false,
          hasPreviousPage: true,
        };
        Object.assign(entry, mark, {
          state: { ...entry.state, [GUARD_ENTRY_KEY]: mark },
        });
        window.history.pushState(entry.state, "", entry.url);
        isReturningRef.current = false;
        setPendingLeave({ proceed: leaveBack });
        return;
      }

      // 同じ画面の中の移動なので、Next.js には画面を作り直させない
      event.stopImmediatePropagation();

      if (isReturningRef.current) {
        isReturningRef.current = false;
        return;
      }

      if (isDirty()) {
        isReturningRef.current = true;
        window.history.go(1);
        setPendingLeave({ proceed: leaveBack });
        return;
      }

      // 入力を消したあとの「戻る」。足した履歴の分だけでは画面が変わらないため、もう1つ戻る
      guardEntryRef.current = null;
      window.history.back();
    };

    // Next.js の popstate の処理より先に受ける必要がある。
    // 子の effect は親（App Router）の effect より先に実行されるため、ここで登録すれば先に呼ばれる。
    // Chrome は window の popstate を登録順に呼ぶため、capture だけでは順番を保証できない。
    // capture を先に呼ぶブラウザでも順番が変わらないよう、capture も付けておく
    window.addEventListener("popstate", handlePopState, true);
    return () => window.removeEventListener("popstate", handlePopState, true);
  }, [adoptGuardEntry, isDirty, leaveBack]);

  return (
    <NavigationGuardContext.Provider value={contextValue}>
      {children}
      {/* 送信は離れても止まらないため、送信中は「保存されません」と案内しない。
          送信中でも移動は選べるようにするため、ConfirmModal の isSubmitting（操作を止める）は使わない */}
      <ConfirmModal
        isOpen={pendingLeave !== null}
        title={
          isSubmitting
            ? "送信の途中です。移動しますか？"
            : "入力内容を破棄して移動しますか？"
        }
        confirmLabel={isSubmitting ? "移動する" : "破棄して移動"}
        cancelLabel={isSubmitting ? "この画面で待つ" : "入力を続ける"}
        closeLabel="移動の確認を閉じる"
        onConfirm={() => {
          setPendingLeave(null);
          pendingLeave?.proceed();
        }}
        onClose={() => setPendingLeave(null)}
      >
        {isSubmitting
          ? "移動しても、送信が完了することがあります。"
          : "入力した内容は保存されません。"}
      </ConfirmModal>
    </NavigationGuardContext.Provider>
  );
}
