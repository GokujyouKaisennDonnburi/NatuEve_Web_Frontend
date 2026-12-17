// プッシュ通知の購読の登録・解除（#506）に関わる定数。

// MSW モード（NEXT_PUBLIC_USE_MSW=true）ではアプリ用の Service Worker を登録しないため
// PushManager を使えない（ServiceWorkerRegistrar の gating）。そこで購読APIの流れを
// 確認できるよう、ダミーの購読情報を生成して MSW に送る。生成した endpoint は
// 解除の流れで使い直すため localStorage に保存する。モード固有の値のためキーで区別する。
export const MOCK_PUSH_ENDPOINT_STORAGE_KEY = "natueve:mock-push-endpoint";

// 許可を促すトーストで「後で」を選んだ場合や、トーストを閉じた場合の表示抑制。
// sessionStorage（= タブを閉じるまで有効）に記録し、そのセッション中は出さない。
// PWA インストールの案内（#475）と同じ方針のため localStorage は使わない。
export const PUSH_PERMISSION_SUPPRESS_KEY =
  "natueve:push-permission-suppressed";
