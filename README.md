# ORIGAMI WAR — Multiplayer preview

既存の折り紙ゲームをベースにしたオンライン対戦試作版。

## Render
- service: olo (希望 URL: https://olo.onrender.com、実際の URL は Render が決定)
- region: Singapore / Free
- Build: `npm install --include=dev && npm test && npm run build`
- Start: `npm start`
- Health: `/healthz`
- WebSocket: `/ws` (同一ホスト)

## Local
Node.js 22: `npm install --include=dev`, `npm test`, `npm run build`, `npm start`.
http://localhost:3035 を開く。2端末または2ブラウザーでルームコードを共有。

## Scope
ルーム作成・参加、CPU設定、サーバー側対戦計算、15Hz同期、60秒の再接続猶予。DBは未連携、設計図は端末内保存。サーバー再起動でルームは失われる。無料サーバーの休止やネットワーク障害は避けられない。テストはルーム処理の単体テストであり、実機ブラウザ・ビルド・オンライン対戦は未検証。
