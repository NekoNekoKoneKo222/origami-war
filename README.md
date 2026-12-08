# PHANTOM VESSEL — ONLINE 17 / LOW LAG

17キャラクター対応。クイックマッチ、6桁ルームコード、CPU補充（ホスト設定）、最大8人のオンライン戦。ソロ・実験場も維持。

## 起動
Node.js 22以上で `npm start` または `node pv-host.cjs`。事前ビルド済みのため npm install 不要。Windows は START_HOST.bat。 http://localhost:3035/ または /WW/ 。Tailscale Funnel は PUBLISH_WW.bat。

## Render
Static Site ではなく Web Service (Node) を選ぶ。Build Command: `npm run verify`、Start Command: `npm start`、Health Check Path: `/healthz`。PORT は Render が設定。GitHubから自動デプロイ可能。既存サービスが別のゲームなら設定変更が必要。サーバーの停止でルームは消える。無料プランはスリープや起動待ちがあり、低遅延を保証しない。

## 通信
WebSocket / WSS、サーバー60Hz、状態同期10/20/30Hz、差分、定期完全同期、ACKは受信確認用、移動予測・補間、PING/FPS/SYNC表示。巻き戻し履歴と多重ヒット判定データを通信対象外にした。HUDの更新頻度を抑え、中画質以下の影を停止。

## 検証
`npm run verify`、`node server/test-balance.cjs`。サーバー起動中に別端末で `node server/test-online.cjs` / `node server/test-latency.cjs`、`node server/test-performance.cjs`（Node22）。実機の通信と3D表示は別途確認が必要。

ソースから再ビルドする場合は `npm install` と `npm run build`。Three.js の読み込みには CDN 接続が必要。
