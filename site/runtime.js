// アツマルの起動中と復帰時の処理。ゲーム本体の進行や報酬には触れない。
window.AtsumaruRuntime = (() => {
  'use strict';
  const visible = () => !document.hidden && navigator.onLine !== false;
  async function readVersion() {
    const ctl = new AbortController();
    const timeout = setTimeout(() => ctl.abort(), 6000);
    try {
      const r = await fetch('/version.json', {cache:'no-store',signal:ctl.signal});
      if (!r.ok || r.redirected) throw Error('version');
      const data = await r.json();
      if (!/^\d+$/.test(data?.v)) throw Error('version');
      return Number(data.v);
    } finally { clearTimeout(timeout); }
  }

  // 新しい版を見つけても、対戦・入力・精算が終わる前に再読み込みしない。
  function watchVersion(current, notify) {
    let busy = false, notified = Number(current), lastCheck = -Infinity;
    async function check() {
      if (busy || !visible() || Date.now()-lastCheck < 60000) return;
      busy = true;
      try {
        const v = await readVersion();
        if (v > notified && visible()) {
          notified = v;
          notify('新しい版があります。次に開いたときに更新します', 4200);
        }
        lastCheck = Date.now();
      } catch { /* 復帰時に取り直す */ }
      finally { busy = false; }
    }
    setTimeout(check, 2500);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('online', check);
  }

  async function refresh(notify) {
    if (navigator.onLine === false) return notify('通信がもどってから試してね');
    try { await readVersion(); }
    catch { return notify('通信を確認して、もう一度試してね'); }
    notify('最新版を読みこみます…');
    try {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => /^atsumaru-(v|st|lib)\d+$/.test(k)).map(k => caches.delete(k)));
    } catch { /* 保存機能を無効にしている端末 */ }
    let timer;
    try {
      const reg = await navigator.serviceWorker.getRegistration('/');
      if (reg?.active?.scriptURL === location.origin+'/sw.js') {
        await Promise.race([reg.update(),new Promise(resolve => {timer=setTimeout(resolve,4000)})]);
      }
    } catch { /* 通常の再読み込みで更新 */ }
    finally { clearTimeout(timer); }
    location.reload();
  }

  // 別のタブやホーム画面からログイン先が変更されたら、古い画面での操作を止める。
  // 同じユーザーのトークン更新、登録途中や引き継ぎ直後の画面は対象外。
  function guardIdentity(key, owner, onChange) {
    let locked = false;
    function inspect() {
      const id = owner();
      if (!id || locked) return;
      let raw;
      try { raw = localStorage.getItem(key); } catch { return; }
      let current;
      try { current = JSON.parse(raw)?.user?.id; } catch {}
      if (current === id) return;
      locked = true;
      onChange();
    }
    window.addEventListener('storage', e => {
      if (e.key === key || e.key === null) inspect();
    });
    window.addEventListener('pageshow', e => { if (e.persisted) inspect(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) inspect(); });
    return () => locked;
  }

  function archive(box, render) {
    const button = box.querySelector('button');
    let releases, offset = 0;
    button.onclick = async () => {
      if (button.disabled) return;
      button.disabled = true;
      button.textContent = '読みこみ中…';
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(),8000);
      try {
        if (!releases) {
          const response = await fetch('/updates-286.json',{signal:ctl.signal});
          if (!response.ok) throw Error('history');
          releases = await response.json();
        }
        if (!box.isConnected) return;
        const chunk = releases.slice(offset,offset+10);
        button.insertAdjacentHTML('beforebegin',chunk.map(render).join(''));
        offset += chunk.length;
        if (offset >= releases.length) button.remove();
        else button.textContent = 'さらに前のお知らせを見る';
      } catch {
        releases = null;
        button.textContent = '読み込めませんでした。もう一度試す';
      } finally { clearTimeout(timer); button.disabled = false; }
    };
  }
  return Object.freeze({visible,watchVersion,refresh,guardIdentity,archive});
})();
