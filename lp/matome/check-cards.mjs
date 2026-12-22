// 新作を追加したらリポジトリのルートで node lp/matome/check-cards.mjs
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
const read = path => readFileSync(new URL('./public/' + path, import.meta.url))
const html = read('index.html').toString()
const js = read('arcade.js').toString()
const sites = html.match(/const SITES\s*=\s*\[([\s\S]*?)\];/)?.[1] || ''
const ids = new Map()
for (const [,id,name] of sites.matchAll(/\[\s*['"]([\w-]+)['"]\s*,\s*['"]([^'"]+)['"]/g)) {
  assert(!ids.has(id), '作品IDが重複 ' + id)
  ids.set(id,name)
}
assert(ids.size && ids.size === (sites.match(/https:\/\//g) || []).length, 'SITES の作品数とURL数を確認')
const covers = new Set()
const sheets = html.match(/const sheets\s*=\s*\[([\s\S]*?)\n\]/)?.[1] || ''
for (const [,file,keys,n] of sheets.matchAll(/\[\s*['"]([\w-]+)['"]\s*,\s*['"]([\w\s-]+)['"]\s*,\s*(\d+)\s*\]/g)) {
  const data = read('img/covers-' + file + '.webp')
  assert.equal(data.toString('ascii',8,12),'WEBP',file)
  const group = keys.split(' ')
  assert(group.length <= n*n, '表紙の枠が不足 ' + file)
  for (const key of group) {
    assert(ids.has(key), '未登録の作品ID ' + key)
    assert(!covers.has(key), '表紙が重複 ' + key)
    covers.add(key)
  }
}
const short = js.match(/const short\s*=\s*\{([\s\S]*?)\n\}/)?.[1] || ''
const captions = new Set(Array.from(short.matchAll(/(?:^|,)\s*['"]?([\w-]+)['"]?\s*:\s*['"][^'"\n]+['"]/g), m=>m[1]))
for (const [id,name] of ids) {
  if (!covers.has(id) || !captions.has(id)) {
    console.error(name, id, covers.has(id)?'':'表紙なし', captions.has(id)?'':'短い紹介文なし')
    process.exitCode = 1
  }
}
if (!process.exitCode) console.log(ids.size + '作品の表紙登録と短い紹介文を確認')
