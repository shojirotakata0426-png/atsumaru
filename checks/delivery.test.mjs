// Node 22+ / node --test checks/delivery.test.mjs。すべてローカルの応答を使う。
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../site/_worker.js';

const origin = 'https://example.test';
const site = file => readFileSync(new URL('../site/' + file, import.meta.url), 'utf8');
const page = url => new Response('<head></head>' + new URL(url.url || url).pathname, {
  headers: { ETag: '"demo"', 'Content-Type': 'text/html' },
});
const env = { ASSETS: { fetch: page } };
const get = (path, bindings = env, init = {}) => worker.fetch(new Request(origin + path, init), bindings);
const post = (body, headers = {}) => ({
  method: 'POST', body, duplex: 'half',
  headers: { origin, 'content-type': 'application/json; charset=utf-8', ...headers },
});
const windowInfo = { start: Date.now() - 1000, secret: crypto.randomUUID() };
const active = { ...env, EARLY: { get: async key => key === 'window' ? windowInfo : null } };
beforeEach(t => {
  t.mock.method(globalThis, 'fetch', async () => { throw Error('no network'); });
});

test('Worker と静的配信に同じ制限を設定し、同一サイト内の競馬の埋め込みを維持', async () => {
  const headers = site('_headers');
  const rules = headers.split(/^\//m).find(s => s.startsWith('*\n')).trim().split('\n').slice(1);
  const res = await get('/?from=game');
  assert.ok(rules.length >= 5);
  for (const rule of rules) {
    const [name, value] = rule.trim().split(': ');
    assert.equal(res.headers.get(name), value);
  }
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
  assert.match(res.headers.get('content-security-policy'), /frame-ancestors 'self'/);
  assert.equal(res.headers.get('referrer-policy'), 'strict-origin');
  assert.match(headers, /\/version\.json\n +Cache-Control: no-store/);
  assert.match(headers, /\/sw\.js\n +Cache-Control: no-cache/);
  assert.match(headers, /\/manifest\.webmanifest\n +Cache-Control: no-cache/);
  assert.match(headers, /\/vendor\/\*\n +Cache-Control: public, max-age=31536000, immutable/);
  assert.deepEqual(JSON.parse(site('_routes.json')).include, ['/api/*', '/', '/index*']);
});

test('通常公開の本体は再確認、本文とETagは保持。HEADと304に本文なし', async () => {
  const res = await get('/');
  assert.equal(res.status, 200);
  assert.equal(await res.text(), '<head></head>/');
  assert.match(res.headers.get('cache-control'), /must-revalidate/);
  assert.equal(res.headers.get('etag'), '"demo"');
  assert.equal((await get('/', env, { method: 'HEAD' })).body, null);
  const unchanged = await get('/', { ASSETS: { fetch: () => new Response(null, { status: 304 }) } });
  assert.equal(unchanged.status, 304);
  assert.equal(unchanged.body, null);
});

test('監視用の応答と招待期間外の状態は保存不可', async () => {
  const ping = await get('/api/ping');
  assert.deepEqual(await ping.json(), { ok: true });
  assert.equal(ping.headers.get('x-edge'), 'ping');
  assert.match(ping.headers.get('cache-control'), /no-store/);
  const inactive = await get('/api/early');
  assert.deepEqual(await inactive.json(), { active: false, ready: false });
  assert.match(inactive.headers.get('cache-control'), /no-store/);
});

test('招待期間中は未許可の全入口を案内に切り替え、期間終了後は通常表示', async () => {
  for (const path of ['/', '/index', '/index/', '/index.html', '/index.html/']) {
    const res = await get(path, active);
    assert.equal(await res.text(), '<head></head>/early');
    assert.equal(res.headers.get('x-am-access'), 'early');
    assert.match(res.headers.get('cache-control'), /private, no-store/);
    assert.equal(res.headers.get('vary'), 'Cookie');
    assert.equal(res.headers.get('etag'), null);
  }
  const after = { ...env, EARLY: { get: async () => ({ ...windowInfo, start: Date.now() - 73 * 3600000 }) } };
  assert.deepEqual(await (await get('/api/early', after)).json(), { active: false, ready: true });
  assert.equal(await (await get('/', after)).text(), '<head></head>/');
});

test('招待フォームの誤入力・容量超過・別の配信元はDBに送らない', async () => {
  for (const [body, status] of [['{', 400], ['null', 400], ['[]', 400], ['{}', 400],
    ['あ'.repeat(1201), 413], ['あ'.repeat(1650), 413], ['{"action":"status"}', 401]]) {
    const res = await get('/api/early', active, post(body));
    assert.equal(res.status, status);
    assert.match(res.headers.get('cache-control'), /no-store/);
  }
  const blocked = await get('/api/early', active, post('{}', { origin: 'https://other.test' }));
  assert.equal(blocked.status, 403);
  assert.equal(fetch.mock.callCount(), 0);
});

test('招待の日本語が分割されても読み取れ、巨大な入力は途中で打ち切る', async () => {
  const bytes = new TextEncoder().encode('{"action":"status","name":"あ"}');
  const split = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.subarray(0, bytes.length - 3));
      controller.enqueue(bytes.subarray(bytes.length - 3));
      controller.close();
    },
  });
  assert.equal((await get('/api/early', active, post(split))).status, 401);
  let stopped = false;
  const large = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(4801)); },
    cancel() { stopped = true; },
  });
  assert.equal((await get('/api/early', active, post(large))).status, 413);
  assert.equal(stopped, true);
});

test('許可済みの招待者が入場でき、応答は利用者ごとに独立', async () => {
  const id = crypto.randomUUID();
  const allowed = { ...env, EARLY: { get: async key => key === 'window' ? windowInfo : '1' } };
  fetch.mock.mockImplementation(async path => {
    if (path.endsWith('/auth/v1/user')) return Response.json({ id });
    if (path.includes('/rest/v1/profiles?')) return Response.json([{ id, handle: 'test' }]);
    throw Error('unknown request');
  });
  const login = await get('/api/early', allowed, post('{"action":"status"}', { authorization: 'Bearer ' + crypto.randomUUID() }));
  assert.deepEqual(await login.json(), { allowed: true });
  const cookie = login.headers.get('set-cookie');
  assert.match(cookie, /Secure; HttpOnly; SameSite=Lax/);
  const open = await get('/', allowed, { headers: { cookie: cookie.split(';')[0] } });
  assert.equal(open.headers.get('x-am-access'), 'open');
  assert.equal(open.headers.get('cache-control'), 'private, no-store');
  assert.equal(open.headers.get('etag'), null);
  assert.ok((await open.text()).includes('window.earlyUser="' + id + '"'));
  assert.equal(await (await get('/', allowed)).text(), '<head></head>/early');
});

test('招待情報の確認に失敗したら本体を配らず、再試行を案内', async () => {
  const down = { ...env, EARLY: { get: async () => { throw Error('internal'); } } };
  for (const path of ['/', '/api/early']) {
    const res = await get(path, down);
    assert.equal(res.status, 503);
    assert.match(res.headers.get('cache-control'), /no-store/);
    assert.equal(res.headers.get('retry-after'), '5');
    assert.doesNotMatch(await res.text(), /internal|<head>/);
  }
});

test('旧共有中継からは個別の戦況を配らず、既存クライアントが直接取得できる', async () => {
  const res = await get('/api/rpc/geo_world', env, post('{}'));
  assert.equal(res.status, 410);
  assert.equal(res.headers.has('x-edge'), false);
  assert.match(res.headers.get('cache-control'), /no-store/);
  assert.equal(fetch.mock.callCount(), 0);
  assert.equal((await get('/api/unknown')).status, 404);
});

test('画像依頼リストは成功時だけ5分保存し、取得失敗を空の一覧にしない', async () => {
  const down = await get('/api/img-requests');
  assert.equal(down.status, 503);
  assert.match(down.headers.get('cache-control'), /no-store/);
  fetch.mock.mockImplementation(async () => new Response('一覧'));
  const ok = await get('/api/img-requests');
  assert.equal(ok.status, 200);
  assert.equal(await ok.text(), '一覧');
  assert.equal(ok.headers.get('cache-control'), 'public, max-age=300');
  assert.equal(ok.headers.get('x-robots-tag'), 'noindex');
});
