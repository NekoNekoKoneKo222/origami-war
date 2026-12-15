# INFLATION SHOGI v1.0

Node.js 20+ / 依存ライブラリ不要。`npm run build` でチェックとテスト、`npm start` で起動。Render Web Service の Start Command は `npm start`、Build Command は `npm run build`、PORT 自動設定、Health Check `/healthz`。トップページ `/`。

CPU、同端末2人、オンラインコード対戦。自分の5手ごとに3択。各強化選択で1/3の確率で弱体化が1枠に出現（未取得の候補がある場合）。王を取ると1点、3点先取。王は次の自分のターンに復活し、次の相手ターン終了まで保護。連続行動は最大5。通常の二歩・行き所制限あり、王手・詰みなし。30強化・8弱体化・12コンビネーション。ルームはメモリ保持、再起動で消える。旧ゲームのコードは履歴に残る。
