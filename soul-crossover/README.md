# SOUL CROSSOVER v1.1 — UNDERGROUND & YELLOW SOULS

オリジナルの魂を組み合わせる、ブラウザ用2D弾幕PvPゲーム。既存作品の画像、キャラクターデザイン、音楽、レベルは含みません。

## 起動
Node.js 20以上で `npm install`、`npm start`。http://localhost:3000 を開く。
`npm test` で戦闘エンジンを検証。

## 内容
- 30種の魂（メイン＋サブ）、4マップ、1v1・最大8人乱戦・訓練
- Q/E・Fサブ能力・R必殺技、GRAZEによるTP獲得、5分対戦、リスポーン
- ルームコードでオンライン対戦、サーバー判定、CPU補充、25秒再接続猶予
- WASD / 矢印、マウス照準、左クリック/Space攻撃、タッチスティック。オートエイム設定あり
- マスタリーはブラウザに保存。オンラインで2名以上の人間が参加した試合のみランキングへ反映（ゲスト名単位、アカウント認証未実装）。
- 環境変数 DATABASE_URL がある場合、Neon Postgresへランキングを保存。未設定時はサーバーメモリに一時保存。

## Render
Root Directory: soul-crossover
Build Command: npm ci
Start Command: npm start
Health Check Path: /healthz
PORTはRenderから自動設定される。DATABASE_URLはRender環境変数に設定し、Gitには書かない。

無料プランの場合コールドスタート、サーバーの混雑・再起動時の対戦切断が発生し得る。単一サーバーインスタンスでの動作を想定しています。

## v1.1
- UNDERTALE系のオリジナル魂7種とUNDERTALE YELLOW系のオリジナル魂5種。非公式の着想分類であり、既存キャラクター・素材・音楽は使用していません。

### Phantom Vessel v1.18.1 LOW LATENCY 基盤
ユーザー提供ZIPからV3差分の辞書化処理・タッチズームガード・gzip/ETag配信の仕組みを移植し、2D戦闘用に適応。既存3Dアセットや武器・ゲームロジックは混ぜていません。新クライアントは差分を受信し、旧クライアントにはフル状態を配信。60Hzサーバーシミュレーション、15Hz状態同期、短いタップのバッファ、タッチ端末の初期解像度75%・負荷時の描画制限を実装。
