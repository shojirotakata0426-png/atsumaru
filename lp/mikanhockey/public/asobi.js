// 各サイトは別々に公開されるため、対象5か所に同じファイルを置く。
(() => {
  'use strict';
  const api='https://asobi-league.nkm26.workers.dev';
  const hub='https://matome-2f7.pages.dev/';
  let pass='',run;
  const m=location.hash.match(/^#ap=([A-Za-z0-9_-]+\.[0-9a-f]{64})$/);
  if(m){
    pass=m[1];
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
  function start(game,options){
    run={game,response:send('/start',{options}).catch(()=>null)};
  }
  function finish(result,slot){
    if(!run||!slot)return;
    const active=run;run=null;
    const el=document.createElement('a');
    el.style.cssText='box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:6px;max-width:100%;min-height:42px;margin:6px auto;padding:8px 10px;border:1px solid #ffe2a1;border-radius:14px;background:#ffe1a0;color:#33204e;text-decoration:none;text-align:center;font:800 13px/1.45 system-ui;touch-action:manipulation;cursor:pointer';
    el.setAttribute('aria-live','polite');
    slot.replaceChildren(el);
    async function save(){
      el.removeAttribute('href');el.onclick=null;el.textContent='あそびばに接続中…';
      const a=await active.response;
      if(!a){el.textContent='通信できませんでした。次のプレイで再接続';return}
      try{
        const d=await send('/finish',{ticket:a.ticket,result,pass});
        el.href=hub+'#ranking';
        if(!d.value)el.textContent='あそびばの得点条件を見る ›';
        else if(d.coupon){
          el.href=hub+'#claim='+d.coupon;
          el.textContent=active.game==='shiki'?'次の問題に進む前に、あそびばに記録 ›':'あそびばに記録する  ›  '+d.value+'pt 相当';
        }else{
          el.textContent='あそびば  '+(d.added?'+'+d.added+'pt':'本日分は獲得済み')+'　順位を見る ›';
        }
      }catch(e){
        if(e.code===400){el.textContent='記録は対象外か期限切れです。条件を見る ›';el.href=hub+'#ranking';return}
        el.href='#';el.textContent='記録できませんでした。再送する ›';
        el.onclick=e=>{e.preventDefault();save()};
      }
    }
    save();
  }
  window.Asobi={start,finish};
})();
