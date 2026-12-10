# PHANTOM VESSEL v1.8.1 — GAME SYSTEM & CHALK REWORK (Online)

最新の29キャラクター版に v1.4 の WebSocket 対戦を統合した更新版です。

## 起動・公開

- Windows: `START_HOST.bat` を実行し、http://localhost:4173/ を開く（Node.js 22 推奨）。
- GitHub: `UPDATE_GITHUB.bat` を実行する。既存 main をバックアップブランチに保存してから更新する。Git for Windows と GitHub への認証が必要。
- Render: **Web Service (Node)** を使用する。Build Command: `npm run prepare:host` / Start Command: `npm start` / Health Check: `/healthz`。Static Site ではオンライン対戦は動作しない。
- コンパイル済みのクライアントとサーバーを含む。`npm run prepare:host` は npm パッケージの取得なしで動作する。描画には既存の Three.js CDN が必要。
- ソース変更後は依存関係をインストールして `npm run build` を実行する。

## 確認済み

Node.js の WebSocket クライアントによる CHALK 対 REI の移動・差分同期・ノートの即時発動・アプリ選択・両者切断からの再接続、および DRINKER 対 REN + CPU 6体の移動・飲料選択・再接続。実際のブラウザ / iPad の描画と操作、全スキル、型チェック、Render 本番は未確認。

---

## 旧版の参考説明（以下の Static Site 公開手順はソロ専用。オンラインは上記の Web Service を使用）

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
