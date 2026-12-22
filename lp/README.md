# 誘導サイト（lp/）

アツマルへ人を呼ぶための、独立した小さなサイトたち。

- `lp/<フォルダ>/site.json` … `{"project": "Cloudflare Pagesのプロジェクト名", "title": "サイト名", "created": "YYYY-MM-DD"}`
- `lp/<フォルダ>/public/` … 公開するファイル（index.html など）
- main に push すると `.github/workflows/lp.yml` が、変わったフォルダだけを、それぞれ別の Cloudflare Pages プロジェクトとして公開する（無ければ作る）。
- 公開後の URL は `lp/urls.json` に自動で記録される。

アプリ本体（site/）とは別に公開されるので、ここを変えてもアツマル本体には影響しない。

## あそびば（lp/matome）へ新作を足すとき

新作づくりと、あそびばの一覧への反映までを1つの作業として、ぜんぶ終わってから「完成」にする。

1. 画像が要るなら、作る前に Notion の依頼ボードでエマ（ChatGPT）に頼む（`[LP-R番号]`）。既存の表紙と同じタッチの正方形の絵にする
2. `matome/public/index.html` の `SITES` に1行足す。届いた表紙は `img/covers-*.webp` に入れて、`sheets` に `['ファイル名の末尾','作品IDを左上から横順に',一辺のマス数]` で登録する（既存の並びは動かさない。1枚だけなら `['作品ID','作品ID',1]`）。簡易アイコン（SVG）だけの状態では完成にしない
3. `matome/public/arcade.js` の `short`（一覧の紹介文。スマホで2行以内・16字まで）と、ジャンル（`make`＝つくる／`quiz`＝診断／それ以外＝ゲーム）を足す
4. 公開前に `python3 lp/_src/check_matome.py`（表紙・紹介文・og画像・favicon）と、あれば `node lp/matome/check-cards.mjs` で全作品の画像登録チェックをする（NG が0になるまで）
5. 公開後に、スマホ幅（360px・390px）で一覧の表示を確かめる
6. やったことと、まだのこと（表紙待ちなど）を Notion の誘導サイト チャンネルに書く
