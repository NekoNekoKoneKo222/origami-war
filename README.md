# ANOMALY BATTLE — GAMEPLAY EVOLUTION UPDATE

添付されたブラウザ版を `public/anomaly/` に収録。トップ `/` は `/anomaly/` へ移動します。
既存の将棋は `/shogi/`、LOOPHOLE は `/loophole/` からそのまま利用できます。

ANOMALY BATTLE は添付版のローカルCPU対戦専用です。オンライン対戦サーバーには接続しません。保存はブラウザの localStorage（利用可能な場合）です。
Three.js は元の import map に従って jsDelivr から読み込みます。WebGL 対応ブラウザと CDN への接続が必要です。
Node.js 20+、`npm run build`、`npm start`、ヘルスチェック `/healthz`。

---

# LOOPHOLE v1.0 — 抜け穴対戦

Node.js 20+、追加依存なし。 `npm run build` で構文・ゲームロジックのテスト、`npm start` で起動。
Render: Build Command `npm run build` / Start Command `npm start` / Health Check `/healthz`。
LOOPHOLE は `/loophole/`。旧インフレ将棋は `/shogi/`。

2〜8人、CPU対戦、オンラインルームコード、ホストによる開始とCPU補充。
5分間でコインを自分の拠点へ納品（1枚10点）。違反は-10点、同一ルール・手段の初発見は+15点。1分ごとに法改正、2分で対策法候補、3分で廃止、5分で集計。
PC: WASD/矢印、数字で道具選択。iPad: 道具と方向ボタン。10道具（歩く、拾う、磁石、台車、納品、橋、開扉、破壊、ベルト、転送）。
判定とCPUはサーバー側、ルームはメモリ上に保存。再起動で消失。裁判ログは決定的ルールエンジンであり、生成AIによる告発・反論システムではない。

## 既存ゲーム
# INFLATION SHOGI v1.1.0

Node.js 20+ / 依存ライブラリ不要。`npm run build` でチェックとテスト、`npm start` で起動。Render Web Service の Start Command は `npm start`、Build Command は `npm run build`、PORT 自動設定、Health Check `/healthz`。将棋ページ `/shogi/`。

CPU、同端末2人、オンラインコード対戦。自分の5手ごとに3択。各強化選択で1/3の確率で弱体化が1枠に出現（未取得の候補がある場合）。王を取ると1点、3点先取。王は次の自分のターンに復活し、次の相手ターン終了まで保護。連続行動は最大5。通常の二歩・行き所制限あり、王手・詰みなし。30強化・8弱体化・12コンビネーション。ルームはメモリ保持、再起動で消える。旧ゲームのコードは履歴に残る。

## v1.0.1 操作最適化
CPU・同端末対戦はブラウザー内で動作。オンライン戦はサーバー判定を維持し、移動を先行表示して確定時に同期。変更なしのポーリングは軽量応答。駒の選択は盤面の既存DOMのみ変更。CPUの王への危険評価を上位18候補に限定。

## v1.1.0 AWAKENING
着手・捕獲・成り・復活・強化・弱体化・コンビネーション・王捕獲・勝利の演出と6段階インフレ表示を追加。演出切替と reduced-motion 対応。演出は表示のみで、対戦ルールや通信は変更しない。
