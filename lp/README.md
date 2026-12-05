# 誘導サイト（lp/）

アツマルへ人を呼ぶための、独立した小さなサイトたち。

- `lp/<フォルダ>/site.json` … `{"project": "Cloudflare Pagesのプロジェクト名", "title": "サイト名", "created": "YYYY-MM-DD"}`
- `lp/<フォルダ>/public/` … 公開するファイル（index.html など）
- main に push すると `.github/workflows/lp.yml` が、変わったフォルダだけを、それぞれ別の Cloudflare Pages プロジェクトとして公開する（無ければ作る）。
- 公開後の URL は `lp/urls.json` に自動で記録される。

アプリ本体（site/）とは別に公開されるので、ここを変えてもアツマル本体には影響しない。
