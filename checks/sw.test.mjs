import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = path => readFileSync(new URL('../site/' + path, import.meta.url), 'utf8');
const source = read('sw.js');
const origin = 'https://test.invalid';
const absolute = path => new URL(path, origin).href;
const asset = '/earth.js?v=283-forge-pins';

function harness() {
  const listeners = {}, calls = [], records = new Map(), deleted = [], notifications = [], opened = [];
  const cache = {
    async match(req) { return records.get(req.url)?.clone(); },
    async put(req, response) { records.set(req.url, response); },
    async keys() { return [...records.keys()].map(url => new Request(url)); },
    async delete(req) { return records.delete(req.url); }
  };
  const caches = {
    async open() { return cache; },
    async keys() { return ['atsumaru-st1','atsumaru-st2','atsumaru-lib1','atsumaru-v281','atsumaru-art','other']; },
    async delete(name) { deleted.push(name); }
  };
  const self = {
    location: new URL('/sw.js', origin),
    addEventListener(type, cb) { listeners[type] = cb; },
    async skipWaiting() { self.installed = true; },
    clients: {
      async claim() { self.claimed = true; },
      async matchAll() { return []; },
      async openWindow(url) { opened.push(url); }
    },
    registration: {async showNotification(title, options) { notifications.push({title, options}); }},
    network: () => new Response('asset', {headers: {date: new Date().toUTCString(),'content-type':'application/javascript'}})
  };
  async function dispatch(type, props = {}) {
    const pending = [];
    let response;
    listeners[type]({
      ...props,
      waitUntil(promise) { pending.push(promise); },
      respondWith(r) { response = r; }
    });
    const result = await response;
    await Promise.all(pending);
    return result;
  }
  async function get(path, options = {}) {
    return dispatch('fetch', {request: {
      url: absolute(path), method: 'GET', cache: 'default', mode: 'cors',
      ...options, headers: new Headers(options.headers)
    }});
  }
  runInNewContext(source, {self, caches, URL, Response, async fetch(req, options) {
    calls.push({req, options});
    return self.network(req, options);
  }});
  return {get, dispatch, calls, cache, caches, records, deleted, notifications, opened, self};
}

test('ホームのURLとアプリIDが一致し、旧版のアツマル専用キャッシュだけを更新する', async () => {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.id, '/');
  assert.equal(manifest.start_url, '/');
  const h = harness();
  await h.dispatch('install');
  await h.dispatch('activate');
  assert.deepEqual(h.deleted, ['atsumaru-st1','atsumaru-lib1','atsumaru-v281']);
  assert.ok(h.self.installed && h.self.claimed);
  assert.equal(h.calls.length, 0);
});

test('API、認証、個人データ、外部サイトや版なしのリクエストには介入しない', async () => {
  const h = harness();
  for (const path of ['/api/early','/api/rpc/example.js?v=10','/version.json?t=1','/profile.json?v=3',
      '/geo/img/manifest.json','/earth.js','/earth.js?dev=1','/earth.js?v=1&name=abc','/sw.js?v=10',
      '/img/map.png?key=abc','https://cdn.example.net/earth.js?v=4','https://example.supabase.co/rest/v1/']) {
    assert.equal(await h.get(path), undefined, path);
  }
  for (const options of [{method:'POST'}, {headers:{authorization:'example'}},
      {headers:{range:'bytes=0-10'}}, {cache:'no-store'}, {cache:'only-if-cached'}]) {
    assert.equal(await h.get(asset, options), undefined);
  }
  assert.equal(h.calls.length, 0);
  assert.equal(h.records.size, 0);
});

test('招待やアクセス制限つきの本体は毎回取得し、圏外なら再接続用の画面だけを返す', async () => {
  const h = harness();
  h.self.network = () => new Response('pending', {status:403});
  for (const url of ['/?invite=example', '/index.html', '/index/']) {
    assert.equal((await h.get(url, {mode:'navigate'})).status, 403);
    assert.equal(h.calls.at(-1).options.cache, 'no-cache');
  }
  h.self.network = () => { throw new TypeError('offline'); };
  const r = await h.get('/?invite=example', {mode:'navigate'});
  assert.equal(r.status, 503);
  assert.equal(r.headers.get('cache-control'), 'no-store');
  const page = await r.text();
  assert.match(page, /もう一度開く/);
  assert.match(page, /addEventListener\('online'/);
  assert.doesNotMatch(page, /example|pending/);
  assert.equal(h.records.size, 0);
});

test('版番号別に公開素材を保存し、容量超過時は古いものから捨てる', async () => {
  const h = harness();
  for (let i = 0; i < 64; i++) h.records.set(absolute('/earth.js?v=' + i), new Response('old'));
  assert.equal(await (await h.get(asset)).text(), 'asset');
  assert.equal(h.records.size, 64);
  assert.ok(!h.records.has(absolute('/earth.js?v=0')));
  assert.equal(await (await h.get(asset)).text(), 'asset');
  assert.equal(h.calls.length, 1);
  await h.get(asset, {cache:'reload'});
  await h.get('/earth.js?v=changed');
  assert.equal(h.calls.length, 3);
});

test('通信の復帰直後に一度失敗しても、確認が通るまで再読み込みしない', async () => {
  const h = harness();
  h.self.network = () => { throw new TypeError('offline'); };
  const r = await h.get('/?from=invite', {mode:'navigate'});
  const script = (await r.text()).match(/<script>([\s\S]+?)<\/script>/)[1];
  let reloads = 0, checks = 0;
  const scheduled = new Map();
  const listeners = {}, navigator = {onLine:false};
  const button = {addEventListener(type, callback) { listeners[type] = callback; }};
  runInNewContext(script, {
    AbortController, navigator, document:{querySelector:() => button},
    location:{reload() { reloads++; }},
    addEventListener: button.addEventListener,
    setTimeout(cb, ms) { scheduled.set(ms, cb); return ms; },
    clearTimeout(id) { scheduled.delete(id); },
    async fetch(path, opts) {
      assert.equal(path, '/version.json');
      assert.equal(opts.credentials, 'omit');
      assert.equal(opts.cache, 'no-store');
      if (++checks === 1) throw new TypeError('offline');
      if (checks === 2) return new Response('{"v":287}',{status:503});
      if (checks === 3) return new Response('<html>Wi-Fi</html>');
      return new Response('{"v":"287"}');
    }
  });
  const settle = () => new Promise(resolve => setImmediate(resolve));
  listeners.click();
  await settle();
  assert.equal(button.disabled, false);
  assert.equal(scheduled.size, 0);
  navigator.onLine = true;
  listeners.online();
  await settle();
  assert.equal(reloads, 0);
  assert.equal(scheduled.size, 1);
  [...scheduled.values()][0]();
  await settle();
  assert.equal(checks, 3);
  assert.equal(reloads, 0);
  [...scheduled.values()][0]();
  await settle();
  assert.equal(checks, 4);
  assert.equal(reloads, 1);
  assert.equal(scheduled.size, 0);
});

test('以前の応答が期限切れなら取り直し、非公開に変わった場合は保存分を削除する', async () => {
  const h = harness();
  h.records.set(absolute(asset), new Response('old', {headers:{date:new Date(0).toUTCString()}}));
  h.self.network = () => new Response('new', {headers:{'cache-control':'private, no-store'}});
  assert.equal(await (await h.get(asset)).text(), 'new');
  assert.equal(h.records.size, 0);
  for (const headers of [{'cache-control':'no-cache'}, {vary:'Cookie'}, {vary:'Authorization'},
      {'content-type':'text/html'}, {'cache-control':'no-store'}]) {
    h.self.network = () => new Response('skip', {headers:{'content-type':'text/javascript', ...headers}});
    await h.get(asset);
    assert.equal(h.records.size, 0);
  }
});

test('オフライン時の公開素材の再利用は、再検証を要求していない場合に限る', async () => {
  const h = harness();
  h.self.network = () => { throw new TypeError('offline'); };
  h.records.set(absolute(asset), new Response('old', {headers:{date:new Date(0).toUTCString()}}));
  assert.equal(await (await h.get(asset)).text(), 'old');
  await assert.rejects(h.get(asset, {cache:'reload'}), /offline/);
  h.records.set(absolute(asset), new Response('old', {headers:{
    date:new Date().toUTCString(), 'cache-control':'public, max-age=0, must-revalidate'
  }}));
  await assert.rejects(h.get(asset), /offline/);
});

test('保存領域の利用失敗が、起動やゲーム素材の受信を妨げない', async () => {
  const h = harness();
  h.caches.keys = h.cache.put = async () => { throw new Error('unavailable'); };
  await h.dispatch('activate');
  assert.ok(h.self.claimed);
  assert.equal(await (await h.get(asset)).text(), 'asset');
  h.caches.open = h.cache.put;
  assert.equal(await (await h.get(asset)).text(), 'asset');
});

test('プッシュ通知は既存タブの進行を保ち、外部URLや壊れた通知はホームへ戻す', async () => {
  const h = harness();
  await h.dispatch('push', {data:{json:()=>({title:'招待',body:'参加',url:'/?from=push',tag:'invite'})}});
  const {title, options} = h.notifications[0];
  assert.equal(title, '招待');
  assert.equal(options.data.url, absolute('/?from=push'));
  assert.equal(options.tag, 'invite');
  assert.equal(options.renotify, true);
  await h.dispatch('push', {data:{json:()=>null}});
  assert.equal(h.notifications[1].title, 'アツマル');
  let focused = false;
  const click = url => h.dispatch('notificationclick', {notification:{close(){}, data:{url}}});
  h.self.clients.matchAll = async () => [
    {url: absolute('/TurfRide.html'), frameType:'nested', focus(){assert.fail();}},
    {url: absolute('/?playing=1'), async focus(){ focused = true; }}
  ];
  await click(options.data.url);
  assert.ok(focused);
  assert.deepEqual(h.opened, []);
  h.self.clients.matchAll = async () => [];
  for (const url of ['//other.invalid','https://[', 'javascript:void(0)', options.data.url]) await click(url);
  assert.deepEqual(h.opened, [absolute('/'),absolute('/'),absolute('/'),options.data.url]);
});
