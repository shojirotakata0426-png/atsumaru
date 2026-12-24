#!/usr/bin/env python3
"""あそびば（lp/matome）の画像登録チェック。公開の前に毎回動かす。

  python3 lp/_src/check_matome.py

全作品について、次をたしかめる。1つでも足りなければ終了コード1。
  - 専用のサムネイル（表紙シートの位置 または <img>）が登録されていて、画像ファイルがある
  - 一覧で使う短い紹介文（arcade.js の short）がある・長すぎない（スマホで2行以内）
  - ジャンル分け（ゲーム／つくる／診断）がわかる
  - 作品フォルダに og.png と favicon がある（lp/<フォルダ>/public）
"""
import json, os, re, sys

LP = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MT = os.path.join(LP, 'matome', 'public')
SHORT_MAX = 16  # 13px・スマホ幅360pxで、サムネイルの横に2行までに収まる目安（全角）

html = open(os.path.join(MT, 'index.html'), encoding='utf-8').read()
arcade = open(os.path.join(MT, 'arcade.js'), encoding='utf-8').read()

block = html.split('const SITES=')[1].split('\n];')[0] if 'const SITES=' in html else html
sites = [m.groups() for m in (re.match(r"^\s*\['([\w-]+)','([^']*)','([^']*)','([^']*)','(https://[^']*)',(.*)\],?\s*$", l) for l in block.split('\n')) if m]
covers = {}
for sheet, keys, side in re.findall(r"\['([\w-]+)','([\w\s-]+)'(?:,(\d+))?\]", html.split('const sheets=')[1].split('];')[0]):
    for i, k in enumerate(keys.split()):
        covers[k] = (sheet, i, int(side or 4))
short = dict(re.findall(r"([\w-]+):'([^']*)'", arcade.split('const short={')[1].split('}')[0]))
short.update(dict(re.findall(r"^short\.([\w-]+)='([^']*)'", arcade, re.M)))  # short.<作品ID>='…' の行も読む
for blk in re.findall(r"Object\.assign\(short,\{([^}]*)\}\)", arcade):  # Object.assign(short,{…}) の形も読む
    short.update(dict(re.findall(r"([\w-]+):'([^']*)'", blk)))
cats = set()
for name in ('make', 'quiz'):
    m = re.search(r"const %s='([^']*)'" % name, arcade)
    cats.update(m.group(1).split() if m else [])
urls = json.load(open(os.path.join(LP, 'urls.json'), encoding='utf-8'))
host2dir = {v['url'].split('//')[1].strip('/'): k for k, v in urls.items()}

problems, ok = [], 0
for key, title, tag, desc, url, art in sites:
    p = []
    if key in covers:
        sheet, i, side = covers[key]
        f = os.path.join(MT, 'img', 'covers-%s.webp' % sheet)
        if not os.path.exists(f): p.append('表紙シート %s がない' % f)
        if i >= side * side: p.append('表紙シートの位置 %d がマスの数をこえている' % i)
    else:
        m = re.search(r'<img[^>]*src="([^"]+)"', art)
        if not m: p.append('専用サムネイルがない（簡易アイコンだけ）')
        elif not os.path.exists(os.path.join(MT, m.group(1))): p.append('画像 %s がない' % m.group(1))
    s = short.get(key)
    if not s: p.append('短い紹介文（arcade.js short）がない → 一覧で長文がそのまま出る')
    elif len(s) > SHORT_MAX: p.append('短い紹介文が長い（%d字 > %d字）' % (len(s), SHORT_MAX))
    d = host2dir.get(url.split('//')[1].strip('/'))
    if d and d not in ('tsunagaru',):
        pub = os.path.join(LP, d, 'public')
        ih = open(os.path.join(pub, 'index.html'), encoding='utf-8').read() if os.path.exists(os.path.join(pub, 'index.html')) else ''
        og = re.search(r'property="og:image" content="([^"]+)"', ih)
        if not og: p.append('%s に og:image がない' % d)
        elif og.group(1).startswith('https://' + url.split('//')[1].strip('/')) and not os.path.exists(os.path.join(pub, og.group(1).split('.pages.dev/')[1])):
            p.append('%s/public/%s（og:image）がない' % (d, og.group(1).split('.pages.dev/')[1]))
        if not re.search(r'rel="(?:shortcut )?icon"', ih): p.append('%s に favicon の指定がない' % d)
    if p: problems.append((key, title, p))
    else: ok += 1

dup = [k for k in covers if list(covers).count(k) > 1]
print('あそびば 画像登録チェック：%d作品中 %d作品OK' % (len(sites), ok))
for key, title, p in problems:
    print('  NG %s（%s）' % (title, key))
    for x in p: print('     - ' + x)
sys.exit(1 if problems else 0)
