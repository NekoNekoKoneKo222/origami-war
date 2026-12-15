# MYTHIC ARMS v1.2.3 — iPAD GUI ZOOM HOTFIX

既存30武器・5マップ・CPU対戦を維持したオンラインルーム実装版。

## 対戦方法
1. 2台以上の端末で同じWebサイトを開く。
2. ホストが「ルーム作成」を選択し、マップ・モード・CPU補充を決める。
3. 発行されたルームIDを参加者に伝え、参加者は「ルーム参加」から入力する。
4. 実プレイヤーが2人以上そろったらホストが対戦開始を押す。待機室でもCPU補充の変更が可能。

CPU補充OFF: 実プレイヤーのみ。ON: 各モードの上限までCPUを追加。3対3は6枠、デュエルは2枠、バトルロイヤルは10枠。チームは交互に割り当てる。奇数参加のOFFでは人数差1になる。練習場はローカル専用。対戦中の離脱者を新規CPUに置換しない。通信切断中は入力を停止し、同じページのEventSourceが自動再接続を試みる。ページ再読み込み後の再入室は未対応。

## 起動（Node.js 18以上）

```
npm install
npm run build
npm start
```

http://localhost:4173 を開く。ZIPのdistにはローカルでTypeScriptを変換したブラウザ版も付属（Three.jsをCDNから読み込む）。npm run buildで通常のesbuildバンドルに置き換わる。Nodeサーバーが必須。GitHub Pages/Render Static Siteだけではオンライン対戦不可。

## Render（Web Service）
- Runtime: Node
- Branch: main
- Build Command: `npm install && npm run build`
- Start Command: `npm start`（旧 `node pv-host.cjs` も互換対応）
- Health Check Path: `/`
- Port: RenderのPORTを使用

無料インスタンスの起動待ち、回線遅延、同時試合数による負荷は残り得る。現在は単一インスタンスのメモリにルームを保持し、再起動時はルームが消える。複数インスタンスへの分散同期は未対応。

## 通信
Node.jsサーバーが30Hzで共有CombatSimを実行。ブラウザは20Hz目安のHTTP入力送信と15Hz目安のSSE状態受信を使用し、座標を滑らかに補間。HP・攻撃・勝敗はサーバーで決定。WebSocketへの全面移行、クライアント予測、実端末でのPing/FPS測定は未実施。CPU試合は従来のローカル処理を使用。

## 確認
`npm run test:online` で2クライアントのHTTP/SSE接続と人数・入力同期・CPU補充設定をテスト。ローカル環境にはThree.js/esbuildの依存パッケージがなく、フル型チェック・本番バンドル・ブラウザ実機テストは未実施。Renderで通常ビルドを実行して確認すること。

## GitHub反映
添付ZIPを解凍後、`UPDATE_GITHUB.bat` を実行する。Git for WindowsとGitHubへの書き込み認証が必要。指定リポジトリを一時フォルダにcloneし、旧mainのバックアップブランチを作成してからプロジェクトファイルを入れ替え、通常のコミットでpushする。強制pushはしない。GitHubの他のブランチは変更しない。

## v1.2.3 iPad GUI拡大対策
タイトル・武器選択・待機室・設定・戦闘HUDに共通のtouch-actionを適用。連続タップの拡大ジェスチャーを抑止し、必要なクリックは1回だけ再現する。入力欄・セレクト・スライダー・縦スクロール・戦闘マルチタッチを維持。ルームID入力欄のフォーカス時拡大対策も追加。`npm run test:touch` でイベント単体テスト。iPad Safari実機の確認は別途必要。
