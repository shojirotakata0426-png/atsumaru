// 既存の州情報に防衛HPを一行で重ね、作戦の詳細はタップ後に開く。
export function createSiege({EA,$,alive,sb,esc,ico,panel,selectProv,closePanel,sendArmyList,confirmEa,toast,H,SFX,refreshAll,fm,trial}){
 let current=null,local=0,expires=0,cached=null,inFlight=null;
 const symbol=k=>'<svg class="ea-i" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+
   (k==='shield'?'<path d="M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM8 11l3 3 5-6"/>':'<path d="M8 11Q13 3 21 3q0 8-8 13zM8 11l-5-1 4-4 5 1m1 9 1 5 4-4-1-5M8 16l-4 4"/><circle cx="16" cy="8" r="1"/>')+'</svg>';
 const interval=trial?2200:13000;
 const valid=s=>s===current&&EA.panelKey==='siege:'+s.id&&EA.on&&EA.wid===s.wid&&s.root.isConnected&&s.root===$('sgPanel')&&alive();
 const ask=async(prov,op='read',rev=null)=>{
   try{
     const {data,error}=await sb.rpc('ax_siege',{p_w:EA.wid,p_prov:prov,p_do:op,p_rev:rev});
     if(!error&&data)return data;
     if(error?.code==='PGRST202')return {ok:false,msg:'この世界ではまだ防衛設備を利用できません。'};
   }catch(e){}
   return {ok:false,retry:true,msg:op==='read'?'防衛の情報を取得できませんでした。':'操作結果を確認できませんでした。最新の状態を確認してください。'};
 };
 const stamp=t=>Date.parse(t)||0;
 const duration=(t,at)=>{
   const n=Math.max(0,Math.ceil((stamp(t)-at)/1000));
   return n>=60?Math.floor(n/60)+'分'+String(n%60).padStart(2,'0')+'秒':n+'秒';
 };
 const t=(x,s)=>'<time data-sg-time="'+stamp(x)+'">'+duration(x,Date.now()+s.offset)+'</time>';
 const meter=d=>'<span class="sg-meter"><span style="width:'+Math.min(100,d.hp)+'%"></span></span>';
 const button=(id,text,off=false,extra='')=>'<button type="button" data-sg="'+id+'" class="ea-b '+extra+'"'+(off?' disabled':'')+'>'+text+'</button>';
 const value=(id,pct)=>fm(Math.floor((EA.P[id]?.gdp||0)*pct/100));
 const remember=d=>{
   cached=d;const now=stamp(d.now)||Date.now();
   const due=[d.regenAt,d.chargeAt,d.impactUntil].map(stamp).filter(a=>a>now);
   expires=Date.now()+Math.max(380,Math.min(interval,...due.map(a=>a-now+20)));
   return expires;
 };
 function reset(){local++;current=null;cached=null;inFlight=null;expires=0}
 function bind(id){
   const el=$('sgBadge');if(!el)return;
   const w=EA.wid,seq=local;
   const render=d=>{
     if(seq!==local||w!==EA.wid||EA.panelKey!=='prov:'+id||el!==$('sgBadge')||!alive())return;
     if(!d?.ok||d.prov!==id||d.wid!==w){
       el.hidden=!d?.retry;
       if(d?.retry){
         el.innerHTML=symbol('shield')+'防衛情報を再確認　›';
         el.onclick=()=>open(id);
         const gdp=$('sgGDP');if(gdp)gdp.textContent='確認中';
       }
       return
     }
     el.hidden=false;
     el.innerHTML=symbol('shield')+'<b>耐久 '+d.hp+'/100</b>'+meter(d)+'<span>'+(d.gdpPct<100?'GDP −'+(100-d.gdpPct)+'%':d.mine?'修復・強化':'作戦')+'</span> ›';
     el.onclick=()=>open(id);
     const gdp=$('sgGDP');if(gdp)gdp.textContent=value(id,d.gdpPct);
   };
   if(cached?.prov===id&&cached.wid===w&&Date.now()<expires)return render(cached);
   if(inFlight?.id!==id||inFlight?.w!==w){
     const ref=inFlight={id,w};
     ref.promise=ask(id).then(d=>{
       if(ref===inFlight){
         inFlight=null;
         if(d.ok&&d.prov===id&&d.wid===w)remember(d);
         else{cached=null;expires=Date.now()+interval}
       }
       return d;
     });
   }
   inFlight.promise.then(render);
 }
 function draw(s,d){
   const {id,root}=s;
   const hp=d.hp,dp=d.gdpPct,own=d.mine;
   const guard=trial?'5秒':'5分',supply=trial?'10秒':'15分';
   const subtitle=d.practice?'演習 ・ '+(own?'占領済み':'若葉 CPU と交戦中'):own?'自国の領土':'他国の領土';
   let h='<div class="sg-view '+(own?'sg-base':'sg-attack')+'"><small>'+subtitle+'</small><h3>'+esc(EA.P[id].name)+'</h3></div>'+
      '<div class="sg-line"><strong>防衛HP　'+hp+' / 100</strong><span>'+guard+'ごとに +'+d.rate+'</span></div>'+meter(d)+
      '<div class="sg-line"><span>地域GDP</span><b>'+value(id,dp)+(dp<100?'　<span class="sg-loss">−'+(100-dp)+'%</span>':'')+'</b></div>';
   if(dp<100&&d.impactUntil)h+='<div class="sg-loss">通常のGDPに戻るまで '+t(d.impactUntil,s)+'</div>';
   h+='<div class="sg-line"><span>補給　<b>'+d.energy+' / 3</b></span><small>'+(d.chargeAt?'次の補給まで '+t(d.chargeAt,s):supply+'ごとに +1')+'</small></div>';
   if(own){
     h+='<div class="sg-grid">'+button('repair',(hp>=100?'修復済み':'修復　'+hp+' → '+Math.min(100,Number(hp)+30))+'<small>'+(hp>=100?'耐久は最大です':d.energy<1?'補給待ち':'補給 1')+'</small>',hp>=100||d.energy<1,'pri')+
       button('upgrade','自動回復 Lv.'+d.level+'<small>'+(d.level<3?'補給 2 で強化':'最大レベル')+'</small>',d.level>=3||d.energy<2)+'</div>'+
       (d.regenAt&&hp<100?'<p>次の自動回復まで '+t(d.regenAt,s)+'</p>':'')+
       (trial&&d.practice?button('reset','もう一度この州を攻める',false,'sg-alt'):'');
   }else{
     h+=button('missile',symbol('rocket')+'弾道ミサイル　補給 2',!d.canMissile,'sg-strike')+
       (d.canMissile?'<p>発射後の防衛HP '+hp+' → '+Math.max(1,hp-35)+'。GDPは通常の70%（'+(trial?'30秒':'30分')+'）。HPは最低1残り、占領には部隊が必要です。</p>':'<p>'+esc(d.reason||'現在は発射できません')+'</p>');
     if(trial&&d.practice)h+='<div class="sg-grid">'+button('attack','小規模攻撃<small>HP −25</small>')+button('assault','総攻撃<small>HP −100</small>',false,'pri')+'</div>';
     else if(!trial)h+=button('land','部隊を選ぶ',false,'sg-alt');
     h+='<p>部隊が戦闘に勝ち、HPを0にすると占領できます。耐久を削ってから、もう一度攻めることもできます。</p>';
   }
   const y=$('eaPanel').scrollTop;
   if(s.last!==h){root.innerHTML=h;s.last=h;$('eaPanel').scrollTop=y}
 }
 async function query(s,op='read'){
   if(!valid(s)||s.pending)return;
   const w=s.wid;
   s.pending=true;s.root.setAttribute('aria-busy','true');
   try{
     let d=await ask(s.id,op,s.data?.rev??null);
     if(!valid(s))return;
     if(!d.ok&&op!=='read'){
       toast(d.msg||'もう一度確認してください。');d=await ask(s.id);
       if(!valid(s))return;
     }
     if(!d.ok||d.wid!==w||d.prov!==s.id){
       s.root.innerHTML='<p>'+esc(d.msg||'最新の状態を確認してください。')+'</p>'+button('reload','再確認');
       s.last=null;s.next=Infinity;return;
     }
     const changed=s.data&&(s.data.mine!==d.mine||s.data.gdpPct!==d.gdpPct);
     s.data=d;s.offset=(stamp(d.now)||Date.now())-Date.now();s.next=remember(d);
     draw(s,d);
     if(d.action&&d.action!=='read'){
       toast(d.msg);H(10);SFX(d.mine&&d.captured?'win':'open');
       if(op==='missile')s.root.querySelector('.sg-view')?.classList.add('sg-impact');
     }
     if(changed||op!=='read')await refreshAll();
   }finally{s.pending=false;s.root.removeAttribute('aria-busy')}
 }
 async function open(id){
   if(!alive()||!EA.P[id])return;
   reset();
   panel('siege:'+id,'<div class="ea-ph"><button class="ea-b" id="sgBack" aria-label="州の情報に戻る">'+ico('back')+'</button><h3>領土戦</h3><button class="ea-b" data-x aria-label="閉じる">'+ico('x')+'</button></div><div id="sgPanel">状況を確認中…</div>',true);
   const s=current={root:$('sgPanel'),id,wid:EA.wid,data:null,next:0};
   $('sgBack').onclick=()=>{reset();selectProv(id)};
   s.root.onclick=async e=>{
     const btn=e.target.closest('[data-sg]');if(!btn||!valid(s)||btn.disabled||s.pending||s.asking)return;
     const k=btn.dataset.sg;
     if(k==='land'){reset();sendArmyList(id);return}
     if(k==='reload')return query(s);
     if(!trial&&['attack','assault','reset'].includes(k))return;
     if(k==='missile'){
       s.asking=true;
       try{
         if(!await confirmEa('弾道ミサイルを発射',EA.P[id].name+'の防衛HPは '+s.data.hp+' → '+Math.max(1,s.data.hp-35)+'。地域GDPは'+(trial?'30秒間':'30分間')+'、通常の70%になります。発射後の補給は '+(s.data.energy-2)+' / 3 です。','発射する',true))return;
       }finally{s.asking=false}
     }
     if(valid(s))return query(s,k);
   };
   return query(s);
 }
 function tick(){
   const s=current;
   if(!s){
     if(!inFlight&&$('sgBadge')&&EA.panelKey?.startsWith('prov:')&&Date.now()>=expires&&expires&&!document.hidden&&!$('eaUI').inert)bind(+EA.panelKey.slice(5));
     return;
   }
   if(!valid(s)){current=null;return}
   if(s.asking||s.pending||document.hidden||$('eaUI').inert)return;
   for(const item of s.root.querySelectorAll('[data-sg-time]')){
     const v=duration(new Date(+item.dataset.sgTime).toISOString(),Date.now()+s.offset);
     if(item.textContent!==v)item.textContent=v;
   }
   if(Date.now()>=s.next)query(s);
 }
 return {open,bind,tick,reset};
}
