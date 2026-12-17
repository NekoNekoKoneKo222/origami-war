# キャラクターパック開発ガイド
本プロジェクトは、作者独自のデザインや使用許可を得た素材をまとめてキャラクターへ割り当てるため、表示データと戦闘エンジンを分離しています。

## プロフィールの設定
src/data/soulverseRoster.ts の SOULVERSE_PROFILES を編集:
- templateId: 別々の内部戦闘テンプレート（src/data/characters.tsのキー）
- name / jpName: 表示名
- timeline: 世界分類
- mode: SOUL SHIFTの種類
- color / coat: UIと衣装色
- story / line / reply: 説明・会話
同じtemplateIdを重複登録しない。プレイヤー、CPU、サーバーの選択肢は同じリストから生成される。
設定後npm install（初回のみ）、npm run build。新しいクライアントとサーバーを同時に公開する。

## 素材
- 3D武器: assets/models と src/data/weapons.ts の modelPath
- 3D本体: assets/models/fighter.glb、src/render/renderer3d.ts のキャラクター衣装処理
- ポートレート: src/ui/portraits.ts
- 攻撃テクスチャ: assets/textures と assets/vfx
- 音声: src/audio/audioManager.ts
既存ゲームの素材のコピーや再制作を前提にせず、本人が作成した素材や利用許可のあるファイルで置換してください。
共通3Dモデルは共有されるため、個別モデルを入れる際はrenderer3d.ts側の個別読み込みとリグ設定が必要。

## 追加の戦闘能力
src/sim/simulation.ts・src/types.ts がサーバーとクライアントの共通戦闘判定。
src/input/inputManager.ts の入力、src/online.ts と server/online.cjs の通信処理を追加して、サーバー側で正しい入力のみを受理すること。
モデルやキャラクターの既存技をコピーする仕組みではなく、異なる能力を設計するための拡張基盤です。
新規キャラの本格的な個別モデルと完全新規スキルは個別実装が必要です。
