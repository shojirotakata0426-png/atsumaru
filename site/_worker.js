// アツマル Cloudflare 中継：みんな共通のデータを数秒だけためて、まとめて配る（DBの負担を減らす）
const SB = 'https://xzofibxlfescszjhrjyd.supabase.co';
const KEY = 'sb_publishable_cYyr1WV1gKj2rJiH7pp_5A_0Azg4lpl';
// 関数名 → ためておく秒数（ログイン中の人に関係なく、全員に同じ結果を返す関数だけ）
const ALLOW = { geo_world: 3 };
const mem = new Map();
const inflight = new Map();

function out(v, how) {
  return new Response(v.body, {
    status: v.status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-edge': how,
      'x-age': String(Math.max(0, Date.now() - v.t)),
    },
  });
}

async function edge(req, fn, ctx) {
  const ttl = ALLOW[fn];
  if (!ttl) return new Response('{"message":"not allowed"}', { status: 404, headers: { 'x-edge': 'deny' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'x-edge': 'opt' } });
  const body = req.method === 'POST' ? await req.text() : '{}';
  if (body.length > 400) return new Response('{"message":"too big"}', { status: 400, headers: { 'x-edge': 'deny' } });
  const key = fn + '|' + body;
  const now = Date.now();
  const c = mem.get(key);
  if (c && now - c.t < ttl * 1000) return out(c, 'mem');
  const ck = new Request('https://edge.atsumaru.cache/' + encodeURIComponent(key));
  try {
    const hit = await caches.default.match(ck);
    if (hit) {
      const t = +hit.headers.get('x-t') || now;
      if (now - t < ttl * 1000) {
        const v = { t, body: await hit.text(), status: 200 };
        mem.set(key, v);
        return out(v, 'cache');
      }
    }
  } catch (e) {}
  let p = inflight.get(key);
  const shared = !!p;
  if (!p) {
    p = (async () => {
      const r = await fetch(SB + '/rest/v1/rpc/' + fn, {
        method: 'POST',
        headers: { apikey: KEY, 'content-type': 'application/json', accept: 'application/json' },
        body,
      });
      return { t: Date.now(), body: await r.text(), status: r.status };
    })();
    inflight.set(key, p);
    p.finally(() => inflight.delete(key)).catch(() => {});
  }
  let v;
  try {
    v = await p;
  } catch (e) {
    if (c) return out(c, 'stale');
    return new Response('{"message":"upstream fetch failed"}', { status: 503, headers: { 'x-edge': 'err' } });
  }
  if (v.status === 200) {
    if (!shared) {
      if (mem.size > 300) mem.clear();
      mem.set(key, v);
      try {
        ctx.waitUntil(caches.default.put(ck, new Response(v.body, { headers: { 'content-type': 'application/json', 'cache-control': 'max-age=' + ttl, 'x-t': String(v.t) } })));
      } catch (e) {}
    }
    return out(v, shared ? 'join' : 'miss');
  }
  // DBが混んでいて失敗したときは、少し古くても前の結果を返す（30秒以内）
  if (c && now - c.t < 30000) return out(c, 'stale');
  return out(v, 'fail');
}

export default {
  async fetch(req, env, ctx) {
    const u = new URL(req.url);
    if (u.pathname === '/api/ping') return new Response('{"ok":true}', { headers: { 'content-type': 'application/json', 'x-edge': 'ping' } });
        if (u.pathname === '/api/img-requests') {
      const r = await fetch('https://raw.githubusercontent.com/shojirotakata0426-png/atsumaru/dev/site/img-requests.md');
      return new Response(r.ok ? await r.text() : 'まだリストがありません', { status: 200, headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=300', 'x-robots-tag': 'noindex' } });
        }
    if (u.pathname.startsWith('/api/rpc/')) return edge(req, u.pathname.slice(9), ctx);
    return env.ASSETS.fetch(req);
  },
};
