"use client";

import { useRouter } from "next/navigation";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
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
};

// 足した履歴の history.state に付ける目印。再読み込みすると変数は消えるが履歴は残るため、
// これで見分けて引き継ぐ（引き継がないと二重に足し、「破棄して移動」で離れられなくなる）
const GUARD_ENTRY_KEY = "__natueveNavigationGuard";

type GuardEntryMark = Pick<GuardEntry, "hasOriginBelow">;

const readGuardEntryMark = (): GuardEntryMark | undefined =>
  window.history.state?.[GUARD_ENTRY_KEY];

// Next.js は読み込みの完了時に history.state を書き直して目印を消すため、その前に控えておく
let markOnLoad =
  typeof window === "undefined" ? undefined : readGuardEntryMark();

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
    isSubmitting: boolean;
  } | null>(null);

  const registeredIdsRef = useRef(new Set<string>());
  const dirtyIdsRef = useRef(new Set<string>());
  const submittingIdsRef = useRef(new Set<string>());
  const guardEntryRef = useRef<GuardEntry | null>(null);
  // 「戻る」を受け止めたあと、足した履歴へ進み直している間 true
  const isReturningRef = useRef(false);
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

  const openDialog = useCallback((proceed: () => void) => {
    setPendingLeave({
      proceed,
      isSubmitting: submittingIdsRef.current.size > 0,
    });
  }, []);

  // 今の履歴が、再読み込みの前などに足したものなら引き継ぐ
  const adoptGuardEntry = useCallback(() => {
    const mark = readGuardEntryMark();
    if (guardEntryRef.current || !mark) return;

    guardEntryRef.current = {
      url: window.location.href,
      state: window.history.state,
      hasOriginBelow: mark.hasOriginBelow,
    };
  }, []);

  const addGuardEntry = useCallback((hasOriginBelow: boolean) => {
    // Next.js が履歴に持たせている状態もそのまま写す。
    // 写さないと、この履歴に戻ったときに Next.js が画面を復元できない
    const state = {
      ...window.history.state,
      [GUARD_ENTRY_KEY]: { hasOriginBelow } satisfies GuardEntryMark,
    };
    const url = window.location.href;
    window.history.pushState(state, "", url);
    guardEntryRef.current = { url, state, hasOriginBelow };
  }, []);

  const startLeaving = useCallback(() => {
    isLeavingRef.current = true;
    setPendingLeave(null);
    syncBeforeUnload();
  }, [syncBeforeUnload]);

  const leaveBack = useCallback(() => {
    const entry = guardEntryRef.current;
    if (!entry) {
      router.back();
      return;
    }

    startLeaving();
    if (!entry.hasOriginBelow) {
      window.history.back();
    } else if (window.history.length > 2) {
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

  const contextValue = useMemo<NavigationGuardContextValue>(() => {
    const confirmLeave = (proceed: () => void) => {
      if (isDirty()) {
        openDialog(proceed);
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
      pushWithoutConfirm,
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
          // 入力欄のある画面が無くなったら、次の画面に状態を持ち越さない
          if (registeredIdsRef.current.size === 0) {
            guardEntryRef.current = null;
            isReturningRef.current = false;
            isLeavingRef.current = false;
            setPendingLeave(null);
          }
          syncBeforeUnload();
        };
      },
      setStatus: (id, status) => {
        toggle(dirtyIdsRef.current, id, status.isDirty);
        toggle(submittingIdsRef.current, id, status.isSubmitting);

        if (isDirty() && !guardEntryRef.current) {
          addGuardEntry(true);
        }
        syncBeforeUnload();
      },
    };
  }, [
    addGuardEntry,
    adoptGuardEntry,
    isDirty,
    leaveBack,
    openDialog,
    pushWithoutConfirm,
    syncBeforeUnload,
  ]);

  // 入力欄の登録（useEffect）より先に、消された目印を付け直す
  useLayoutEffect(() => {
    if (markOnLoad && !readGuardEntryMark()) {
      window.history.replaceState(
        { ...window.history.state, [GUARD_ENTRY_KEY]: markOnLoad },
        "",
      );
    }
    markOnLoad = undefined;
  }, []);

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
        addGuardEntry(true);
      }
      syncBeforeUnload();
    };

    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, [addGuardEntry, adoptGuardEntry, isDirty, syncBeforeUnload]);

  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const entry = guardEntryRef.current;
      if (!entry || isLeavingRef.current) return;

      if (window.location.href !== entry.url) {
        // 「戻る」の長押しなどで、投稿画面より前の履歴へ一度に移ったとき
        if (!isDirty()) {
          guardEntryRef.current = null;
          return;
        }
        event.stopImmediatePropagation();
        // 何件戻ったか分からず進み直せないため、移った先の上に履歴を足し直す
        entry.hasOriginBelow = false;
        entry.state = {
          ...entry.state,
          [GUARD_ENTRY_KEY]: { hasOriginBelow: false } satisfies GuardEntryMark,
        };
        window.history.pushState(entry.state, "", entry.url);
        isReturningRef.current = false;
        openDialog(leaveBack);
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
        openDialog(leaveBack);
        return;
      }

      // 入力を消したあとの「戻る」。足した履歴の分だけでは画面が変わらないため、もう1つ戻る
      guardEntryRef.current = null;
      window.history.back();
    };

    // Next.js の popstate の処理より先に受けるため capture で登録する
    window.addEventListener("popstate", handlePopState, true);
    return () => window.removeEventListener("popstate", handlePopState, true);
  }, [isDirty, leaveBack, openDialog]);

  // 送信は離れても止まらないため、「保存されません」とは案内しない
  const isSubmitting = pendingLeave?.isSubmitting ?? false;

  return (
    <NavigationGuardContext.Provider value={contextValue}>
      {children}
      <ConfirmModal
        isOpen={pendingLeave !== null}
        title={
          isSubmitting
            ? "投稿の途中です。移動しますか？"
            : "入力内容を破棄して移動しますか？"
        }
        confirmLabel={isSubmitting ? "移動する" : "破棄して移動"}
        cancelLabel={isSubmitting ? "この画面で待つ" : "入力を続ける"}
        closeLabel="移動の確認を閉じる"
        onConfirm={() => pendingLeave?.proceed()}
        onClose={() => setPendingLeave(null)}
      >
        {isSubmitting
          ? "移動しても、投稿が完了することがあります。"
          : "入力した内容は保存されません。"}
      </ConfirmModal>
    </NavigationGuardContext.Provider>
  );
}
