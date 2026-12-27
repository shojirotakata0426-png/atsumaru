# ポーズモザイクの動作確認

テスト専用の図形と部屋をブラウザ内で作ります。外部リクエストをすべて差し替えるため、カメラ、実際の写真、本番への書き込みは不要です。2台の同期は、保存領域を分けた2つのブラウザ環境で確認します。サーバーの同時更新処理そのものは対象外です。

Node.js 24 環境でこのディレクトリから実行します。

```sh
npm install --no-save --no-package-lock playwright@1.62.1 pngjs@7.0.0
npx playwright install chromium webkit
node check.cjs chromium
node check.cjs webkit
node extended.cjs chromium
```

結果はブラウザ別に results/ に保存します。テスト用のブラウザを別途用意する場合は PM_BROWSER_PATH に実行ファイルを指定できます。

公開する HTML の原本は lp/_src/src/posemosaic.html です。共通部品を更新する場合は lp/ で次を実行します。専用の CSS、JS、画像は lp/posemosaic/public/ にあります。

```sh
python3 _src/build.py posemosaic
cp _src/out/posemosaic/index.html posemosaic/public/index.html
```
