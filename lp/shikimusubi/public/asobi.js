// 各サイトは別々に公開されるため、対象5か所に同じファイルを置く。
(() => {
  'use strict';
  const api='https://asobi-league.nkm26.workers.dev';
  const hub='https://matome-2f7.pages.dev/';
  const read=k=>{try{return sessionStorage.getItem(k)}catch{return null}};
  const write=(k,v)=>{try{sessionStorage.setItem(k,v)}catch{}};
  let pass=read('ap-play')||'',run;
  const m=location.hash.match(/^#ap=([A-Za-z0-9_-]+\.[0-9a-f]{64})$/);
  if(m){
    pass=m[1];write('ap-play',pass);
    try{history.replaceState(history.state,'',location.pathname+location.search)}catch{}
  }
  async function send(path,data){
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);
    try{
      const res=await fetch(api+path,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
        headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:ctrl.signal,keepalive:true});
      if(!res.ok)throw Object.assign(Error(),{code:res.status});
      return await res.json();
    }finally{clearTimeout(timer)}
  }
  // 実プレイ中だけ加算。入力そのものや端末情報は送信しない。
  function tick(input=false){
    if(!run)return;
    const now=performance.now(),gap=now-run.last;
    const playing=!document.hidden&&!run.paused&&
      (run.game!=='race'||document.body.dataset.state==='running')&&
      (run.game!=='shiki'||(!document.getElementById('play')?.hidden&&!document.querySelector('dialog[open]')));
    if(playing&&run.live&&gap<2000)run.ms+=Math.max(0,Math.min(now,run.touch+30000)-run.last);
    if(input&&playing)run.touch=now;
    run.last=now;run.live=playing;
  }
  function input(e){if(run&&e.isTrusted&&(!e.repeat)&&(e.type!=='pointermove'||e.buttons))tick(true)}
  for(const name of ['keydown','pointerdown','pointermove','pointerup'])document.addEventListener(name,input,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>tick());
  function cancel(){if(run)clearInterval(run.timer);run=null}
  function start(game,options){
    cancel();
    const now=performance.now();
    const request=()=>send('/start',{options,version:2});
    run={game,ms:0,touch:now,last:now,live:!document.hidden,timer:setInterval(tick,400),
      response:request().catch(e=>e.code===400?null:request().catch(()=>null))};
  }
  function pause(value){if(run){tick();run.paused=value;tick(!value)}}
  function finish(result,slot){
    if(!run||!slot)return;
    tick();const active=run;cancel();
    const report={...result,activeMs:Math.floor(active.ms)};
    const el=document.createElement('a');
    el.style.cssText='box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:2px 6px;width:100%;min-height:42px;margin:6px auto;padding:7px 8px;border:1px solid #ffe2a1;border-radius:14px;background:#ffe1a0;color:#33204e;text-decoration:none;text-align:center;font:800 13px/1.4 system-ui;touch-action:manipulation;cursor:pointer';
    el.setAttribute('aria-live','polite');
    slot.replaceChildren(el);
    async function save(){
      el.removeAttribute('href');el.onclick=null;el.textContent='あそびばに接続中…';
      const a=await active.response;
      if(!a){el.textContent='開始時に通信できませんでした。次のプレイで再接続';return}
      try{
        const d=await send('/finish',{ticket:a.ticket,result:report,pass});
        el.href=hub+'#ranking';
        if(d.coupon){
          const previous=(read('ap-receipts')||'').split('~').filter(x=>/^[\w-]+\.[a-f0-9]{64}$/.test(x));
          const coupons=[...new Set([...previous,d.coupon])].slice(-10);
          write('ap-receipts',coupons.join('~'));
          el.href=hub+'#claim='+coupons.join('~');
          el.textContent='タップしてあそびばに記録する ›';
          el.onclick=()=>write('ap-receipts','');
        }else if(d.added){
          el.textContent='あそびば ＋'+d.added+'pt　順位を見る ›';
          const details=document.createElement('small');
          details.style.cssText='font:600 11px/1.3 system-ui;color:#52375a';
          details.textContent=[['記録',d.progress],['回数',d.round],['時間',d.time]].filter(x=>x[1]).map(x=>x[0]+'＋'+x[1]).join(' ・ ');
          el.append(details);
        }else if(d.repeated)el.textContent='記録済み ・ 順位を見る ›';
        else if(d.game)el.textContent='プレイを記録しました ・ 獲得状況 ›';
        else el.textContent='今回はポイント対象外 ・ 条件を見る ›';
      }catch(e){
        if(e.code===400){el.textContent='記録は対象外か期限切れです。条件を見る ›';el.href=hub+'#ranking';return}
        el.href='#';el.textContent='記録できませんでした。再送する ›';
        el.onclick=e=>{e.preventDefault();save()};
      }
    }
    save();
  }
  window.Asobi={start,finish,pause,cancel};
})();
