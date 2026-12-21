// Node 22+。配信予定のファイルを実行せず、構文・静的参照・公開設定を検査する。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, lstatSync } from 'node:fs';
import { join, relative } from 'node:path';
import { Script } from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const site = join(root, 'site');
const read = file => readFileSync(file, 'utf8');
const json = file => JSON.parse(read(file));
const scope = process.env.RELEASE_SCOPE || 'all';
assert.ok(['all', 'site', 'lp'].includes(scope));
const display = file => relative(root, file);
const attribute = (attrs, name) =>
  new RegExp('(?:^|\\s)' + name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i')
    .exec(attrs)?.slice(1).find(v => v !== undefined);

function checkLink(folder, file, ref) {
  if (!ref || ref.startsWith('#')) return;
  const base = new URL('https://site.invalid/' + relative(folder, file));
  const url = new URL(ref, base);
  if (url.origin !== base.origin) return;
  const path = decodeURIComponent(url.pathname);
  assert.ok(!path.includes('..' + '/'), display(file));
  const dest = join(folder, path);
  assert.ok(lstatSync(dest, { throwIfNoEntry: false })?.isFile(),
    display(file) + ' から参照したファイルがありません: ' + path);
}

function checkScript(folder, file, js, module = false, lineOffset = 0) {
  if (module) {
    // SourceTextModule は起動フラグが必要なため、構文検査専用の子プロセスを使う。
    execFileSync(process.execPath, ['--input-type=module', '--check'], { input: js });
  } else {
    new Script(js, { filename: display(file), lineOffset });
  }
  // 静的 import と文字列リテラルを使う import() だけを対象にする。
  for (const [, ref] of js.matchAll(/\bimport\s*(?:\(\s*|[^;'"\n]*?\bfrom\s*)?["']([./][^'"\n]+)["']/g)) {
    checkLink(folder, file, ref);
  }
}

function checkHtml(folder, file) {
  const html = read(file);
  // script 本文のテンプレート内にある画像タグは、実行時の値なので除外する。
  const markup = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (_, attrs, js, pos) => {
    const src = attribute(attrs, 'src');
    const type = attribute(attrs, 'type') || 'text/javascript';
    if (src) checkLink(folder, file, src);
    else if (type.endsWith('json')) JSON.parse(js);
    else if (type === 'module' || /javascript|ecmascript/i.test(type)) {
      checkScript(folder, file, js, type === 'module', html.slice(0, pos).split('\n').length - 1);
    }
    return '';
  });
  for (const [, tag, attrs] of markup.matchAll(/<(link|img|source)\b([^>]+)>/gi)) {
    if (tag.toLowerCase() !== 'link') checkLink(folder, file, attribute(attrs, 'src'));
    else if (/^(?:stylesheet|icon|apple-touch-icon|manifest|preload|modulepreload)$/i.test(attribute(attrs, 'rel'))) {
      checkLink(folder, file, attribute(attrs, 'href'));
    }
  }
}

function checkTree(folder) {
  assert.ok(lstatSync(folder).isDirectory());
  assert.ok(lstatSync(join(folder, 'index.html')).isFile());
  for (const name of readdirSync(folder, { recursive: true })) {
    const file = join(folder, name);
    const stat = lstatSync(file);
    if (stat.isDirectory()) continue;
    assert.ok(stat.isFile(), '通常ファイル以外は配信できません: ' + display(file));
    assert.ok(stat.size <= 25 * 1024 * 1024, '単体で25MiBを超えています: ' + display(file));
    try {
      if (name.endsWith('.html')) checkHtml(folder, file);
      if (/\.m?js$/.test(name)) {
        const js = read(file);
        const module = name.endsWith('.mjs') || /^\s*(?:export\s|import\s*[{*'"])/m.test(js);
        checkScript(folder, file, js, module);
      }
      if (/\.(?:json|webmanifest)$/.test(name)) json(file);
    } catch (err) {
      throw new Error(display(file) + ': ' + err.message.slice(0, 400), { cause: err });
    }
  }
}

if (scope !== 'lp') {
  test('本体の配信ファイル・JS構文・静的参照', () => checkTree(site));
  test('アプリの版・エラー報告の版・公開版が一致', () => {
    const { v } = json(join(site, 'version.json'));
    assert.match(v, /^\d+$/);
    const html = read(join(site, 'index.html'));
    assert.equal(html.match(/\bUPD\s*=\s*\{\s*v:\s*['"](\d+)['"]/)?.[1], v);
    assert.equal(html.match(/atsumaru@v(\d+)/)?.[1], v);
  });
  test('PWAの起動先とアイコンの実寸', () => {
    const file = join(site, 'manifest.webmanifest');
    const manifest = json(file);
    assert.equal(manifest.start_url, '/');
    assert.equal(manifest.scope, '/');
    assert.ok(lstatSync(join(site, 'sw.js')).isFile());
    for (const width of [192, 512]) {
      assert.ok(manifest.icons.some(icon => icon.sizes === width + 'x' + width));
    }
    for (const icon of manifest.icons) {
      checkLink(site, file, icon.src);
      if (icon.type !== 'image/png') continue;
      const bytes = readFileSync(join(site, icon.src));
      assert.equal(bytes.toString('hex', 0, 8), '89504e470d0a1a0a');
      assert.equal(bytes.readUInt32BE(16) + 'x' + bytes.readUInt32BE(20), icon.sizes, icon.src);
    }
  });
}

if (scope !== 'site') {
  test('仲間サイトの公開先・重複・構文・静的参照', () => {
    const projects = new Set(['atsumaru']);
    const lp = join(root, 'lp');
    json(join(lp, 'urls.json'));
    for (const dir of readdirSync(lp, { withFileTypes: true })) {
      assert.ok(!dir.isSymbolicLink(), dir.name);
      if (!dir.isDirectory() || dir.name.startsWith('_')) continue;
      assert.match(dir.name, /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/);
      const folder = join(lp, dir.name);
      const { project } = json(join(folder, 'site.json'));
      assert.match(project, /^[a-z0-9][a-z0-9-]*$/);
      assert.ok(!projects.has(project), '公開先が重複しています: ' + project);
      projects.add(project);
      checkTree(join(folder, 'public'));
    }
  });
}
