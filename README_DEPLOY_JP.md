# 指定リポジトリへの上書き

今回の更新先は https://github.com/NekoNekoKoneKo222/origami-war (main) です。Windowsでは UPDATE_GITHUB.bat を使用し、YESと入力して実行します。元のmainはバックアップブランチに残ります。Renderは既存サービスを利用する場合、同じGitHub接続のままビルド設定と SV_MASTERY_SECRET を確認してください。GITHUB_UPDATE_JP.txt に詳細があります。

---

以下は任意の別リポジトリを新規作成する場合の手順です。自動更新BATは指定済みの上書き先にのみ対応します。

# SOULVERSE BATTLE 独立公開手順

1. GitHubで新規リポジトリを作成（例: soulverse-battle）。
   PHANTOM VESSELに使用中のリポジトリは使用しない。
2. ZIPを展開したフォルダでGitを初期化し、作成した新規リポジトリにpush。
   既存のPHANTOM VESSELのremoteを指定しないように確認する。
3. Renderで新しいWeb Serviceを追加、上記新規リポジトリを接続。
   render.yamlも同梱。
   - Name: soulverse-battle（既存サービスと重複しない名称）
   - Runtime: Node
   - Build Command: npm run prepare:host
   - Start Command: npm start
   - Health Check Path: /healthz
   - Node.js: 22以上
4. RenderのEnvironmentにSV_MASTERY_SECRETを32文字以上のランダムな秘密値で設定。
   同じ値を維持すること。公開リポジトリに秘密値を書かない。
5. 公開URLを開き、タイトル画面でONLINEから2人以上でルームを作成・参加。

ローカル起動はポート4180。Renderは環境変数PORTを自動使用。
GitHub/Renderへの実公開は行っていません。
