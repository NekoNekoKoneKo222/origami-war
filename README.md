# SOULVERSE BATTLE v1.0.0 — CROSSING OF TIMELINES

PHANTOM VESSEL v1.18.1 の対戦エンジンから分離した独立プロジェクト。
5世界を巡る弾幕・接近戦のクロスオーバー風アクション。特定の既存作品のキャラクター・画像・音楽・ステージは収録せず、作者の既存エンジンの武器とモデルを使ったオマージュ型の戦闘枠を実装しています。

## 起動（Windows）
1. ZIPを新しいフォルダに展開。既存PHANTOM VESSELのフォルダには上書きしない。
2. Node.js 22以上を用意。
3. START_HOST.batを実行。
4. http://localhost:4180/ を開く。
ビルド済み版ではnpm install不要。3Dライブラリも同梱（外部CDN不要）。

Mac/Linux: `npm run prepare:host && npm start`

## 12のオマージュ型戦闘枠
| 世界 | 表示名 | 既存の戦闘テンプレート | 固有SOUL SHIFT |
|---|---|---|---|
| NEXUS | STAR DREAMER | 星弾・雷・剣技 | FLARE |
| NEXUS | EDGE | 剣・盾・近接 | DRIFT |
| NEXUS | GALE | 加速・高速戦闘 | DRIFT |
| LUMEN | LUMA | 灯り・道描画・支援 | MEND |
| LUMEN | BRASS RANGER | コイン弾・変則射撃 | CHARGE |
| LUMEN | BASALT | 工具・前線防御 | SHELL |
| ARCHIVE | VITRA | 鏡・反射・鏡像 | SHELL |
| ARCHIVE | MARGINALIA | カード合成・召喚 | SYNC |
| FRACTURE | RIFT | エラー・複製 | FLARE |
| FRACTURE | MENDER | 修正・解除 | SYNC |
| CHRONAL | EPOCH | 時間・巻き戻し | ANCHOR |
| CHRONAL | BEACON | 標識・区域制御 | CHARGE |

オマージュの方向性：旅人と守護者、星の魔法、開拓地の遠距離戦、カードと鏡の奇術、異常な別時空、時空操作。既存作品のキャラクター本人を再現したものではありません。外見や武器はベースゲームの独自モデルを利用し、衣装色・設定・世界分類・魂能力を変更しています。

## 操作・ゲームルール
- WASD移動 / 左クリック通常攻撃・長押しチャージ / 右クリックパリィ / Space回避
- Q・Eスキル、R必殺技、F魂解放、G SOUL SHIFT。iPadは画面のボタンで操作。
- Gは18秒CT、敵が10m以内にいる場合のみ発動（サンドボックス除く）。FLARE攻撃、SHELL防御、DRIFT移動、ANCHOR減速、MEND回復、SYNCクールダウン、CHARGE必殺技ゲージ。
- 1対1、8人乱闘、4対4、サンドボックス。通常対戦5分。
- オンラインは最小2人、最大8人、CPU補充ON/OFF。味方への攻撃無効。
- 6ステージ: NEXUS ATRIUM / BRASS FRONTIER / LUMEN GARDEN / ECHO ARCHIVE / RIFT TERMINAL / CHRONAL DOCK
- 各キャラ4個のマスタリー（STAR DREAMERは元の長押し技を継承、その他は固有SOUL SHIFT強化・CT短縮・低HP時回復）。
- CPU戦とオンラインのマスタリーは別保存。完走した試合のみ進行。
- 既存の共鳴・新規6ペア、敵方向マーカー、逃走対策、V3差分通信、60Hzサーバー戦闘、再接続、iPadズーム抑止、自動軽量化。

## GitHub更新
UPDATE_GITHUB.batを実行すると、指定された NekoNekoKoneKo222/origami-war のmainを更新できます。旧mainはバックアップブランチに保存します。GITHUB_UPDATE_JP.txtを参照。
ローカルセーブキー、WebSocketパス(/sv-ws)、オンラインマスタリー署名を別にしています。

## キャラ追加・素材の差し替え
CHARACTER_PACK_GUIDE.mdを参照。既存のテンプレートを使う追加や、作者自身のデザイン・使用許可のある素材の差し替えに対応するソース構成です。ランタイム外部MOD読み込みは未実装。

## 検証
`npm test`で独立ロスター、SOUL SHIFT、オンライン同期・再接続、マスタリー署名、星技、iPadタッチ制御、差分通信をテスト。
`npm run build`でTypeScriptのチェックとバンドルを作成。
実機iPad・Render公開、ブラウザWebGLの画面確認は未実施（実行環境にブラウザ本体なし）。回線の遅延そのものはゼロにはできません。

独立版の検証結果：tests/check*.cjs 全20本成功。2人オンラインの魂能力同期、クライアントからのHP・CT改変無効、両プレイヤー同時切断後の復帰を確認。ローカルHTTPのHTML・JS・Three.js関連モジュールをすべて200応答で取得し、gzip配信を確認。
