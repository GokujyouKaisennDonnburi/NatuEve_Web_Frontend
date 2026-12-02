"use client";

import { Maximize2, Smartphone } from "lucide-react";
import Link from "next/link";

import { ROUTES } from "@/constants/routes";
import {
  GuideFaqAccordion,
  type GuideFaqItem,
} from "@/components/molecules/guide/GuideFaqAccordion";
import { GuidePageHeader } from "@/components/molecules/guide/GuidePageHeader";
import { GuideStepList } from "@/components/molecules/guide/GuideStepList";
import { usePwaInstall } from "@/hooks/usePwaInstall";

const INSTALL_STEPS = [
  { key: "tap-button", title: "ボタンをタップ" },
  { key: "tap-install", title: "「インストール」をタップ" },
];

// ボタンが出ない環境向けの手順。Chrome のバージョン等で文言が多少違う可能性がある（#475）。
const MENU_STEPS = [
  { key: "open-menu", title: "右上の「⋮」をタップ" },
  { key: "select-add", title: "「ホーム画面に追加」をタップ" },
  { key: "install", title: "「インストール」をタップ" },
];

const BENEFITS = [
  {
    icon: Smartphone,
    title: "ワンタップで開ける",
    description: "毎回検索しなくてすみます。",
  },
  {
    icon: Maximize2,
    title: "画面が広くなる",
    description: "アドレスバーが消えて、そのぶん大きく表示されます。",
  },
] as const;

const FAQ_ITEMS: GuideFaqItem[] = [
  {
    key: "price",
    question: "料金はかかりますか？",
    answer: "かかりません。無料でホーム画面に追加できます。",
  },
  {
    key: "difference",
    question: "ブラウザで見るのと何が違いますか？",
    answer:
      "アイコンからワンタップで開けるほか、アドレスバーが消えて画面が広くなります。",
  },
  {
    key: "app-store",
    question: "アプリストア版はありますか？",
    answer:
      "ありません。ブラウザからホーム画面に追加するだけで、アプリストアからのダウンロードは不要です。",
  },
];

// Android（Chrome）向けの案内セクション（#475）。
// beforeinstallprompt をフックしたボタンを出しつつ、出ない環境向けの手順も併記する。
export function SmartphoneGuideAndroidSection({
  onSwitchToIos,
}: {
  onSwitchToIos: () => void;
}) {
  const { canInstall, promptInstall } = usePwaInstall();

  return (
    <div className="space-y-8">
      <GuidePageHeader
        badge="Android"
        title={
          <>
            なちゅいべを
            <br />
            ホーム画面に追加
          </>
        }
        lead="アプリストアを使わずに追加できます。料金はかかりません。"
      />

      {canInstall ? (
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <button
            type="button"
            onClick={() => {
              void promptInstall()
                // プロンプトが失敗してもこの下に手順を既に載せているため、
                // unhandled rejection にならないようにするだけで画面はそのままにする。
                .catch((error: unknown) => {
                  console.error("インストールプロンプトに失敗しました:", error);
                });
            }}
            className="w-full rounded-full bg-(--brand-green) py-3.5 text-base font-bold text-slate-900 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
          >
            ホーム画面に追加する
          </button>
          <div className="rounded-xl bg-slate-50 p-4">
            <GuideStepList steps={INSTALL_STEPS} />
          </div>
          <p className="text-sm text-slate-500">
            ホーム画面にアイコンが出たら完了です。
          </p>
        </div>
      ) : null}

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        {canInstall ? (
          <h2 className="text-base font-bold text-slate-900">
            ボタンが出ないとき
          </h2>
        ) : null}
        <GuideStepList steps={MENU_STEPS} />
        <p className="text-sm text-slate-500">
          表示はChromeのバージョンや使用しているブラウザによって少し違うことがあります。
        </p>
        <button
          type="button"
          onClick={onSwitchToIos}
          className="text-sm font-bold text-emerald-700 underline underline-offset-2 transition hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
        >
          iPhoneの方はこちら
        </button>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          追加するとできること
        </h2>
        <ul className="space-y-4">
          {BENEFITS.map(({ icon: Icon, title, description }) => (
            <li key={title} className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--brand-green-soft) text-(--brand-green-text)"
              >
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-bold text-slate-900">{title}</p>
                <p className="mt-0.5 text-sm text-slate-600">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">よくある質問</h2>
        <GuideFaqAccordion items={FAQ_ITEMS} />
      </section>

      <div className="text-center">
        <Link
          href={ROUTES.EVENT_LIST}
          className="text-sm font-bold text-emerald-700 transition hover:opacity-80"
        >
          イベントを探す
        </Link>
      </div>
    </div>
  );
}
