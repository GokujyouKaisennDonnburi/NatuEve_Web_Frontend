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
