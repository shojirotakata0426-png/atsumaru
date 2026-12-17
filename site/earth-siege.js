// 既存の州情報に防衛HPを一行で重ね、作戦の詳細はタップ後に開く。
export function createSiege({EA,$,alive,sb,esc,ico,panel,selectProv,closePanel,sendArmyList,confirmEa,toast,H,SFX,refreshAll,fm,trial}){
 let current=null,local=0,readAt=0,cached=null,inFlight=null;
 const interval=trial?2200:13000;
 const valid=s=>s===current&&EA.panelKey==='siege:'+s.id&&EA.on&&EA.wid===s.wid&&s.root.isConnected&&s.root===$('sgPanel')&&alive();
 const ask=async(prov,op='read',rev=null)=>{
   try{
     const {data,error}=await sb.rpc('ax_siege',{p_w:EA.wid,p_prov:prov,p_do:op,p_rev:rev});
     if(!error&&data)return data;
   }catch(e){}
   return {ok:false,msg:'この世界ではまだ防衛設備を利用できません。'};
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
 function reset(){local++;current=null;cached=null;inFlight=null;readAt=0}
 function bind(id){
   const el=$('sgBadge');if(!el)return;
   const w=EA.wid,seq=local;
   const render=d=>{
     if(seq!==local||w!==EA.wid||EA.panelKey!=='prov:'+id||el!==$('sgBadge')||!alive())return;
     if(!d?.ok){el.hidden=true;return}
     el.hidden=false;
     el.innerHTML=ico('shield',16)+'<b>耐久 '+d.hp+'/100</b>'+meter(d)+'<span>'+(d.gdpPct<100?'GDP −30%':d.mine?'修復・強化':'作戦')+'</span> ›';
     el.onclick=()=>open(id);
     const gdp=$('sgGDP');if(gdp)gdp.textContent=value(id,d.gdpPct);
   };
   if(cached?.prov===id&&cached.wid===w&&Date.now()-readAt<interval)return render(cached);
   if(inFlight?.id!==id||inFlight?.w!==w){
     const ref=inFlight={id,w};
     ref.promise=ask(id).then(d=>{
       if(ref===inFlight){inFlight=null;readAt=Date.now();cached=d.ok?d:null}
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
      '<div class="sg-line"><span>地域GDP</span><b>'+value(id,dp)+(dp<100?'　<span class="sg-loss">−30%</span>':'')+'</b></div>';
   if(dp<100&&d.impactUntil)h+='<div class="sg-loss">通常のGDPに戻るまで '+t(d.impactUntil,s)+'</div>';
   h+='<div class="sg-line"><span>補給　<b>'+d.energy+' / 3</b></span><small>'+(d.chargeAt?'次の補給まで '+t(d.chargeAt,s):supply+'ごとに +1')+'</small></div>';
   if(own){
     h+='<div class="sg-grid">'+button('repair','修復 +30<small>補給 1</small>',hp>=100||d.energy<1,'pri')+
       button('upgrade','自動回復 Lv.'+d.level+'<small>'+(d.level<3?'補給 2 で強化':'最大レベル')+'</small>',d.level>=3||d.energy<2)+'</div>'+
       (d.regenAt&&hp<100?'<p>次の自動回復まで '+t(d.regenAt,s)+'</p>':'')+
       (trial&&d.practice?button('reset','もう一度この州を攻める',false,'sg-alt'):'');
   }else{
     h+=button('missile',ico('rocket',18)+'弾道ミサイル　補給 2',!d.canMissile,'sg-strike')+
       (d.canMissile?'<p>防衛HP −35、GDP −30%（'+(trial?'30秒':'30分')+'）。HPは最低1残り、占領には部隊が必要です。</p>':'<p>'+esc(d.reason||'現在は発射できません')+'</p>');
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
   s.pending=true;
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
     cached=s.data=d;readAt=Date.now();s.offset=stamp(d.now)-readAt;
     const due=[d.regenAt,d.chargeAt,d.impactUntil].map(stamp).filter(a=>a>stamp(d.now));
     s.next=readAt+Math.max(380,Math.min(interval,...due.map(a=>a-stamp(d.now)+20)));
     draw(s,d);
     if(d.action&&d.action!=='read'){
       toast(d.msg);H(10);SFX(d.mine&&d.captured?'win':'open');
       if(op==='missile')s.root.querySelector('.sg-view')?.classList.add('sg-impact');
     }
     if(changed||op!=='read')await refreshAll();
   }finally{s.pending=false}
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
         if(!await confirmEa('弾道ミサイルを発射',EA.P[id].name+'に補給2を使って発射します。防衛HPを35、地域GDPを'+(trial?'30秒間':'30分間')+'、通常の70%に下げます。','発射する',true))return;
       }finally{s.asking=false}
     }
     if(valid(s))return query(s,k);
   };
   return query(s);
 }
 function tick(){
   const s=current;
   if(!s){
     if(!inFlight&&$('sgBadge')&&EA.panelKey?.startsWith('prov:')&&Date.now()-readAt>interval&&cached?.ok)bind(+EA.panelKey.slice(5));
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
