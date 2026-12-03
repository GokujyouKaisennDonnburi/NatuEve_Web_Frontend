# NatuEve Web Frontend

NatuEve のフロントエンド開発用リポジトリです。

Next.js 16 + React 19 + TypeScript 5 + Tailwind CSS 4 + Biome 2 + MSW 2 + shadcn/ui をベースに構築しています。

Atomic Design を前提としたディレクトリ構成を採用し、初心者から経験者まで開発に参加しやすい構成を目指しています。

---

## 📋 目次

* [概要](#概要)
* [セットアップ](#セットアップ)
* [開発](#開発)
* [技術スタック](#技術スタック)
* [ディレクトリ構成](#ディレクトリ構成)
* [MSW(Mock Service Worker)](#mswmock-service-worker)
* [ドキュメント](#ドキュメント)
* [関連リンク](#関連リンク)

---

## 概要

NatuEve Web Frontend は、Next.js App Router を利用したフロントエンドアプリケーションです。

以下のような開発方針を採用しています。

* Next.js App Router ベース
* TypeScript による型安全な実装
* Atomic Design によるコンポーネント設計
* Tailwind CSS によるスタイリング
* shadcn/ui による UI コンポーネント管理
* Biome によるコード品質管理
* MSW によるモック API 開発

現在のサンプル実装では以下のページを用意しています。

* Home
* Docs
* Users
* Event List
* Event Post

---

## セットアップ

### 前提条件

以下のツールをインストールしてください。

| ツール     | 推奨バージョン   | 用途           |
| ------- | --------- | ------------ |
| Git     | 最新安定版     | ソースコード管理     |
| Node.js | 24 LTS（版は `.nvmrc` に固定） | 開発補助環境       |
| Bun     | 1.2.21    | パッケージ管理・実行環境 |
| VSCode  | 最新安定版     | 開発エディタ       |

推奨 VSCode 拡張機能

* TypeScript
* Biome

### インストール

```bash
# リポジトリをクローン
git clone <repository-url>

# プロジェクトへ移動
cd <project-name>

# Node.js を .nvmrc の版にする（nvm（macOS / Linux / WSL）の場合。入っていれば切り替えだけ行う）
# nvm 以外のツールでは、.nvmrc に書かれた版を指定してインストールする（詳細は docs/Tech.md）
nvm install

# 依存関係をインストール
bun install
```

### 環境変数

`.env.example` をコピーして `.env.local` を作成してください。

```bash
cp .env.example .env.local
```

実 API を使う場合の設定や本番の環境変数は [docs/Deployment.md](docs/Deployment.md#環境変数) を参照してください。

---

## 開発

### 開発サーバー起動

```bash
bun run dev
```

起動後に以下へアクセスしてください。

```text
http://localhost:3000
```

### ビルド

```bash
bun run build
```

### 本番起動

```bash
bun run start
```

### 型チェック

```bash
bun run check
```

Biome と TypeScript のチェックをまとめて実行します。

`next-env.d.ts` は Next.js が生成するファイルで、Git では管理していません。
clone した直後にエディタで型エラー（画像の import など）が出る場合は、`bunx next typegen` を実行してください（`bun run dev`・`bun run build`・`bun run check` でも生成されます）。

### コード品質チェック

```bash
bun run lint
```

### 自動フォーマット

```bash
bun run format
```

### フォーマット確認

```bash
bun run format:check
```

---

## 技術スタック

| カテゴリ       | ツール          | バージョン   |
| ---------- | ------------ | ------- |
| フレームワーク    | Next.js      | ^16.4.6 |
| ランタイム      | React        | ^19.1.0 |
| 言語         | TypeScript   | ^5.8.3  |
| スタイリング     | Tailwind CSS | ^4.1.8  |
| UI コンポーネント | shadcn/ui    | package.json 参照 |
| アイコン       | Lucide React | ^0.525.0 |
| コード品質      | Biome        | ^2.1.3  |
| モック        | MSW          | ^2.9.1  |
| パッケージマネージャ | Bun          | packageManager 参照 |

---

## ディレクトリ構成

```text
src/
├── app/
├── components/
│   ├── atoms/
│   ├── molecules/
│   ├── organisms/
│   ├── templates/
│   ├── layouts/
│   └── ui/
├── constants/
├── hooks/
├── lib/
├── mocks/
├── services/
├── styles/
├── types/
└── utils/
```

### ディレクトリ方針

| ディレクトリ              | 役割                    |
| ------------------- | --------------------- |
| `src/app`           | App Router のページとレイアウト |
| `src/components`    | Atomic Design ベースの UI |
| `src/components/ui` | shadcn/ui コンポーネント     |
| `src/services`      | API 通信処理              |
| `src/hooks`         | カスタムフック               |
| `src/types`         | 型定義                   |
| `src/utils`         | 共通ユーティリティ             |
| `src/constants`     | 定数管理                  |
| `src/mocks`         | MSW の設定・モック API       |
| `src/styles`        | グローバルスタイル             |

---

## MSW(Mock Service Worker)

本プロジェクトでは、バックエンド API が未完成の段階でもフロントエンド開発を進められるように MSW を利用しています。

### MSW を利用する目的

* API 未実装でも画面開発が可能
* ローディング状態の確認
* エラー状態の確認
* フロントエンド単体での動作確認

### 関連ファイル

```text
src/mocks/
├── browser.ts
├── server.ts
├── MSWProvider.tsx
└── handlers/
    ├── index.ts
    └── user.ts
```

### Service Worker 初期化

初回のみ実行してください。

```bash
bun run msw:init
```

以下のファイルを生成します。

```text
public/mockServiceWorker.js
```

開発環境でのみ有効になるよう設定されています。

### サーバー側のモック

`NEXT_PUBLIC_USE_MSW=true` の開発時は、`src/instrumentation.ts` から Node.js 用の `setupServer` を起動し、Server Component の API 取得もモックします。

ブラウザ用 Service Worker と Node.js 用サーバーは別プロセス・別メモリのため、ブラウザで新規作成したイベントはサーバー描画時には存在せず、一覧から詳細を開くと 404 になります。SSR の確認はシード済みイベントで行い、作成したイベントの確認は実 API モードで行ってください。`bun run preview`（Cloudflare Workers）では MSW は起動しないため、`NEXT_PUBLIC_USE_MSW=false` と起動中のローカル API（`NEXT_PUBLIC_API_BASE_URL=http://localhost:8085`）を使ってください。接続先の切り替えは [docs/Deployment.md](docs/Deployment.md) の「ビルドとデプロイ」を参照してください。

---

## よく使うコマンド

| コマンド                   | 説明         |
| ---------------------- | ---------- |
| `bun run dev`          | 開発サーバ起動    |
| `bun run build`        | 本番ビルド      |
| `bun run start`        | 本番起動       |
| `bun run check`        | 型チェック      |
| `bun run lint`         | Biome チェック |
| `bun run lint:fix`         | Biome 自動変更 |
| `bun run format`       | 自動整形       |
| `bun run format:check` | フォーマット確認   |
| `bun run msw:init`     | MSW 初期化    |
| `bun run preview`      | Workers ランタイムでのローカル確認（OpenNext、dev を止めてから実行） |
| `bun run deploy`       | Cloudflare へのデプロイ（ローカルからは実行しない、[docs/Deployment.md](docs/Deployment.md) 参照） |

---

## ドキュメント

* [環境構築手順書（docs/Tech.md）](docs/Tech.md)
* [デプロイ構成（docs/Deployment.md）](docs/Deployment.md)
* [設計判断の記録 ADR（docs/adr/）](docs/adr/README.md)

今後、プロジェクトの成長に合わせて以下のドキュメントを追加予定です。

* DEVELOPMENT.md
* GIT_WORKFLOW.md
* CI_CD.md
* TROUBLESHOOTING.md

---

## 関連リンク

* Next.js
* React
* TypeScript
* Tailwind CSS
* shadcn/ui
* Biome
* MSW
* Bun

---

## ライセンス

このプロジェクトはプライベートリポジトリです。
