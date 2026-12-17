# 最新版 v1.18.1 — LOW LATENCY

iPadのオンライン対戦を重点軽量化。装備・魂・解放演出の遅延生成、星弾の共有メッシュ、V3差分通信、入力パケット削減、負荷に応じた解像度/30FPS制御。ゲームの判定・ダメージ・60Hzサーバーシミュレーションは維持。詳細は `UPDATE_v1.18.1_JP.txt`。

# 最新版 v1.18.0 — STAR DREAMER & BATTLE ROLES

ASTERをSTAR DREAMER（スタードリーマー）に改名。星の設置不要のQ・E、マスタリーの長押し技2種、全36キャラの8戦闘タイプと役割別HPを導入。詳細は `UPDATE_v1.18.0_JP.txt`。旧セーブ・オンラインマスタリー署名の互換性維持のため内部IDはasterのまま。

# 最新版 v1.17.0 — ASTER / WISH MASTERY

新キャラASTER（36人目）・専用マスタリー4種。他キャラのマスタリーは進行と効果を一時停止し、保存された進捗は維持します。詳細は `UPDATE_v1.17.0_JP.txt`。

# 最新版 v1.16.1 — PERFORMANCE & BALANCE

全35キャラのCPU検証、通信v2、描画メモリ軽量化、逃走ゲージ改修。詳細は `UPDATE_v1.16.1_JP.txt`。オンラインのマスタリー引き継ぎには以前と同じ固定の `PV_MASTERY_SECRET` を維持してください。

# 最新版 v1.16.0 — SOUL RESONANCE & MASTERY

35キャラ・各4個のマスタリー・18組の共鳴・新キャラCOLLECTOR。詳細は `UPDATE_v1.16.0_JP.txt`。オンライン進捗をデプロイ後も維持するには Render に固定の `PV_MASTERY_SECRET`（32文字以上）を設定してください。

# 最新版 v1.15.1 — SOUL IDENTITY HOTFIX

既存GitHub/Render Node Web Service向けのオンライン対応版です。ZIPを展開して `UPDATE_GITHUB.bat` で既存リポジトリを更新できます。ローカル起動は `npm run prepare:host` → `npm start`。今回の修正は `UPDATE_v1.15.1_JP.txt`、専用能力の一覧は `UPDATE_v1.15.0_JP.txt` を参照してください。以下の旧Static Site向け説明は参考情報です。

# PHANTOM VESSEL — 空想の器

Three.js + TypeScript で作られた 3D アクションバトルゲームです。  
ZIP でダウンロードしたプロジェクトを GitHub にアップロードし、**Render (Static Site)** でそのまま公開できます。

---

## 1. ZIP を GitHub にアップロードする手順

1. ダウンロードした ZIP ファイルを解凍します。
2. [GitHub](https://github.com/) にログインし、右上の **「+」→「New repository」** から新しいリポジトリを作成します（例: `phantom-vessel`）。
3. 以下のいずれかの方法で、解凍したフォルダの中身をリポジトリにアップロードします。

### 方法 A: GitHub の画面からアップロード（コマンド不要）
1. 作成したリポジトリ画面で **「uploading an existing file」** をクリックします。
2. 解凍したフォルダの中身（`index.html`, `package.json`, `render.yaml`, `src/`, `assets/`, `scripts/`, `styles.css`, `tsconfig.json` など）をすべてドラッグ＆ドロップします。
3. **「Commit changes」** をクリックして保存します。

### 方法 B: Git コマンドでプッシュ
解凍したフォルダ内で以下を実行します。

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<あなたのユーザー名>/<リポジトリ名>.git
git push -u origin main
```

---

## 2. Render で公開する手順

[Render](https://render.com/) にログイン（GitHub アカウントでサインイン可能）します。

### 方法 1: Blueprint (`render.yaml`) を使う方法（おすすめ）
リポジトリ直下に `render.yaml` が含まれているため、設定を自動で読み込めます。

1. Render ダッシュボード右上の **「New +」→「Blueprint」** を選択します。
2. 先ほどアップロードした GitHub リポジトリを選択します。
3. Blueprint 名を入力し、**「Apply」** をクリックします。
4. ビルド完了後、発行された `https://xxxx.onrender.com` の URL からゲームをプレイできます。

### 方法 2: 手動で Static Site を作成する方法
1. Render ダッシュボード右上の **「New +」→「Static Site」** を選択します。
2. 先ほどアップロードした GitHub リポジトリを選択します。
3. 以下のように設定します。
   - **Build Command**: `npm install && npm run build`
   - **Publish Directory**: `dist`
4. **「Create Static Site」** をクリックします。
5. ビルド完了後、発行された URL からゲームにアクセスできます。

---

## 3. ローカルでビルド・動作確認する手順（任意）

Node.js 18 以上がインストールされた環境で以下を実行します。

```bash
npm install
npm run build
npm run preview
```

ブラウザで `http://localhost:4173` を開くと動作確認できます。

## v1.9.1 GitHub / online host

30 characters, 10 maps, LIGHTBEARER with the yellow bulb and Sol. The host-selected map is synchronized to online clients. The server validates GUIDING LIGHT paths and ultimate choices. The previous online transport, delta snapshots and reconnect support are integrated into this version.

On Windows, extract the ZIP and run `UPDATE_GITHUB.bat` to update the configured repository (requires Git, Node.js 22+, and your own GitHub write access). A backup branch is pushed first; no force push. See `GITHUB_UPDATE_JP.txt` for details.

Local or Render Node Web Service: `npm run prepare:host` then `npm start`. This uses the checked-in bundles, so no npm install is required for deployment. `npm run test:maps` and `npm run test:online` (Node 22+) run the included tests. To rebuild source, use `npm install` and `npm run build` or the included offline compiler with TypeScript available.

## v1.10.0 — VOLT
31 characters, 10 maps. VOLT uses the original power bank GLB, electric melee, energy management, tap/hold Q, power connection E, OVERCHARGE and INFINITE POWER. Run `npm run test:volt`.

## v1.10.1 — VOLT AIM FIX
VOLTの攻撃予測線（通常・チャージ・突進・給電・必殺技）とPC/タッチのオートエイムを修正。攻撃の種類に応じた範囲を利用し、遮蔽物の向こうの敵は捕捉しない。
`npm run test:volt-aim` は同梱のオフラインビルドに対する入力・描画呼び出しのテスト（WebGL実描画なし）。

## v1.10.2 — iPad TOUCH FIX
戦闘タッチ操作のネイティブ拡大ジェスチャーを抑制し、メニューのタップ・スクロールと入力欄を維持。`npm run test:touch` でHTMLのガードを検証。iPad実機は未確認。

## v1.10.3 — LIGHTBEARER SOLAR GUARD

PHANTOM VESSEL v1.10.3 — LIGHTBEARER SOLAR GUARD
光の守護: 近接被弾時、電球保持中のみ光量10%を消費し半径3.5mの守護波（基礎10ダメージ、吹き飛ばし、CD5秒）。致死ダメージや電球破壊、設置、回収中、光量不足、無敵、味方攻撃では発動しない。吹き飛ばし距離は既存の耐性・衝突に依存する。
LIGHT SWEEP: 照準方向3m以内に敵がいる場合、基礎18ダメージ、120度、基本0.6秒間隔、小ノックバック。光量・疲労・空想解放等の既存補正を維持。電球保持時のみ。その他の状況は既存の光弾。予測線・CPU・HUD対応。
31キャラ・10マップ・既存スキル・iPad拡大防止・オンライン・GitHub更新手順を維持。
テスト: npm run test:lightbearer, test:maps, test:volt, test:volt-aim, test:touch, test:online。


## v1.10.4 — SLIME BALANCE

SLIMEの攻撃ダメージを弱体化。粘着・拘束・引き寄せは維持。詳細は `UPDATE_v1.10.4_JP.txt`。

- GitHub更新: `UPDATE_GITHUB.bat`
- テスト: `npm run test:slime`
- 公開: `npm run prepare:host` → `npm start`（Render Node Web Service）

## v1.11.0 — INTENDED BUG

32体・10マップ。BUGのゲージ、GLITCH SHOT、HITBOX ERROR、CLIPPING、DUPLICATION、FATAL ERROR、GLITCH WORLDと位置復帰を追加。VOLTの会話増加、HUDの重複表示・電力ストリップ修正、下部GUIのタップ拡大防止。静的障害物のみ壁抜け可能。詳細は `UPDATE_v1.11.0_JP.txt`。

## v1.12.0 — MASTER OF TRICKS

34キャラ・10マップ。PATCH（状態解除・弱体化・分析）、BROOM（地面効果の掃除・ゴミゲージ・竜巻）、MOUSETRAP（全8種の罠、移動おとり、すり替え、手動起爆）を追加・強化。詳細と未確認事項は `UPDATE_v1.12.0_JP.txt`。`npm run test:patch-broom-traps` で専用テストを実行できます。
