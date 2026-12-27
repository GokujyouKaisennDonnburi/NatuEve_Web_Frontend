"use client";

import { BackLink } from "@/components/atoms/BackLink";
import { SignOutButton } from "@/components/atoms/SignOutButton";
import { useCurrentUserContext } from "@/components/layouts/AuthProvider";
import { ProfileHeader } from "@/components/molecules/ProfileHeader";
import { UserEventTabs } from "@/components/organisms/UserEventTabs";
import { MESSAGES } from "@/constants/messages";
import { ROUTES } from "@/constants/routes";
import { useMyEvents } from "@/hooks/useMyEvents";
import {
  useNavigationGuard,
  useUnsavedChanges,
} from "@/hooks/useNavigationGuard";
import { signOut } from "@/services/auth";
import { updateMyProfile } from "@/services/user";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function MyPage() {
  const router = useRouter();
  // サインアウト処理中フラグ。ボタン単位で無効化して連打による多重実行を防ぐ。
  // 成功時は遷移で画面が消えるためフラグを戻さず、失敗時のみ解除する
  // （フラグを戻すと session クリアにより profile が null になり、
  // 遷移完了前に「サインインし直してください」が一瞬表示されるため）。
  const [isSigningOut, setIsSigningOut] = useState(false);
  // 名前・自己紹介の編集中に離れるとき、確認ダイアログを出す（#544）
  const navigationGuard = useNavigationGuard();
  const [editStatus, setEditStatus] = useState({
    isDirty: false,
    isSubmitting: false,
  });
  useUnsavedChanges(editStatus);
  const {
    user: profile,
    isUserLoading,
    setUser: setProfile,
  } = useCurrentUserContext();

  const {
    events: hostedEvents,
    counts: hostedCounts,
    isLoading: hostedLoading,
    error: hostedError,
  } = useMyEvents("hosted");
  const {
    events: appliedEvents,
    counts: appliedCounts,
    isLoading: appliedLoading,
    error: appliedError,
  } = useMyEvents("applied");
  const {
    events: participatedEvents,
    counts: attendedCounts,
    isLoading: participatedLoading,
    error: participatedError,
  } = useMyEvents("attended");

  const isEventsLoading =
    hostedLoading || appliedLoading || participatedLoading;

  // イベント取得エラーをログに出力
  const eventError = hostedError ?? appliedError ?? participatedError;
  if (eventError) console.error(eventError);

  // プロフィール取得に失敗した状態でトップページへ戻る際にもセッションを破棄する。
  // トップページ到達時にはサインアウト済みであることが要件のため破棄の完了を待って遷移する。
  // 破棄に失敗してもユーザーの意図は画面を離れることなので遷移は続行する
  const handleBackToTopWithSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await signOut();
    } catch (error) {
      console.error("Sign-out failed", error);
    }

    router.push(ROUTES.HOME);
  };

  if (isUserLoading || isEventsLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="w-8 h-8 rounded-full bg-slate-300 animate-pulse" />
      </div>
    );
  }

  // プロフィール未取得の場合（サインアウト状態、または /api/v1/me の取得失敗）
  if (!profile) {
    // サインアウト成功後は session クリアによりここに到達する。
    // router.replace の遷移完了まではスピナーを維持し、
    // 「サインインし直してください」が一瞬表示されるのを防ぐ
    if (isSigningOut) {
      return (
        <div className="flex items-center justify-center py-16">
          <div className="w-8 h-8 rounded-full bg-slate-300 animate-pulse" />
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16">
        <p className="text-slate-500">
          ユーザー情報が取得できませんでした。サインインし直してください。
        </p>
        <Link
          href={ROUTES.HOME}
          className="text-sm text-emerald-600 hover:underline"
          onClick={(e) => {
            // サインアウト完了後に遷移させるため Link の既定ナビゲーションを抑止する
            e.preventDefault();
            void handleBackToTopWithSignOut();
          }}
        >
          トップページに戻る
        </Link>
      </div>
    );
  }

  const handleUpdateName = async (newName: string) => {
    // Service を経由して名前を更新（更新後のプロフィール全体が返る）
    setProfile(await updateMyProfile({ display_name: newName }));
  };

  const handleUpdateDescription = async (newDescription: string) => {
    // Service を経由して自己紹介を更新（更新後のプロフィール全体が返る）
    setProfile(await updateMyProfile({ description: newDescription }));
  };

  const handleSignOut = async () => {
    // Service を経由してサインアウトする。signOut は画面遷移しないため遷移はここで行う
    // サインアウトの失敗（フラグ解除して再試行）と、その後の遷移の失敗（セッションは
    // 消滅済みのため解除できない）を混同しないよう try を分けている
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await signOut();
    } catch (error) {
      setIsSigningOut(false);
      console.error("Sign-out failed", error);
      toast.error("サインアウトに失敗しました。もう一度お試しください。");
      return;
    }

    // 遷移に失敗してもセッションは消滅済みのためフラグは解除せず、
    // スピナーを維持して「サインインし直してください」の表示を防ぐ。
    // 万一遷移が失敗したときに操作不能なデッドエンドを避けるため、
    // フルリロードによる遷移へフォールバックする
    try {
      navigationGuard.replaceWithoutConfirm(ROUTES.EVENT_LIST);
    } catch (error) {
      console.error("Navigation after sign-out failed", error);
      window.location.href = ROUTES.EVENT_LIST;
    }
  };

  return (
    <div className="mx-auto max-w-[1192px] space-y-6 pt-2 sm:space-y-8">
      <BackLink href="/">前の画面にもどる</BackLink>

      <div className="flex items-center justify-between gap-4">
        <h1 className="font-['Zen_Maru_Gothic'] text-2xl font-bold tracking-[0.56px] text-[#272E24] sm:text-[28px]">
          マイページ
        </h1>

        <SignOutButton
          onClick={() => navigationGuard.confirm(() => void handleSignOut())}
          disabled={isSigningOut}
        />
      </div>

      <ProfileHeader
        name={profile.displayName}
        avatarUrl={profile.avatarUrl}
        description={profile.description}
        isOwnProfile={true}
        createdAt={profile.createdAt}
        onUpdateName={handleUpdateName}
        onUpdateDescription={handleUpdateDescription}
        isSigningOut={isSigningOut}
        onEditStatusChange={setEditStatus}
      />

      <section>
        {/* 各フックは自分の種別の counts のみ補正するため、
            種別ごとに対応する呼び出しの counts をマージする */}
        <UserEventTabs
          hostedEvents={hostedEvents}
          participatedEvents={participatedEvents}
          appliedEvents={appliedEvents}
          isOwnProfile={true}
          errorMessage={
            eventError ? MESSAGES.EVENT_LIST_FETCH_ERROR : undefined
          }
          counts={
            hostedCounts && appliedCounts && attendedCounts
              ? {
                  hosted: hostedCounts.hosted,
                  applied: appliedCounts.applied,
                  participated: attendedCounts.attended,
                }
              : undefined
          }
        />
      </section>
    </div>
  );
}
