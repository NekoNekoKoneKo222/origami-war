# PHANTOM VESSEL — ULTRA LOW LATENCY / v1.3

元のPillowfort版にオンライン対戦を追加。CLICKリワーク、AQUARIUM、CRUSHER、CHEMISTを含む20キャラクターの既存シミュレーションを使用します。

## 起動
Node.js 22推奨（サーバー実行は18以上）。ZIPを解凍し `START_HOST.bat` を起動、または次のコマンドを実行。

```sh
npm run prepare:host
npm start
```

`http://localhost:4173`。同じWi-Fiの別端末からはホストPCのLANアドレスとポート4173を使用。PCのファイアウォールによる接続許可が必要な場合があります。3D描画用のThree.jsは元のZIPと同様に外部CDNから読み込むため、ブラウザはインターネット接続が必要です。

## 対戦
タイトルでキャラクターとルールを選択し「オンライン対戦」。ルームを作成、6桁コードで参加、またはクイック参加。2人以上で開始可能。DUELは2人、SOUL/TEAMは最大8人。CPU補充はホストが選択。iPadは軽量通信が初期設定です。同期目標は約12Hz、通常モード約20Hz（混雑時は自動で低下）。描画は60FPSを目標に解像度を自動調整（50〜85%）。実際のFPSは端末に依存します。自分の移動を視覚的に予測し、他者は補間します。サーバーが戦闘結果を決定します。

一時的な通信停止は即時敗北にしません。WebSocket切断後も180秒間セッションを保持し、同じタブから自動復帰します。試合時間は進行し、未接続中は入力が中立になります。ページを再読み込みした場合の復帰は非対応です。明示的な退出、180秒超の切断、通常の試合時間終了は別扱いです。物理的な通信遅延やサーバー停止は回避できません。

## GitHub上書き / Render
既存リポジトリ `NekoNekoKoneKo222/origami-war` に反映するには、Git for Windowsを導入・認証してから解凍フォルダの `UPDATE_GITHUB.ps1` を実行してください。現在のmainをバックアップブランチへ保存した後、通常のコミットとして更新します（force pushなし）。

Renderは **Web Service (Node)** として作成・設定してください。Static Siteではマルチプレイ用WebSocketサーバーは動きません。

- Build Command: `npm run prepare:host`
- Start Command: `npm start`
- Health Check Path: `/healthz`
- Branch: `main`

Renderが指定するPORTを自動利用し、0.0.0.0にバインドします。prebuiltのクライアントとサーバーはnpm依存関係のインストールなしで起動可能です。ソースを編集して再ビルドする場合は `npm install --include=dev` と `npm run build` を実行してください。

## テスト
Node.js 22で `npm run test:online`。2 WebSocketクライアントでルーム作成、参加、CLICK/AQUARIUM、差分状態、移動、短時間切断、復帰、退出を検証します。

実機iPadでのFPS・WAN遅延やRender本番での性能は別途検証が必要です。

## v1.2 の修正
- ブラウザ用バンドルの通信クラス二重定義を解消。ES module構文チェックをデプロイ時に実行。
- ACKによる混雑制御、状態差分の配列順序省略、キー状態間隔を20秒に延長、タイマー精度の表示用調整。
- 60Hzの戦闘シミュレーションを維持。受信時だけ移動予測を補正し、同じ古い座標への毎フレーム引き戻しを防止。
- iPadの描画負荷に応じた解像度調整、消滅した投射物のGPU資源解放、タッチHUD更新を10Hzに制限。
- 一時切断から180秒以内は同じタブで自動復帰。試合時間は進行します。
- 既存のprebuiltを対象に修正しているためフル再ビルドおよび実機iPad・Renderでの負荷測定は未実施です。

## v1.3 の更新
- 新しいPillowfort ZIPからCRUSHER・CHEMISTのキャラクター、武器、3Dモデル、UI、CPU、シミュレーションを統合。
- CHEMISTの薬品選択(red/blue/green)をWebSocketの入力検証・同期対象に追加。
- v1.2およびGitHubの再接続最適化を維持。
- ブラウザ・NodeのバンドルをTypeScriptから再生成（オフライン用CommonJSモジュールラッパー、EventEmitter3 4.0.7）。通常のnpm/esbuildによる再ビルドと完全な型チェックは未実施。
- Node.js 22のWebSocketテスト: 旧キャラ2人、新キャラ2人、CPU補充8体、CHEMIST薬品選択、同時切断復帰に成功。
- 新キャラの全攻撃・実機iPad・Render本番での動作は未検証。

新キャラのテスト（PowerShell）:
```powershell
$env:PV_CHAR_A='crusher'; $env:PV_CHAR_B='chemist'; npm run test:online
```
