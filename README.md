# ANYTHING — SECRET RULE BATTLE

2D横視点・1対1の秘密条件アクション対戦。Python/aiohttp + Canvas + WebSocket。

## Windows：Geminiと起動
1. Python 3.10以上とTailscaleをインストール。Tailscaleにログインする。
2. https://aistudio.google.com/apikey でGemini APIキーを取得。
3. `setup_gemini.bat` を実行してキーを貼り付け、Enter。入力は表示されません。利用可能なFlashモデル一覧から番号を選択（Enterで1番）。実際の生成テストが成功すると `private_config.json` が生成される。
4. `start.bat` を起動し http://127.0.0.1:3031/ANYTHING/ を開く。初回だけ依存パッケージをインストールする。サーバー画面の Friend access code を参加パスコード欄に入力する。
5. オンラインルームを作成するかCPU練習を選択。友達はパスコードとルームコードで参加する。

Geminiの利用状況・権限によってはモデルの一覧取得や生成に失敗することがあります。HTTP 400/401/403はキーの種類・権限やプロジェクト設定、404はモデル、429は利用上限を確認してください。設定をやり直すときは `setup_gemini.bat` を再実行し、サーバーを再起動。API未設定でもローカル手動作成モードは利用可能です。旧 ai_config.bat は start.bat から読み込まなくなりました。

`private_config.json` はAPIキーと友達用パスコードを含むため共有禁止です。友達に渡すのはパスコードとURLとルームコードだけです。キーはサーバーのみ使用し、入力文章はGeminiに送信されます。作成ターンごと5回、6秒間隔、同時3件、全体1時間60回のAI生成上限があります。Google側の利用上限・料金も確認してください。共有パスコードを知る人はAIを使えるので、信頼できる友達だけに渡してください。

## ルール
- 初手はランダム（CPU練習では人間）。先攻が技を1つ作成し、そのターンは先攻だけが使用可能。次ターンで相手に自動共有し、作成権を交代。以後はすべての過去技が両者に共有される。
- 先に10勝した側の勝利。KOまたは35秒終了時の残HP差で1勝。HP同点の場合は同じ技のまま再戦。決着ラウンドは最大19回、引き分け再戦は別。
- 秘密条件は制作者にのみ送信される。相手は技名、効果、コスト、クールダウンを見られるが、条件と達成状況は見られない。
- 全員に通常攻撃を付与。ラウンド開始時にHP、EP、カウントをリセット。技は試合内で保持。
- 技の効果は1～2個、条件は1～3個のAND。威力予算は合計100%以下、ダメージ最大24/100HP。回復最大12、防御最大18。0ダメージや何も起きない技も作れる。AIの回答も同じ検証を通す。即死・無敵・任意コード実行・無限ループなどは非対応。ゲーム内に用意した効果/条件の組み合わせのみ。
- EP自動回復、個別クールダウン2～6秒、全技共有クールダウン0.65秒（不発時も）。
- PC: A/D または矢印、W/Spaceでジャンプ、Jで通常攻撃、1～9/0で最初の10技。すべての技はボタンから使用可能。タッチ操作あり。

## Tailscale Funnelで公開
1. `start.bat` が動作した状態で、`publish_funnel.bat` を実行。必要に応じて管理者として実行し、Tailscaleの承認画面を完了する。
2. 表示されたHTTPSのホスト名に `/ANYTHING/` を付けたURLを共有。末尾スラッシュ推奨。友達側のTailscale導入は不要。
3. 公開停止は `stop_funnel.bat`。このゲームのパスのみ解除する。他のゲームのFunnel設定はリセットしない。

手動コマンド：`tailscale funnel --bg --https=443 --set-path=/ANYTHING http://127.0.0.1:3031`。公開はインターネット全体から到達可能なのでパスコードを必須にしている。公開BATはGeminiとパスコードが有効なサーバーの起動を確認する。サーバーはループバックのみ待受け。Funnelの既存設定・接続状態によってはエラーになる。`tailscale status` と `tailscale funnel status` で確認する。ルートと /ANYTHING/ 双方のHTTP・WebSocket経路に対応する。Funnel実機では未確認。

## 負荷対策・制限
サーバー30Hz、状態配信15Hz、入力20Hz＋操作変更、クライアント補間と自身の移動の短い予測、背景事前描画、飛び道具20個、演出45個の上限。AI呼び出しは技作成中のみで、対戦中は行わない。ネットワーク・実機による遅延はなくせません。iPad Safari・Tailscale実環境・実AI APIの接続は未検証です。部屋・試合はメモリ管理で再起動すると消えます。切断時は戦闘を一時停止し120秒以内なら再接続可能。アカウント・ランキングは未実装。

## 自動テスト
`python -m unittest -v test_game test_gemini_funnel` （aiohttp導入後）。強技拒否・威力0・条件発動・クールダウン・10勝・WebSocket2クライアントの技共有と秘密非公開を確認。

## GitHub / Render 公開
このリポジトリにはゲームのソースコードを含みます。GitHub PagesだけではPython/WebSocketサーバーを動かせません。RenderのWeb Service（Python、無料プラン）では、ビルド `pip install -r requirements.txt && python -m unittest -v test_game test_gemini_funnel`、起動 `python server.py`、環境変数 `HOST=0.0.0.0`、ヘルスチェック `/healthz` を設定してください。ポートはRenderの `PORT` を使用します。

Geminiを使用する場合はRenderのEnvironmentに `GEMINI_API_KEY`、`GEMINI_MODEL`（実際に利用できるモデルID）、`ACCESS_CODE`（友達用パスコード）を設定してください。キーをGitHubに入れないでください。未設定なら手動技作成モードが利用できます。従来のNode環境向けにLinux用npm互換コマンドも同梱しています（Python 3とvenvが必要）。既存サービスの実際のビルド・デプロイは別途確認が必要です。
