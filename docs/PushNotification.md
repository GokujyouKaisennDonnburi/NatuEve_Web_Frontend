# プッシュ通知

イベント前日 18 時のリマインドを Web Push（VAPID）で受け取る機能（PBI94）。
送信側の設計は NatuEve_API の ADR-0059、Service Worker は `public/sw.js`（#437 で最小実装、#501 で push を追加）。
受信の登録・解除は #506、オン・オフの切り替えは #507 で扱う。

## 通知の中身

ペイロードは `title` / `body` / `url` の JSON で、Service Worker はこれをそのまま通知にする。

| フィールド | 内容 |
| --- | --- |
| `title` | 通知のタイトル（例: イベント名） |
| `body` | 通知の本文（イベント名と開始日時） |
| `url` | タップ時の遷移先（`{WEB_BASE_URL}/event/{eventID}`。オリジンが異なる場合はトップページに置き換える） |

## 許可を求めるタイミング（#441・#506）

初回訪問時には許可ダイアログを出さない。ログイン済みの次のタイミングで、
許可を促すトースト（「受け取る」/「後で」）を出し、「受け取る」の押下（ユーザー操作の途中）で
ブラウザの許可ダイアログを出す。

- **参加者向け**: イベントへの参加申込が成功した直後（ログイン申込のみ。ゲストは購読を持てない）
- **主催者向け**: イベントの投稿が成功した直後

「後で」を選んだ場合（「受け取る」を押した後に許可されなかった場合を含む）は、
そのタブのセッション中は再度出さない。トーストを閉じたり放置したりした場合は抑制せず、
次のトリガーで再度出す。
すでに許可済みで購読が無い場合は、確認なしで購読して登録する。
購読の解除はサインアウト時に行う（解除しないと、ログアウトした端末にリマインドが届き続ける。ADR-0059）。

## 登録・解除の流れ（#506）

1. `Notification.requestPermission()` で許可を得る
2. `PushManager.subscribe({ userVisibleOnly: true, applicationServerKey: VAPID 公開鍵 })` で購読する
3. `POST /api/v1/push/subscriptions` に `PushSubscription.toJSON()` の内容を Authorization ヘッダ付きで送る
4. サインアウト時は `PushSubscription.unsubscribe()` の後に `POST /api/v1/push/subscriptions/unsubscribe`（ボディ `{ endpoint }`）を送る

未対応環境（`PushManager`・`Notification` がない）や拒否済み（`denied`）では導線を出さず、
他の機能には影響しない。VAPID 公開鍵（`NEXT_PUBLIC_VAPID_PUBLIC_KEY`）が未設定の環境でも
導線を出さない。API が 503（`push_unavailable`）を返す環境では、登録時にその旨を伝えて終了する。

ローカル開発（`NEXT_PUBLIC_USE_MSW=true`）ではアプリ用の Service Worker を登録しないため
`PushManager` を使えない。代わりにダミーの購読情報を生成して MSW のモック API
（`src/mocks/handlers/push.ts`）へ送るため、登録・解除の流れを確認できる。

## 通知タップ時の動作

`notificationclick` で、このアプリのウィンドウがすでに開いていればそのウィンドウをフォーカスして遷移させ、
なければ新しいウィンドウで遷移先を開く。

## 対応範囲（対応ブラウザの前提）

- **iOS は 16.4 以降で、ホーム画面に追加（A2HS）した PWA でのみ受け取れる。**
  Safari のタブで開いているだけでは通知は届かない。導線（通知設定の UI）は #507 で扱う。
- Android Chrome は Service Worker 登録済みのサイトで受け取れる。
- 対応ブラウザの Push Service は NatuEve_API の ADR-0059 の許可リスト（fcm.googleapis.com など）に限る。

## 動作確認（DevTools の Push）

ローカル・検証環境では、DevTools の「Application > Service Workers > Push」から
ペイロードを送信して通知を確認できる。

```json
{
  "title": "なちゅいべ",
  "body": "明日 10:00 からイベントが始まります",
  "url": "https://<デプロイ先のオリジン>/event/<eventID>"
}
```

送信前に、#506 の実装（購読登録）で `PushSubscription` を取得しておく必要がある。
本物の通知は NatuEve_API#330 のリマインド配信ジョブ（前日 18 時）から届く。
