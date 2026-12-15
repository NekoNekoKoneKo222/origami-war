# MYTHIC ARMS v1.3.0 — URBAN LEGENDS ONLINE

> **より軽く、より速く、より快適な神獣対戦。**

Three.js + TypeScript で構築された、見下ろし型 3D 神獣武装アクションバトルゲームです。  
PC・iPad・スマートフォンに対応し、Pillowfort 上および Render の Node Web Serviceの両方で動作します。

---

## 主な特徴

- **全 37 種類の神獣武装**: 近接・遠距離・投擲・タンク・サポート・アサシン・コントローラーの 7 ロールにわたる 37 武器すべてに固有の通常攻撃・必殺技・特殊スキル・パッシブ・神獣解放（15秒）を搭載。
- **全 5 種類の戦場マップ**: 古代闘技場 / 火山遺跡 / 忘れられた神殿 / 氷結王国 / 深海の浮島。
- **全 8 種類の対戦モード**: クリスタルハント / ラストレジェンド（最大10人） / ソウルブレイク / レジェンドボール / ノックアウト / デュエル / ミシックカオス / 練習場。
- **攻撃予測軌道**: 直線・扇形・円形・放物線・曲線・円周・突進範囲を壁遮断まで含めて正確に表示。
- **ローカルCPU対戦＋オンライン対戦**: ルームID・2人以上で開始・CPU補充ON/OFF・サーバー権威型30Hz / SSE状態同期15Hz。

## v1.2.1 QUICK PERFORMANCE UPDATE の主な改善

- **描画＆CPU 最適化**: `InstancedMesh` によるバッチ描画、Geometry/Material 共有、リアルタイムシャドウ削減（LOWで影OFF・疑似影活用）、飛び道具・VFX再利用、CPU思考の分散軽量化。
- **iPad 操作改善**: ダブルタップ拡大・長押しテキスト選択・ピンチ拡大を防止し、`pointerId` ベースのマルチタッチ対応と入力押しっぱなしバグ修正を実施。
- **3段階グラフィック設定 & FPS表示**: 設定画面から `LOW` / `MEDIUM` / `HIGH` の切り替えと、現在のFPS表示ON/OFFに対応。

---

## 操作方法

| 操作 | PC | iPad / スマートフォン |
| :--- | :--- | :--- |
| 移動 | `W` `A` `S` `D` / 矢印キー | 左バーチャルスティック |
| 通常攻撃 | 左クリック（マウス照準） | 右「攻撃」スティック（タップでオートエイム / ドラッグで照準） |
| 必殺技 | 右クリック / `Space` | 右「必殺技」スティック |
| 特殊スキル | `Q` | 「特殊Q」ボタン |
| 神獣解放 | `E` | 「神獣解放」ボタン |
| 一時停止 | `Esc` | 右上「メニュー」ボタン |

---

## ローカルでのビルド・動作確認

Node.js 18 以上が必要です。

```bash
npm install
npm run typecheck
npm run build
npm run preview
```

ブラウザで `http://localhost:4173` を開くとプレイできます。

---

## Render での公開手順

1. リポジトリを GitHub にプッシュします。
2. [Render](https://render.com/) で **「New +」→「Blueprint」** を選択し、`render.yaml` を含むリポジトリを指定して **「Apply」** をクリックします。
   - 手動設定の場合: Build Command `npm install && npm run build`、Publish Directory `dist`。

## オンライン対戦

`npm start` または `START_LOCAL.bat` で起動。別端末は同じサーバーURLを開く。ルームIDを共有し、ホストがCPU補充を設定して開始する。Renderでは Static Site ではなく Node Web Service を利用する。Build: `npm install && npm run build` / Start: `npm start`。同梱のdistはTypeScriptから生成したESモジュール版（Three.jsはCDN importmap）。本番のnpmビルドとiPad Safari実機は未検証。
