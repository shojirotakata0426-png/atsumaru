// アプリの版とは別に管理。保存形式を変更するときだけ番号を上げる。
const CACHE = 'atsumaru-st2';
const MAX_FILES = 64;
const ENTRY = /^\/(?:index(?:\.html)?\/?)?$/;

self.addEventListener('install', event => {
  // 再読み込みや、起動に不要なアイコンの一括ダウンロードはしない。
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(name =>
        name !== CACHE && /^atsumaru-(?:v|lib|st)\d+$/.test(name)
      ).map(name => caches.delete(name)));
    } catch { /* 保存領域が使えない端末でも起動する */ }
    await self.clients.claim();
  })());
});

// 本体には招待情報が入ることがある。保存した本体を使わず、圏外の案内だけを返す。
// 復帰時の再読み込みはこの案内が出ている間に限る。元のURLはそのまま保つ。
function offline() {
  return new Response(`<!doctype html>
<html lang="ja"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#04050c"><title>接続を確認中 | アツマル</title>
<style>
body{margin:0;min-height:100vh;min-height:100svh;display:grid;place-items:center;
  background:#04050c;color:#f4efe6;font:1rem/1.8 system-ui,sans-serif;text-align:center}
main{padding:20px}svg{color:#ffcf5a;display:block;margin:0 auto 18px}
small{letter-spacing:.2em;font-weight:700;color:#ffcf5a}
h1{font-size:1.35rem;margin:8px 0 14px}p{color:#c2bfd0;font-size:.96rem;margin:0 0 30px}
button{background:#ffcf5a;color:#18141b;font:inherit;font-weight:bold;border:0;
  border-radius:18px;min-height:52px;padding:10px 34px;cursor:pointer}
button:focus-visible{outline:3px solid white;outline-offset:4px}
</style>
<main>
<svg width="98" height="74" viewBox="0 0 98 74" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
<circle cx="49" cy="37" r="26"/><path d="M21 39C-22 76 92 38 94 18Q94 12 72 16M35 29Q40 20 49 20"/><path d="M12 9v12M6 15h12"/>
</svg>
<small>アツマル</small>
<h1>通信がつながりません</h1>
<p>Wi-Fiや電波を確認してね。<br>通信が戻ると自動でもう一度開くよ。</p>
<button type="button" aria-live="polite">もう一度開く</button>
</main>
<script>
const button = document.querySelector('button')
let timer, check
function retry(attempt = 0) {
  clearTimeout(timer)
  if (check) check.abort()
  const current = check = new AbortController()
  button.disabled = true
  button.textContent = '通信を確認中…'
  const timeout = setTimeout(() => current.abort(), 4500)
  // 通信が復帰した直後は、まだサーバーに届かない場合がある。
  fetch('/version.json', {cache:'no-store', credentials:'omit', signal:current.signal})
    .then(async r => {
      if (!r.ok || r.redirected || !/^[0-9]+$/.test((await r.json())?.v)) throw Error('version')
      if (current === check) location.reload()
    })
    .catch(() => {
      if (current !== check) return
      if (navigator.onLine && attempt < 2) {
        timer = setTimeout(() => retry(attempt + 1), 650 * (attempt + 1))
      } else {
        button.disabled = false
        button.textContent = 'もう一度試す'
      }
    })
    .finally(() => clearTimeout(timeout))
}
button.addEventListener('click', () => retry())
addEventListener('online', () => retry())
</script></html>`, {
    status: 503,
    headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}
  });
}

// 番号付きの公開素材だけを保存。API、招待リンク、外部ライブラリ、版なし素材は
// Cache Storage に入れず、ブラウザの標準のキャッシュ制御を使う。
function publicAsset(url) {
  if (!/^\?v=[\w.-]{1,48}$/.test(url.search)) return false;
  return /^\/(?:earth(?:-[\w-]+)?|asobi|v\d+|orbit|lunafelt|brawl\/brawl|lf\/board)\.(?:js|css)$/.test(url.pathname) ||
    /^\/(?:geo|img|lf|brawl\/assets)\/[\w./-]+\.(?:webp|png|jpe?g|glb)$/.test(url.pathname) ||
    url.pathname === '/geo/world.json';
}

function canStore(res) {
  return res.status === 200 && !res.redirected &&
    !/private|no-store|no-cache/i.test(res.headers.get('cache-control')) &&
    !/cookie|authorization|\*/i.test(res.headers.get('vary')) &&
    /^(?:application\/(?:javascript|json|octet-stream)|text\/(?:javascript|css)|image\/(?:png|webp|jpeg)|model\/gltf-binary)(?:;|$)/i.test(res.headers.get('content-type'));
}

async function save(cache, req, copy) {
  await cache.put(req, copy);
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_FILES)).map(k => cache.delete(k)));
}

async function asset(event) {
  const req = event.request;
  let cache, previous;
  try {
    cache = await caches.open(CACHE);
    previous = await cache.match(req);
  } catch { /* 容量不足やプライベートモードでも通信を続ける */ }
  if (previous && req.cache === 'default') {
    const date = Date.parse(previous.headers.get('date'));
    const maxAge = /(?:^|,)\s*max-age=(\d+)/i.exec(previous.headers.get('cache-control'));
    const age = Date.now() - date;
    if (age >= 0 && age < 1000 * Math.min(86400, maxAge ? Number(maxAge[1]) : 86400)) return previous;
  }
  let res;
  try {
    res = await fetch(req);
  } catch (error) {
    if (previous && req.cache === 'default' && !/must-revalidate/i.test(previous.headers.get('cache-control'))) return previous;
    throw error;
  }
  if (cache && canStore(res)) {
    event.waitUntil(save(cache, req, res.clone()).catch(() => {}));
  } else if (cache && previous && res.ok) {
    event.waitUntil(cache.delete(req).catch(() => {}));
  }
  return res;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || /^\/api(?:\/|$)/.test(url.pathname)) return;
  if (req.mode === 'navigate') {
    const opts = ENTRY.test(url.pathname) ? {cache: 'no-cache'} : {};
    event.respondWith(fetch(req, opts).catch(offline));
    return;
  }
  if (req.cache === 'no-store' || req.cache === 'only-if-cached' ||
      req.headers.has('range') || req.headers.has('authorization') || !publicAsset(url)) return;
  event.respondWith(asset(event));
});

function notificationUrl(value) {
  try {
    const url = new URL(value || '/', self.location.href);
    if (url.origin === self.location.origin && !url.username && !url.password &&
        url.protocol === self.location.protocol) return url.href;
  } catch { /* 古い通知のリンクが壊れていたらホームへ */ }
  return self.location.origin + '/';
}

self.addEventListener('push', event => {
  let data;
  try { data = event.data?.json() || {}; }
  catch { data = {body: event.data?.text()}; }
  event.waitUntil(self.registration.showNotification(data.title || 'アツマル', {
    body: data.body || '', icon: '/icon-192.png', badge: '/favicon-96.png',
    tag: data.tag || undefined, renotify: !!data.tag, vibrate: [80, 40, 80],
    data: {url: notificationUrl(data.url)}
  }));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    for (const client of windows) {
      const url = new URL(client.url);
      if (url.origin !== self.location.origin || client.frameType === 'nested' || !ENTRY.test(url.pathname)) continue;
      // ゲーム中なら画面遷移せず、開いているタブを手前に戻す。
      try { await client.focus(); return; } catch { /* ちょうどタブが閉じられた */ }
    }
    return self.clients.openWindow(notificationUrl(event.notification.data?.url));
  })());
});
