import {mountStarMap} from './earth-starmap.js?v=6';
import {mountSurface} from './earth-surface.js?v=5';

// 視点・選択と、時間のかかる艦隊の命令は独立させる。数値と到着判定はサーバーから受け取る。
const textures=['geo/earth_day.webp','geo/ares.webp','geo/thalassa.webp','geo/luna.webp','geo/nyx.webp'];
const order=[0,3,1,2,4], names=['地球','火星','ネレイド','月','未探査域'];
const minerals=['','紅鋼石','潮晶石','ヘリウム3','星核石'];
const bosses=['','ヴァルダ','リヴァイアサン','','アストラ'];
const armaments=['標準艦砲','光子砲','位相砲','重力砲'];
const locked=[1,4,5,3,6],price=[0,12,24,5,16],origins=[0,0,1,0,0];
const labels={cargo:'資源輸送船',settle:'移住船',scan:'探査船',attack:'地上部隊',raid:'討伐艦隊',missile:'弾道ミサイル',convoy:'輸送船',launch:'航路戦艦隊'};
const views={map:'星間マップ',surface:'領土',raid:'共同レイド',forge:'兵器開発',fleet:'艦隊記録'};
const paths={
 earth:'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0M2 12h20M12 2a16 16 0 0 0 0 20 16 16 0 0 0 0-20',
 down:'m6 9 6 6 6-6',up:'m6 15 6-6 6 6',
 layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 map:'M2 12a10 4 0 1 0 20 0 10 4 0 1 0-20 0M5 10a7 7 0 1 1 13 7M5 14a7 7 0 0 0 10 4',
 surface:'M5 22V3m1 1c5-5 8 5 15 0v11c-7 5-10-5-15 0',
 raid:'M4 4l3 1 13 14-1 1L5 7zM4 19l6-6m4-4 4-5 3-1-1 4-4 4M3 15l6 6m6 0 6-6',
 forge:'M13 5a5 5 0 0 0 6 6l-3 3-3-1-7 7a2 2 0 0 1-3-3l7-7-1-3 3-4zm4-2-3 4 3 3 4-3',
 fleet:'M12 2 2 20l10-4 10 4zM12 16V9M9 21l3-1 3 1',
 stock:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10M8 5l8 5',
 rock:'M3 14l3-9 8-3 7 9-4 9-9 1zM14 2l-4 9 7 9m-7-9 11 0M3 14l7-3',
 back:'M15 5l-7 7 7 7',close:'M6 6l12 12M18 6 6 18',right:'M9 5l7 7-7 7',
 shield:'M12 2 3 6v5c0 4 4 9 9 11 5-2 9-7 9-11V6zM8 11l3 3 5-6',
 more:'M2 9h5M4.5 6.5v5M10 9h11M3 16h10m4 0h4m-2-2v4',
 scan:'M12 3a9 9 0 1 0 9 9M12 7a5 5 0 1 0 5 5M12 12l8-8',
 clock:'M21 12a9 9 0 1 0-18 0 9 9 0 1 0 18 0M12 6v6l4 2'
};
const svg=(k,size=20)=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="'+size+'" height="'+size+'" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const clockText=(ms)=>{
 const s=Math.max(0,Math.ceil(ms/1000));
 const m=Math.ceil(s/60);
 return s>=3600?Math.floor(m/60)+'時間'+(m%60?m%60+'分':''):s>=60?Math.floor(s/60)+'分'+String(s%60).padStart(2,'0')+'秒':s?s+'秒':'到着処理中';
};
const cost=n=>'<small>'+svg('stock',15)+n+'</small>';
const line=(a,b)=>'<div class="ob-row"><span>'+a+'</span><b>'+b+'</b></div>';
const btn=(action,title,style='',off=false,aria='')=>'<button type="button" class="ob-b '+style+'" data-ob="'+action+'"'+(off?' disabled':'')+(/^(tab|load|dest)-/.test(action)?' aria-pressed="'+/ob-(on|chosen)/.test(style)+'"':'')+(aria?' aria-label="'+aria+'"':'')+'>'+title+'</button>';
const big=(a,t,c,off=false)=>btn(a,t+(c?cost(c):''),'ob-main',off);
const note=s=>'<p class="ob-hint">'+s+'</p>';
const tabNames=['星図','領土','レイド','兵器','艦隊'];
const ms=t=>Date.parse(t)||0;
const pad=i=>String(i).padStart(2,'0');
export function createOrbit(ctx){
 const {EA,$,panel,closePanel,setMode,esc,alive,sb,H,SFX,toast,confirmEa,trial,goto}=ctx;
 let session=null;
 const now=()=>Date.now()+(session?.offset||0);
 const target=(s,id=s.planet)=>s.d?.bodies.find(x=>x.id===id);
 const place=(s,id=s.planet)=>esc(target(s,id)?.name||names[id]||'外宇宙');
 const owned=b=>b?.cells.filter(v=>v.mine)||[];
 const active=s=>s===session&&EA.on&&alive()&&EA.wid===s.world&&EA.panelKey==='ax-orbit'&&s.root?.isConnected;
 const suspended=()=>document.hidden||$('eaUI').inert;
 const transit=s=>s.d.flights.find(f=>f.mine&&!['convoy','launch'].includes(f.kind));
 const remain=t=>'<time data-arrives="'+ms(t)+'">'+clockText(ms(t)-now())+'</time>';
 const duration=k=>trial?(k==='missile'?3:['attack','raid'].includes(k)?4:6)+'秒':(k==='missile'?2:['attack','raid'].includes(k)?3:10)+'分';
 const path=(s,f)=>{
   if(f.kind==='cargo')return '地球 → '+place(s,f.to)+(f.resource?'　'+esc(goodsName[f.resource]||'資源')+' '+count(f.units):'');
   if(f.kind==='attack'){
     const origin=f.source>=0?province(s,f.to,f.source):'港';
     return place(s,f.to)+'　'+origin+' → '+province(s,f.to,f.cell)+'　'+Number(f.units)+'兵'
   }
   return place(s,f.from)+' → '+place(s,f.to)+(f.cell>=0&&f.kind==='missile'?' '+province(s,f.to,f.cell):'')
 };
 const stats=(s,f)=>'<b>'+esc(labels[f.kind]||'艦隊')+'</b><span>'+path(s,f)+'</span>'+remain(f.arrival);
 function reset(){
   const s=session;session=null;
   if(!s)return;
   s.observer?.disconnect();s.map?.destroy();s.surface?.destroy();
   s.root.onclick=null;s.root.onchange=null;s.root.oninput=null;
 }
 function setHTML(el,html){
   if(el._last!==html){el.innerHTML=html;el._last=html}
 }
 async function open(planet=1,mode='map',projection='map',resource='food'){
   if(!alive())return;
   reset();
   $('eaAdv')?.remove();
   panel('ax-orbit','<div id="obRoot"><div id="obTop"></div><div id="obBody"><div id="obScene"></div><div id="obBelow"></div></div><div id="obDock"></div><div id="obLedger" hidden></div></div>',true);
   const direct=mode==='freight';
   if(direct)mode='surface';
   const s=session={direct,sheet:direct?'freight':'',dest:planet,load:Math.max(0,goods.indexOf(resource)),amount:10,tab:'fac',lanes:new Map(),root:$('obRoot'),scene:$('obScene'),below:$('obBelow'),world:EA.wid,mode,planet,cell:-1,d:null,offset:0,next:0,loading:false,doing:false,info:'',projection,layer:'normal',tool:'',from:null,units:0,picker:false,detail:false};
   // 州の情報は地図に重ねる。表示が変わっても地図の縮尺は一定。
   if(typeof ResizeObserver!=='undefined'){
     s.observer=new ResizeObserver(()=>fitSelection(s));
     s.observer.observe(s.below);s.observer.observe(s.scene);
   }
   let swipe=null;
   s.below.addEventListener('pointerdown',e=>{
     swipe=e.target.closest('.ob-title,.ob-grip')&&!e.target.closest('button')?[e.clientX,e.clientY,e.pointerId]:null;
     if(swipe)s.below.setPointerCapture?.(e.pointerId);
   });
   s.below.addEventListener('pointercancel',()=>{swipe=null});
   s.below.addEventListener('pointerup',e=>{
     const start=swipe;swipe=null;
     if(start&&start[2]===e.pointerId&&e.clientY-start[1]>45&&Math.abs(start[0]-e.clientX)<58&&active(s))act(s,'unselect');
   });
   s.root.onkeydown=e=>{
     if(e.key==='Escape'&&active(s)&&s.sheet&&!$('eaModal').classList.contains('on')){
       e.preventDefault();e.stopPropagation();act(s,'returnmap');return
     }
     if(e.key==='Escape'&&active(s)&&s.mode==='surface'&&!$('eaModal').classList.contains('on')){
       e.preventDefault();e.stopPropagation();act(s,s.picker?'switch':s.detail?'unselect':'earth');
     }
   };
   s.root.onclick=e=>{const b=e.target.closest('[data-ob]');if(b&&!b.disabled&&active(s))act(s,b.dataset.ob)};
   s.root.addEventListener('pointercancel',()=>{s.sliding=false});
   s.root.oninput=e=>{
     if(!active(s)||e.target.id!=='obSlider'||s.doing)return;
     const k=goods[s.load],b=target(s,s.dest);
     if(!b||!capOf(s)||!$('obQty')||!$('obShipText'))return;
     s.sliding=true;
     s.amount=Math.min(capOf(s),Math.max(1,Math.round(Number(e.target.value))));
     $('obQty').textContent=String(s.amount);
     if($('obEarthLeft'))$('obEarthLeft').textContent=earthBalance(s,k,s.amount);
     if($('obLocalAfter'))$('obLocalAfter').textContent=count((b.res?.[k]||0)+s.amount);
     $('obShipText').textContent=goodsName[k]+'を'+s.amount+'個送る';
   };
   s.root.onchange=e=>{
     if(active(s)&&e.target.id==='obSlider'){s.sliding=false;ledger(s);return}
     if(active(s)&&!s.doing&&e.target.id==='obFrom'){s.from=+e.target.value;s.units=0;paint(s)}};
   setHTML($('obTop'),header(s));setHTML(s.below,note('各国の航行状況を確認中…'));
   await query(s);
 }
 function leave(s,what){
   const p=s.planet;
   if(what==='menu'&&ctx.menu){ctx.menu();return}
   reset();
   if(what==='close'||what==='earth'){closePanel();if(what==='earth'&&EA.mode!==s.projection)setMode(s.projection)}
   else goto(what,p);
 }
 function fitSelection(s){
   if(!active(s)||!s.surface||s.mode!=='surface')return;
   const side=s.detail&&matchMedia('(orientation:landscape) and (max-height:540px), (min-width:900px)').matches;
   const insets={right:side?s.below.offsetWidth||0:0,bottom:side?0:s.below.offsetHeight||0};
   const key=[s.planet,s.cell,s.projection,insets.bottom,insets.right,s.scene.clientWidth,s.scene.clientHeight].join('/');
   if(key===s.fit)return;
   s.fit=key;s.insets=insets;
   if(s.detail&&s.cell>=0)s.surface.ensureVisible?.(s.cell,insets);
   else s.surface.update({insets:s.insets});
 }
 function centerCell(s,id){
   s.surface?.focus(id);
   s.fit=null;fitSelection(s);
 }
 function globeBadge(id){
   return '<i aria-hidden="true" class="ob-orb ob-orb-'+id+'"></i>';
 }
 function groundHeader(s){
   const b=target(s),d=s.d;
   const title=btn('pick-0',svg('earth',18)+'地球','ob-return')+
     '<button type="button" class="ob-b ob-current" data-ob="switch" aria-expanded="'+s.picker+'" aria-label="星を切り替える">'+globeBadge(b.id)+'<span>'+esc(b.name)+'</span>'+svg(s.picker?'up':'down',16)+'</button>';
   const quantity='<span class="ob-amount" aria-label="宇宙の物資">'+svg('stock',16)+'物資 '+d.stock+'</span>';
   const options=order.filter(p=>p&&locked[p]<=d.lv).map(p=>{
     const body=target(s,p),name=body?.name||(p===4?'星を探す':names[p]);
     const info=body?.settled?'自国 '+owned(body).length+'州':body?'未入植':'連合で探査';
     return btn('pick-'+p,globeBadge(p)+'<b>'+esc(name)+'</b><small>'+info+'</small>'+svg('right',16),p===s.planet?'ob-on':'')
   }).join('');
   return '<div class="ob-glance">'+title+quantity+btn('civ','Lv.'+d.lv,'ob-level',false,'文明レベルへ戻る')+
     (trial?btn('menu','体験','ob-demo'):'')+'</div>'+resourceBar(s,b)+'<div id="obPicker"'+(s.picker?'':' hidden')+'>'+
     btn('switch','','ob-blind',false,'行き先を閉じる')+'<div class="ob-switcher">'+options+
     btn('map',svg('map',22)+'星間マップへ','ob-show-stars')+'</div></div>';
 }
 function header(s){
   if(s.mode==='surface'&&s.d&&s.planet&&target(s))return groundHeader(s);
   return '<div class="ob-topline">'+btn('civ',svg('back',23),'ob-solo',false,'文明レベルへ戻る')+
     '<strong>'+(s.mode==='surface'?'領土地図':views[s.mode])+'</strong>'+(s.d?'<span class="ob-amount" aria-label="宇宙の物資">'+svg('stock',17)+s.d.stock+'</span>':'')+
     (trial?btn('menu','体験','ob-demo'):'')+btn('close',svg('close',21),'ob-solo',false,'閉じて地球に戻る')+'</div>';
 }
 function selector(s){
   const d=s.d;
   return '<div class="ob-planets" aria-label="行き先">'+order.filter(p=>locked[p]<=d.lv).map(p=>btn('pick-'+p,p===4?(d.discovery?'連合星':'星を探す'):names[p],s.planet===p?'ob-on':'')).join('')+'</div>';
 }
 function overview(s){
   const d=s.d,b=target(s),p=s.planet,f=transit(s);
   const ship=s.watch!=null?d.flights.find(v=>String(v.id)===s.watch):null;
   if(ship)return '<div class="ob-signal">'+line(esc(ship.nation),esc(labels[ship.kind]||'航行中'))+
     line(path(s,ship),remain(ship.arrival))+btn('unwatch','星の情報に戻る','ob-sub')+'</div>';
   if(p===4&&!b){
     const flying=f?.kind==='scan';
     return '<div class="ob-summary ob-search"><small>文明 Lv.6 ・ '+esc(d.alliance||'連合軍に未加入')+'</small><h2>連合軍で星を探す</h2>'+
       note(flying?'探査船が星の位置と地表を調べています。':!d.alliance?'地球の外交から連合軍を作るか、参加しよう。':'探査には'+duration('scan')+'。発見した星は同じ連合の仲間だけが開拓できます。')+
       (!d.alliance?btn('earth','地球の地図へ','ob-sub'):flying?'':big('scan','探査船を送る',10,!!f||d.stock<10))+'</div>';
   }
   if(!b)return note('文明 Lv.'+locked[p]+' で開放されます。')+btn('civ','共同任務を見る','ob-sub');
   const onboard=f?.to===p&&f.kind==='settle',moon=p===3;
   const land=b.settled?(moon?'月面基地 Lv.'+b.port:'自国 '+owned(b).length+' 領土'):'未入植';
   const tip=!p?'国と領土は、ほかの星へ移住した後も残ります。':moon?'月面鉱山でヘリウム3と鉄鉱石を自動採掘。ヘリウム3は物資に変換できます。':
    !b.settled?(p===2&&target(s,1)?.port<2?'移住には火星の港 Lv.2 が必要です。':'先に着陸地点を選ぶこともできます。'):b.rates?.ore?'鉱山で'+minerals[p]+'を自動採掘中。討伐で得た技術と合わせて兵器を開発できます。':'自国の州に鉱山を建てると、'+minerals[p]+'を自動で採掘できます。';
   let action=!p?big('earth','地球の地図を開く'):b.settled?
     '<div class="ob-pair">'+big('surface',moon?'月の地図を開く':'領土を開く')+(moon?btn('store','月の資源'):btn('raid',svg('raid',18)+'レイド'))+'</div>':
     '<div class="ob-pair">'+big('settle',onboard?'移住中':moon?'基地をつくる':'移住する',price[p],!!f||d.stock<price[p]||(p===2&&target(s,1)?.port<2))+btn('surface','地表を見る')+'</div>';
   return '<div class="ob-summary"><div class="ob-title"><h2>'+place(s)+'</h2><span>'+(p?land:'母星')+'</span><small>'+(p?svg('rock',15)+minerals[p]:'文明 Lv.'+d.lv)+'</small></div>'+
    note(onboard?'到着後、地表と地球を自由に見渡せます。':tip)+action+
    (!p&&settled(s).length?arrow('freight','入植先へ資源を送る',design('send')):'')+'</div>';
 }
 // The same province IDs are used in the two projections and on the server.
 const regionRoots=[null,
   'オリンポス タルシス アルシア ノクティス ヘラス アウロラ エリシウム アレス キドニア テンペ イシディス ユートピア',
   '蒼海 珊瑚 白波 潮騒 真珠 銀沙 暁浜 水鏡 紺碧 翠帆 月虹 星潮',
   '静かの海 アポロ 嵐の大洋 コペルニクス 雨の海 カッシーニ 虹の入江 ティコ 晴れの海 ケプラー 氷の海 夢の湖',
   'アステル イオナ ルクス フェリス シエル ルミナ カイロス アーク エリス セレネ アストラ オルカ'];
 const regions=(p,seed=0)=>{
   const words=regionRoots[p].split(' '),terrain=p===2?['岬','礁','湾','諸島','入江','海嶺']:['高地','渓谷','平原','盆地','山脈','低地'];
   return Array.from({length:72},(_,i)=>words[(i%12+seed)%12]+'・'+terrain[(Math.floor(i/12)+i%12+seed)%6]);
 };
 function province(s,p,id){
   if(!regionRoots[p])return '第'+pad(id+1)+'州';
   const seed=p===4?(s.d.discovery?.seed||0):0;
   const cache=s.regionCache??=new Map(),key=p+':'+seed;
   if(!cache.has(key))cache.set(key,regions(p,seed));
   return cache.get(key)[id]||'第'+pad(id+1)+'州'
 }
 function nearby(a,b){
   const dif=Math.abs(a-b);
   return dif===12||Math.floor(a/12)===Math.floor(b/12)&&(dif===1||dif===11)
 }
 function sources(b,c){
   const own=owned(b);
   if(!own.length)return [{id:-1,troops:5}];
   return own.filter(a=>nearby(a.id,c.id)&&a.troops>0).sort((a,b)=>b.troops-a.troops||a.id-b.id)
 }
 function route(s,b,c){
   const list=sources(b,c),from=list.find(v=>v.id===s.from)||list[0];
   const cap=from?Math.min(from.troops,c.mine?99-c.troops:99):0;
   const units=from?.id===-1?5:Math.min(cap,Math.max(1,s.units||Math.min(8,cap)));
   const hit=Math.max(5,10*units+2*b.port+5*s.d.weapon-6*c.troops);
   return {list,from,cap,units,hit}
 }
 function orderPanel(s,b,c){
   const {list,from,cap,units,hit}=route(s,b,c);
   const march=c.mine,off=!!transit(s)||s.d.stock<4;
   let h='';
   if(from&&cap>0){
     const name=a=>a.id===-1?'再上陸部隊':s.names[a.id];
     h+='<div class="ob-sources"><span>出発地</span>'+(list.length===1?'<b>'+name(from)+'　'+from.troops+'兵</b>':
       '<select aria-label="出発する州" id="obFrom">'+list.map(a=>'<option value="'+a.id+'"'+(a===from?' selected':'')+'>'+name(a)+'　'+a.troops+'兵</option>').join('')+'</select>')+'</div>';
     if(from.id!==-1)h+='<div class="ob-quantity">'+btn('less','−','',units<=1,'兵を減らす')+btn('half','半分')+'<strong>'+units+' 兵</strong>'+btn('all','全軍')+btn('plus','＋','',units>=cap,'兵を増やす')+'</div>';
     if(march)h+=big('march','この州に移動する');
     else{
       const rest=from.id===-1?'':'出撃後の守備は '+(from.troops-units)+'兵。';
       const tr=transit(s),status=tr?'船の到着待ち　あと '+remain(tr.arrival):s.d.stock<4?'物資があと '+(4-s.d.stock)+' 必要':units+'兵で出撃　'+duration('attack');
       h+=note('予想ダメージ '+hit+'　'+(hit>=c.hp?'今の防衛力なら占領できます。':'残り耐久は '+(c.hp-hit)+'。')+rest)+(tr?'<div class="ob-busy"><small>いま枠を使っている作戦</small><b>'+esc(labels[tr.kind]||'航行中')+'</b><span>'+path(s,tr)+'</span>'+remain(tr.arrival)+'</div>'+note('宇宙の作戦は、1つの国で1回に1つずつです（出撃・ミサイル・輸送・探査）。いまの船が着いたら、ほかの州の部隊も出撃できます。自分の州どうしの移動は、待たずにできます。'):'')+big('attack',status,4,off);
     }
   }else h+=note(march&&c.troops===99?'この州の駐留は上限の99兵です。':'隣接する自国の州に兵が必要です。兵舎で訓練してから出撃しましょう。');
   if(!march&&c.nation)h+=btn('missile','弾道ミサイル'+cost(6),'ob-sub',!!transit(s)||s.d.stock<6);
   return h;
 }
 // 地球と同じ資源キー。備蓄は入植先ごとに管理し、物資と各星の鉱物は分けて表示する。
 const goods=['food','energy','iron','metal','rare'];
 const goodsName={food:'食料',energy:'エネルギー',iron:'鉄鉱石',metal:'非鉄金属',rare:'レアメタル'};
 const facilityKeys=['quarry','farm','power','works','barracks','defense'];
 const levels={quarry:'mineLv',farm:'farm',power:'power',works:'works',barracks:'camp'};
 const unitTime=trial?'5秒':'15分';
 const minStock=v=>Math.max(0,Math.floor(Number(v)||0));
 const count=v=>minStock(v).toLocaleString('ja-JP');
 const compact=v=>v>=100000?Math.floor(v/10000)+'万':count(v);
 const design=(k,size=17)=>ctx.ico?.(k,size,1.9)||svg('stock',size);
 const goodsIcon=(k,n=18)=>'<i class="ob-commodity is-'+k+'" aria-hidden="true">'+(k==='ore'?svg('rock',n):design(k,n))+'</i>';
 const nameOf=(b,k)=>k==='ore'?minerals[b.id]:goodsName[k];
 const held=(d,b,k)=>k==='ore'?d.minerals[b.id]:b.res?.[k]||0;
 const art=k=>'<i class="ob-model ob-model-'+k+'" aria-hidden="true"></i>';
 const arrow=(key,desc,icon='')=>btn(key,icon+'<span>'+desc+'</span>'+svg('right',15),'ob-arrow');
 const earthUnits=(s,k)=>minStock(s.d.earthRes?.[k]);
 // Only whole units fit in the hold. Display the actual fractional balance on Earth.
 const earthBalance=(s,k,debit=0)=>Math.max(0,Number(s.d.earthRes?.[k]||0)-debit).toLocaleString('ja-JP',{maximumFractionDigits:3});
 const requirements=lv=>lv===0?{}:lv===1?{iron:4,energy:4}:{iron:4,energy:4,metal:2,rare:1};
 const capOf=s=>Math.min(50,earthUnits(s,goods[s.load]));
 const settled=s=>order.map(i=>target(s,i)).filter(b=>b?.id&&b.settled);
 function facName(p,k){
   return ({quarry:p===3?'月面鉱山':'鉱山',farm:p===3?'月面温室':'栽培ドーム',power:'太陽光発電所',
     works:p===3?'レゴリス精錬所':'精錬所',barracks:p===3?'月面兵舎':'兵舎',defense:p===3?'月面要塞':'要塞'})[k]
 }
 function effect(b,c,k,lv){
   const ore=(c.rich?2:1)*lv;
   return ({quarry:minerals[b.id]+' +'+ore+' ・ 鉄鉱石 +'+ore,farm:'食料 +'+3*lv,
     power:'エネルギー +'+4*lv,works:'非鉄金属 +'+2*lv+' ・ レアメタル +'+lv,
     barracks:'訓練1回で +'+4*lv+'兵',defense:'耐久上限 '+c.defense})[k]
 }
 function resourceBar(s,b){
   if(!b.settled)return '';
   let h='<div class="ob-stores"><div class="ob-scroll">';
   for(const k of ['ore',...goods]){
     const r=b.rates?.[k]||0,v=held(s.d,b,k);
     h+=btn(k==='ore'?'store':'stock-'+k,goodsIcon(k,15)+(k==='ore'?'<span>'+minerals[b.id]+'</span>':'')+
       '<b>'+compact(v)+'</b>'+(r?'<small>+'+r+'/'+unitTime+'</small>':''),'ob-token',false,
       esc(b.name)+'の'+nameOf(b,k)+' '+count(v)+'、'+unitTime+'ごとに+'+r);
   }
   return h+'</div>'+btn('store','資源'+svg('right',13),'ob-openstore',false,esc(b.name)+'の資源と輸送')+'</div>'
 }
 function refuel(s){
   const n=s.d.minerals[3],full=s.d.stock>=90;
   return btn('refuel',goodsIcon('ore')+'<span>ヘリウム3 × 2</span>'+svg('right',15)+'<b>'+(full?'物資は満タン':'物資 +'+Math.min(10,90-s.d.stock))+'</b>','ob-fuel',n<2||full,'ヘリウム3を物資に変換')
 }
 function store(s,b){
   const p=b.id,total=owned(b).length,d=s.d;
   let h='<div class="ob-inventory"><div class="ob-stockhead">'+globeBadge(p)+'<div><h2>'+place(s,p)+'の資源</h2><small>自国領 '+total+'州 ・ 地球とは別の在庫</small></div></div>';
   h+='<div class="ob-columns"><span>資源</span><span>保有量</span><span>'+unitTime+'ごと</span></div>';
   for(const k of ['ore',...goods]){
     const value=held(d,b,k),gain=b.rates?.[k]||0;
     h+='<div class="ob-stockrow'+(k==='ore'?' ob-unique':'')+'">'+
       '<span>'+goodsIcon(k,20)+nameOf(b,k)+'</span><b>'+count(value)+'</b><strong>'+(gain?'+'+gain:'—')+'</strong></div>';
   }
   h+='<div class="ob-due">'+svg('clock',15)+(b.mineAt?'次の自動生産まで '+remain(b.mineAt):'州に施設を建てると自動生産が始まります')+'</div>';
   h+=btn('freight',design('send',18)+'地球から資源を送る','ob-main');
   h+='<div class="ob-purpose"><strong>'+nameOf(b,'ore')+'の使い道</strong>';
   if(p===3)h+=note('月面鉱山で採掘し、宇宙開発に使う物資に変換できます。')+refuel(s);
   else h+=note('鉱山で自動採掘します。2個と異星技術1つで'+armaments[({1:1,2:2,4:3})[p]]+'を開発できます。')+arrow('forge','兵器開発へ',svg('forge'));
   return h+'</div></div>'
 }
 function freight(s,b){
   const destinations=settled(s),d=s.d,f=transit(s);
   let h='<div class="ob-freight"><div class="ob-hauler"><small>資源輸送</small><h2>地球から'+(b?place(s,b.id)+'へ':'の輸送')+'</h2><span>'+svg('clock',14)+'所要 '+duration('cargo')+' ・ 1便50個まで</span></div>';
   if(!b)return h+'<div class="ob-inventory">'+note('送り先には自国の拠点が必要です。まずは月に基地をつくりましょう。')+big('view-3','月の地図を開く')+'</div></div>';
   const k=goods[s.load],max=capOf(s),units=Math.max(0,Math.min(s.amount,max)),can=!f&&units>0;
   h+='<div class="ob-inventory">';
   if(destinations.length>1)h+='<div class="ob-dest" aria-label="送り先">'+destinations.map(v=>btn('dest-'+v.id,globeBadge(v.id)+'<span>'+place(s,v.id)+'</span>',v===b?'ob-on':'')).join('')+'</div>';
   h+='<div class="ob-columns"><span>積み荷を選択</span><span>地球</span><span>現地</span></div>';
   h+=goods.map((g,i)=>btn('load-'+i,'<span>'+goodsIcon(g,18)+goodsName[g]+'</span><b>'+earthBalance(s,g)+'</b><strong>'+count(b.res?.[g])+'</strong>',
     'ob-stockrow'+(k===g?' ob-chosen':''),false,goodsName[g]+'を積む　地球 '+earthBalance(s,g)+' 現地 '+count(b.res?.[g]))).join('');
   h+='<div class="ob-cargo-amount"><span>輸送量</span>'+btn('lesscargo','−','ob-adjust',units<2,'輸送量を減らす')+
     '<b id="obQty">'+units+'</b>'+btn('morecargo','＋','ob-adjust',units>=max,'輸送量を増やす')+btn('maxcargo','最大','ob-max',!max||units===max)+'</div>'+
     '<input id="obSlider" aria-label="輸送する数量" type="range" min="'+(max?1:0)+'" max="'+max+'" step="1" value="'+units+'"'+(!max?' disabled':'')+'>';
   if(f)h+=btn('map',stats(s,f),'ob-travel')+note('運航中の船が到着すると、次の便を出せます。');
   else if(!max)h+=note('地球の'+goodsName[k]+'が1個未満です。ほかの資源を選んでください。');
   else h+='<p class="ob-after">発送後の地球 <b id="obEarthLeft">'+earthBalance(s,k,units)+'</b>　現地＋積み荷 <b id="obLocalAfter">'+count((b.res?.[k]||0)+units)+'</b></p>';
   return h+btn('cargo',design('send',18)+'<span id="obShipText">'+goodsName[k]+'を'+units+'個送る</span>','ob-main',!can)+'</div></div>'
 }
 function ledger(s){
   const bodies=settled(s),b=bodies.find(x=>x.id===s.dest)||bodies[0];
   if(b)s.dest=b.id;
   const usingStore=s.sheet==='store'&&b;
   const toStore=s.sheet==='freight'&&!!s.prevStore;
   const nav='<div class="ob-topline">'+btn(toStore?'backstore':'returnmap',svg('back',22),'ob-solo',false,toStore?'倉庫に戻る':'地図に戻る')+
     '<strong>'+(usingStore?'資源倉庫':'地球から輸送')+'</strong><span class="ob-amount">'+svg('stock',15)+'共通物資 '+s.d.stock+'</span>'+
     btn('returnmap',svg('close',20),'ob-solo',false,'閉じる')+'</div>';
   const el=$('obLedger');
   if(!s.sliding){
     const top=el.scrollTop,left=el.querySelector('.ob-dest')?.scrollLeft||0;
     const focused=el.contains(document.activeElement)?document.activeElement:null;
     setHTML(el,nav+'<div class="ob-ledger-body">'+(s.warning?note(esc(s.warning)):'')+(usingStore?store(s,b):freight(s,b))+'</div>');
     el.scrollTop=top;
     const dest=el.querySelector('.ob-dest');
     if(dest)dest.scrollLeft=left;
     if(focused&&!focused.isConnected){
       const next=focused.id==='obSlider'?$('obSlider'):Array.from(el.querySelectorAll('[data-ob]')).find(b=>b.dataset.ob===focused.dataset.ob);
       next?.focus({preventScroll:true});
     }
   }
 }
 function facilities(s,b,c){
   const x=b.id===3;
   const cards=facilityKeys.map(k=>{
     const lv=k==='defense'?(c.defense-100)/25:c[levels[k]]||0;
     const state=k==='defense'?(lv?effect(b,c,k,lv):'未建設'):k==='quarry'&&lv&&ms(c.jamUntil)>now()?'採掘停止中':lv?(k==='quarry'?'自動採掘中':k==='barracks'?'訓練 +'+lv*4+'兵':'自動生産中'):'未建設';
     return btn('tool-'+k,(lv?'<em>Lv.'+lv+'</em>':'')+art(k)+'<strong>'+facName(b.id,k)+'</strong><small>'+
        state+'</small>','ob-fac'+(lv?' ob-built':''),false,facName(b.id,k)+' '+state);
   }).join('');
   return '<div class="ob-facilities">'+cards+'</div>'+
     (x?btn('develop',globeBadge(3)+'<span>月面基地 Lv.'+b.port+'<small>出撃時の戦力を強化</small></span><b>'+(b.port===5?'最大':'拡張'+cost(6))+'</b>','ob-hub',b.port>=5||s.d.stock<6):
      b.id<3?arrow('ports','港 Lv.'+b.port+' ・ 移住者 '+b.pop+'人',design('yard')):'')
 }
 function training(s,b,c){
   if(!c.camp)return arrow('tool-barracks','兵舎を建てる',design('camp'));
   const fed=b.res?.food>=2,n=fed?2:4;
   return btn('train',c.troops===99?'駐留上限です':('訓練 +'+Math.min(c.camp*4,99-c.troops)+'兵'+cost(n)+(fed?' ＋ '+goodsIcon('food',15)+'食料2':'')),'ob-main',s.d.stock<n||c.troops>=99)
 }
 function facilityDetail(s,b,c,k){
   const lv=c[levels[k]]||0,name=facName(b.id,k),mine=k==='quarry',max=lv>=3;
   const req=requirements(lv);
   const missing=Object.keys(req).filter(g=>(b.res?.[g]||0)<req[g]);
   const barracks=k==='barracks';
   const descr=barracks?'この州に駐留する兵士を訓練します。':(mine&&c.rich?'鉱脈で産出量2倍。':'')+'建設後は'+unitTime+'ごとに自動で'+(mine?'採掘':'生産')+'します。';
   let h='<div class="ob-building">'+art(k)+'<div><b>'+name+' <em>'+(lv?'Lv.'+lv:'未建設')+'</em></b><p>'+descr+'</p></div></div>';
   if(lv)h+=line('現在',effect(b,c,k,lv));
   if(!max){
     h+=line('Lv.'+(lv+1),effect(b,c,k,lv+1))+'<div class="ob-spend">必要量　<small>'+svg('stock',15)+'物資5</small>'+Object.entries(req).map(([g,n])=>'<span class="'+((b.res?.[g]||0)<n?'ob-short':'')+'">'+goodsIcon(g,15)+goodsName[g]+n+'</span>').join('')+'</div>';
     if(missing.length){
       const f=transit(s);
       h+=missing.map(g=>{
         const short=Math.ceil(req[g]-(b.res?.[g]||0)),can=earthUnits(s,g);
         const arrived=f?.kind==='cargo'&&f.to===b.id&&f.resource===g;
         const how=arrived?'輸送中　'+remain(f.arrival):!can?'地球に在庫なし':f?'輸送を準備':'地球から '+Math.min(short,can)+' 個送る';
         return btn('import-'+g,goodsIcon(g)+'<span>'+goodsName[g]+'　あと '+short+'</span>'+how+svg('right',15),'ob-arrow',!can||arrived)
       }).join('');
     }
     h+=btn(k,s.d.stock<5?'物資があと '+(5-s.d.stock)+' 必要':(lv?name+'を強化':name+'を建設する'),barracks&&lv?'ob-secondary':'ob-main',!!missing.length||s.d.stock<5);
   }else h+=note('この施設は最大レベルです。');
   if(mine&&lv&&ms(c.jamUntil)<=now()&&b.mineAt)h+=arrow('store','次の自動採掘まで '+remain(b.mineAt),svg('clock',16));
   if(barracks&&lv)h+=training(s,b,c)+arrow('tool-march','隣の州から兵を集める',design('inf'));
   return h
 }
 function productionPanel(s,b,c){
   let h='<div class="ob-yieldtitle"><b>この州の生産</b><small>'+unitTime+'ごとの産出量</small></div>';
   for(const k of facilityKeys.slice(0,4)){
     const lv=c[levels[k]]||0,jam=k==='quarry'&&ms(c.jamUntil)>now();
     h+=btn('tool-'+k,art(k)+'<span>'+facName(b.id,k)+'</span><b>'+(jam?'停止中':lv?effect(b,c,k,lv):'建設する')+'</b>'+svg('right',14),'ob-yieldline');
   }
   if(b.id===3)h+=refuel(s);
   return h+arrow('store',place(s)+'全体の資源',svg('stock'))+arrow('freight','地球から資源を送る',design('send'));
 }
 function unitsPanel(s,b,c){
   return '<div class="ob-troops">'+art('barracks')+'<div><small>この州の駐留兵</small><strong>'+c.troops+' <em>/ 99兵</em></strong></div>'+
     '<b>兵舎 Lv.'+c.camp+'</b></div>'+training(s,b,c)+arrow('tool-march','隣の州から兵を集める',design('inf'))+
     (c.camp?arrow('tool-barracks','兵舎の建設・強化',design('camp')):'')+note('出撃先は地図で隣の敵地か空き地を選びます。')
 }
 function defensePanel(s,c){
   const d=s.d;
   return '<div class="ob-building">'+art('defense')+'<div><b>州の防衛</b><p>自動回復　'+(trial?'5秒':'5分')+'ごとに +'+(c.regen+1)+'</p></div></div>'+
     [['repair','修復','耐久 +30',3,c.hp>=c.defense],['fortify',c.defense===100?'要塞を建設':'要塞を強化','上限 +25',5,c.defense>=150],['regen','自動回復を強化','回復 +1',5,c.regen>=3]].map(([k,n,x,price,max])=>
       btn(k,'<span>'+n+'<small>'+x+'</small></span>'+(max?'最大':cost(price))+svg('right',15),'ob-arrow',max||d.stock<price)).join('')
 }
 function provinceMenu(s,b,c){
   const t=s.tool;
   if(t==='march')return orderPanel(s,b,c);
   if(t==='defense')return defensePanel(s,c);
   if(facilityKeys.includes(t))return facilityDetail(s,b,c,t);
   const tab=s.tab||'fac';
   const tabs=[['fac','gov','施設'],['production','mine','生産'],['army','sword','部隊']];
   return '<div class="ob-provtabs">'+tabs.map(([key,icon,name])=>btn('tab-'+key,design(icon,17)+name,tab===key?'ob-on':'',false,name)).join('')+'</div>'+
     (tab==='production'?productionPanel(s,b,c):tab==='army'?unitsPanel(s,b,c):facilities(s,b,c))
 }
 function ground(s){
   const d=s.d,b=target(s),p=s.planet;
   if(!b||!p)return overview(s);
   if(!s.detail)return '';
   const c=b.cells.find(v=>v.id===s.cell),moon=p===3;
   const own=owned(b),ft=transit(s),n=c?s.names[c.id]:'';
   let h='<div class="ob-soil ob-state">';
   if(!b.settled){
     const busy=c?.nation,blocked=p===2&&target(s,1)?.port<2;
     return h+'<div class="ob-title"><b>'+(n||'自動で選択')+'</b><span>'+(busy?'入植不可':place(s))+'</span>'+dismiss()+'</div>'+
       note(blocked?'火星の港をLv.2にすると移住できます。':busy?'すでに国があります。空き地を選びましょう。':'着陸後は兵舎と8兵でスタート。鉱山を建てると自動で採掘します。')+
       '<div class="ob-pair">'+big('settle',ft?.kind==='settle'&&ft.to===p?'移住中':moon?'基地をつくる':'移住する',price[p],blocked||!!busy||!!ft||d.stock<price[p])+btn('auto','自動で選ぶ')+'</div></div>';
   }
   if(!c){
     h+='<div class="ob-title"><b>'+place(s)+'　'+own.length+'州</b><span>'+own.reduce((n,v)=>n+v.troops,0)+'兵</span>'+dismiss()+'</div>'+
       note(own.length?'州をタップして開発や出撃。鉱脈のある州では採掘量が2倍になります。':'港は残っています。州を選んで5兵で再上陸できます。')+arrow('store',place(s)+'の資源',svg('stock'));
   }else{
     const jam=ms(c.jamUntil)>now(),banned=!!c.friendly||(!c.native&&!!c.nation&&d.lv<6);
     const t=!!c.mine?s.tool||'':'';
     const guard=c.mine?(t?'自国領':'自国領 ・ '+c.troops+'兵'):esc(c.nation||'未占領');
     const flag=c.mine&&EA.me?.n?.flag?ctx.flagBitmap?.(EA.me.n.flag)?.src:'';
     h+='<div class="ob-title">'+(flag?'<img class="ob-flag" alt="" src="'+esc(flag)+'">':'')+'<b>'+n+'</b><span>'+guard+'</span>'+(c.rich?'<small>'+svg('rock',15)+'鉱脈</small>':'')+
       (t?btn('homepanel',svg('back',18),'ob-back',false,'州の情報に戻る'):'')+dismiss()+'</div>'+
       '<div class="ob-vitals"><span>耐久 '+c.hp+' / '+c.defense+'</span><meter min="0" max="'+c.defense+'" value="'+c.hp+'"></meter>'+(c.mine&&!t?btn('tool-defense','修復・強化'+svg('right',13),'ob-fix'):'<b>'+c.troops+' 兵</b>')+'</div>'+
       (jam?note('採掘停止中 ・ あと '+remain(c.jamUntil)):'');
     if(c.mine){
       h+=provinceMenu(s,b,c);
     }else if(ft?.to===p&&ft.cell===c.id&&['attack','missile'].includes(ft.kind)){
       h+=note(ft.kind==='attack'?ft.units+'兵がこの州へ進軍中です。到着時の守備兵と耐久で結果が決まります。':'この州に弾道ミサイルが接近中です。')
     }else if(banned)h+=note(c.friendly?'友好関係にある国の領土です。':'他国との領土戦は文明Lv.6からです。');
     else h+=orderPanel(s,b,c);
   }
   if(!c?.mine||!s.tool)h+='<div class="ob-links">'+(c?.mine&&s.tab!=='production'?btn('freight',design('send',16)+'地球から輸送'):'')+btn('rules','領土戦のルール '+svg('right',15))+'</div>';
   return h+'</div>';
 }
 const dismiss=()=>btn('unselect',svg('close',19),'ob-clear',false,'州の選択を解除');
 function mapControls(s){
   const globe=s.projection==='globe',p=s.planet,b=target(s),d=s.d,ft=transit(s);
   const label=({normal:'領土',army:'兵力',ore:'鉱脈'})[s.layer];
   let tools='<div class="ob-format">'+btn('flat','2D',globe?'':'is-lit',false,'2D地図')+btn('sphere','3D',globe?'is-lit':'',false,'3Dの球体')+'</div>'+
     '<div class="ob-rail">'+btn('focus',svg('scan',19)+'<span>'+(b.settled?'自国':'中心')+'</span>','',false,b.settled?'自国の州へ':'着陸候補地へ')+
     btn('layer',svg('layers',19)+'<span>'+label+'</span>','',false,'地図表示を切り替える')+
     btn('near','＋','ob-plus',false,'拡大')+btn('far','−','ob-plus',false,'縮小')+'</div>';
   if(!s.detail){
     if(b.settled){
       if(owned(b).length&&!owned(b).some(c=>c.mineLv))tools+='<div class="ob-quick">'+btn('startmine',design('mine',16)+'鉱山を建てる')+'</div>';
     }else{
       const blocked=p===2&&target(s,1)?.port<2;
       tools+='<div class="ob-landing-tip">'+(blocked?'火星港 Lv.2 が必要':'空き地をタップ')+'</div>';
       if(!ft)tools+='<div class="ob-landing">'+(blocked?btn('toMars','火星の港へ','ob-main'):big('settle',p===3?'基地をつくる':'移住する',price[p],d.stock<price[p]))+'</div>';
     }
   }
   return tools;
 }
 function clearOrder(s){s.tab='fac';s.tool='';s.from=null;s.units=0}
 function pickCell(s,id){
   if(!active(s)||s.doing||s.mode!=='surface')return;
   H(4);clearOrder(s);s.cell=id;s.detail=true;s.fit=null;paint(s,true);
 }
 function raid(s){
   const d=s.d,p=s.planet,b=target(s),r=b?.raid;
   if(!p||p===3||!b)return note('火星やネレイドに移住すると、仲間と巨大な異星生物に挑めます。')+big('map','星図を見る');
   const dead=r&&r.hp<=0, attack=30+b.port*5+d.weapon*20, f=transit(s);
   let h='<div class="ob-boss ob-art'+p+(dead?' ob-down':'')+'"><div><small>'+place(s)+'　/　共同レイド</small><h2>'+bosses[p]+'</h2></div></div><div class="ob-soil">';
   if(!b.settled||!r)return h+note('この星に移住すると共同レイドに参加できます。')+big('map','移住先を確認')+'</div>';
   h+=line(dead?'討伐成功':r.contributors+'か国が参戦',r.hp+' / '+r.max+' HP')+
      '<div class="ob-life" role="progressbar" aria-label="異星生物の体力" aria-valuemin="0" aria-valuenow="'+r.hp+'" aria-valuemax="'+r.max+'"><i style="width:'+Math.max(0,Math.min(100,100*r.hp/r.max))+'%"></i></div>';
   if(dead){
     h+=note((r.mine?'討伐に貢献し、異星技術を獲得しました。':'次は一緒に挑もう。')+(r.next?' 次の出現まで '+remain(r.next):''))+big('forge','兵器開発へ');
   }else{
     const hits=Math.ceil(r.hp/attack);
     const status=f?f.kind==='raid'&&f.to===p?'艦隊が接近中':'ほかの作戦を実行中':d.stock<3?'物資があと '+(3-d.stock)+' 必要':'討伐に出撃　'+duration('raid');
     h+=line('自国の一撃',attack+' ダメージ')+note('自国だけならあと '+hits+' 回。討伐に参加した各国に異星技術を1つ支給。')+big('strike',status,3,!!f||d.stock<3);
   }
   h+='<h3>各国の与ダメージ</h3>'+line('自国',r.mine||0)+r.leaders.slice(0,5).map((v,i)=>line((i+1)+'　'+esc(v.nation),v.damage)).join('');
   return h+'</div>';
 }
 function forge(s){
   const d=s.d,tier=Math.min(3,d.weapon+1),mat=[0,1,2,4][tier],done=d.weapon===3;
   const ready=d.tech>0&&d.minerals[mat]>=2;
   const detail=done?'全兵器を開発済み':'次に開発できる兵器';
   let h='<div class="ob-boss ob-gun'+tier+'"><div><small>'+detail+'</small><h2>'+armaments[tier]+'</h2></div></div><div class="ob-soil">'+
     line('装備中',armaments[d.weapon])+line('領土戦 / レイド','+'+d.weapon*5+' / +'+d.weapon*20+' 火力');
   if(!done)h+=note('開発すると全艦隊の火力が領土戦で5、レイドで20上がります。')+
     '<div class="ob-recipe">'+btn('gettech',svg('scan')+'異星技術 <b>'+d.tech+' / 1</b> '+svg('right',14))+
     btn('view-'+mat,svg('rock')+minerals[mat]+' <b>'+d.minerals[mat]+' / 2</b> '+svg('right',14))+'</div>'+
     big('make',ready?armaments[tier]+'を開発する':'素材を集めよう',0,!ready);
   h+='<h3>各星の資源</h3>';
   for(const i of [3,1,2,4])h+=btn('view-'+i,'<span>'+place(s,i)+'</span><b>'+minerals[i]+'　'+d.minerals[i]+'</b>'+svg('right',16),'ob-item');
   return h+'</div>';
 }
 function fleet(s){
   const d=s.d;
   let h='<div class="ob-fleet ob-soil"><h2>進行中の作戦 <small>'+d.flights.length+'</small></h2>';
   h+=d.flights.map((f,i)=>({f,i})).sort((a,b)=>Number(b.f.mine)-Number(a.f.mine)||ms(a.f.arrival)-ms(b.f.arrival)).map(({f,i})=>btn('track-'+i,
    '<span>'+svg(f.kind==='scan'?'scan':'fleet',23)+'</span><div><b>'+esc(f.nation)+' ・ '+esc(labels[f.kind]||'航行中')+'</b><small>'+path(s,f)+'</small></div>'+remain(f.arrival),'ob-flight'+(f.mine?' is-mine':''))).join('')||note('今は航行中の艦隊がありません。');
   if(d.lv>=6)h+=btn('war',svg('shield')+'航路戦と増援 '+svg('right',15),'ob-sub');
   h+='<h3>最近の出来事</h3>';
   return h+(d.events.slice(0,12).map(e=>'<div class="ob-event"><time>'+new Date(e.at).toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Tokyo'})+'</time>'+esc(e.text)+'</div>').join('')||note('ここに宇宙での活動が記録されます。'))+'</div>';
 }
 function choose(s,p,mode='map'){
   if(!active(s)||s.doing)return;
   if(locked[p]>s.d.lv){toast('文明 Lv.'+locked[p]+' で開放されます');return}
   if(mode==='raid'&&s.d.lv<4){toast('共同レイドは文明 Lv.4 で開放されます');return}
   s.sheet='';s.direct=false;s.prevStore=null;s.sliding=false;s.picker=false;s.detail=false;s.fit=null;
   if(p!==s.planet){s.cell=-1;s.layer='normal'}
   clearOrder(s);
   if(mode==='surface'&&p!==s.planet&&target(s,p)?.settled){const tg=target(s,p);s.cell=tg.cells.find(c=>c.mine&&c.id===tg.home)?.id??owned(tg)[0]?.id??-1}
   s.planet=p;
   if(mode==='surface'&&p===0)return leave(s,'earth');
   if(p===4&&!s.d.discovery&&mode==='surface')mode='map';
   if(mode==='raid'&&(!p||p===3||!target(s,p)))s.planet=s.d.bodies.find(b=>b.raid&&b.settled)?.id||1;
   s.mode=mode;s.watch=null;
   paint(s,true);
 }
 function watchShip(s,f){
   if(!active(s)||s.doing||!f)return;
   if(locked[f.to]>s.d.lv)return toast('文明 Lv.'+locked[f.to]+' で開放されます');
   if(f.kind==='attack'){
     choose(s,f.to,'surface');s.cell=f.cell;s.detail=true;paint(s,true);centerCell(s,s.cell);return
   }
   clearOrder(s);s.mode='map';s.planet=f.to;s.cell=-1;s.watch=String(f.id);paint(s,true);
 }
 function paint(s,scroll=false){
   if(!active(s)||!s.d)return;
   const d=s.d,p=s.planet,b=target(s),f=transit(s);
   const book=$('obLedger');
   book.hidden=!s.sheet;s.root.dataset.book=s.sheet||'';
   if(s.sheet){ledger(s);if(scroll)book.scrollTop=0;return}
   if(book._last)setHTML(book,'');
   const offset=$('obTop').querySelector?.('.ob-scroll')?.scrollLeft||0;
   setHTML($('obTop'),header(s)+(['map','raid'].includes(s.mode)?selector(s):''));
   if(offset){const bar=$('obTop').querySelector('.ob-scroll');if(bar)bar.scrollLeft=offset}
   const dock=Object.keys(views).map((k,i)=>btn(k,svg(k,22)+'<span>'+tabNames[i]+'</span>',s.mode===k?'ob-on':'')).join('');
   setHTML($('obDock'),dock);
   s.root.dataset.mode=s.mode;s.root.dataset.detail=s.mode==='surface'&&s.detail?'open':'closed';
   if(s.mode==='surface'&&b&&p!==0&&!s.surface&&s.cell<0&&b.settled)s.cell=b.cells.find(c=>c.mine&&c.id===b.home)?.id??owned(b)[0]?.id??-1;
   const isMap=s.mode==='map',isSurface=s.mode==='surface'&&!!b&&p!==0;
   if(!isMap&&s.map){s.map.destroy();s.map=null}
   if(!isSurface&&s.surface){s.surface.destroy();s.surface=null}
   s.scene.hidden=!isMap&&!isSurface;
   if(isMap){
     const opts={state:d,lanes:s.lanes,selected:p,now,onSelect:i=>choose(s,i),onFlight:f=>watchShip(s,f),textures};
     if(!s.map){s.scene.replaceChildren();s.map=mountStarMap(s.scene,opts)}
     else s.map.update(opts);
   }
   if(isSurface){
     const seed=p===4?(d.discovery?.seed||0):0;
     if(s.named!==p+':'+seed){s.names=regions(p,seed);s.named=p+':'+seed}
     const opts={body:b,now,insets:s.insets,selected:s.detail?s.cell:-1,nations:EA.nat,flagBitmap:ctx.flagBitmap,onSelect:id=>pickCell(s,id),seed,texture:textures[p],names:s.names,projection:s.projection,overlay:s.layer};
     if(!s.surface){
       s.scene.innerHTML='<div id="obCanvas"></div><div id="obMapTools"></div>';
       s.surface=mountSurface($('obCanvas'),opts);
     }else s.surface.update(opts);
     setHTML($('obMapTools'),mapControls(s));
   }
   // 緊急度が最も高い防衛要請を優先する。配列の並び順には依存しない。
   const incoming=d.flights.reduce((first,v)=>!v.mine&&['attack','missile'].includes(v.kind)&&
     (!first||ms(v.arrival)<ms(first.arrival))&&target(s,v.to)?.cells.some(c=>c.id===v.cell&&c.mine)?v:first,null);
   const transitBar=s.mode==='fleet'?'':incoming?btn('alert-'+incoming.to+'-'+incoming.cell,'<b>防衛要請</b><span>'+place(s,incoming.to)+' '+province(s,incoming.to,incoming.cell)+'</span>'+remain(incoming.arrival),'ob-travel ob-alert'):f?btn(f.kind==='attack'?'track-'+d.flights.indexOf(f):'map',stats(s,f),'ob-travel'):'';
   let h=({map:overview,surface:ground,raid,forge,fleet})[s.mode](s);
   setHTML(s.below,(s.warning?'<div role="status" class="ob-warn">'+esc(s.warning)+'</div>':'')+transitBar+h);
   if(scroll){$('obBody').scrollTop=0;s.below.scrollTop=0}
   if(isSurface)fitSelection(s);
 }
 function feedback(s,prev,after){
   if(!prev)return;
   const f=prev.flights.find(f=>f.mine&&ms(f.arrival)<=ms(after.now));
   if(!f)return;
   const b=target(s,f.to),z=target({d:prev},f.to),c=b?.cells.find(v=>v.id===f.cell);
   let msg;
   if(f.kind==='cargo'&&b?.settled){
     msg=b.name+'に'+(goodsName[f.resource]||'資源')+'を'+count(f.units)+'届けました。';
   }else if(f.kind==='settle'&&b?.settled){
     msg=b.name+'に到着しました';
     if(s.planet===f.to&&s.mode==='map'&&!s.watch){s.mode='surface';s.cell=b.home??-1;s.detail=false;s.fit=null}
   }else if(f.kind==='scan'&&after.discovery)msg='新しい星「'+after.discovery.name+'」を発見！';
   else if(f.kind==='raid'){
     const hit=Math.max(0,(b?.raid?.mine||0)-(z?.raid?.mine||0));
     msg=after.tech>prev.tech?'討伐成功！　異星技術 +1':hit?'命中！　'+hit+' ダメージ':'討伐艦隊が帰還しました';
   }else if(f.kind==='attack'||f.kind==='missile'){
     // A later event in the global feed can belong to another country's fleet.
     const address=(b?.name||'現地')+' '+province(s,f.to,f.cell);
     msg=address+(c?.mine?'を占領しました':c?'　現在の耐久 '+c.hp+' / '+c.defense+(ms(c.jamUntil)>ms(after.now)?'　採掘停止中':''):'　作戦終了');
   }
   if(msg){toast(String(msg).slice(0,85));H(16);SFX(after.tech>prev.tech||c?.mine||b?.settled&&f.kind==='settle'?'win':'open')}
 }
 async function query(s,action='read',id=0,cell=-1,order=null){
   if(s.loading||!active(s))return;
   s.loading=true;
   const old=s.d;
   const rpc=async(a,revision=old?.rev)=>{let timeout;try{
     const req=sb.rpc('ax_orbit',{p_w:s.world,p_do:a,p_place:a==='read'?0:id,p_cell:a==='read'?-1:cell,p_rev:a==='read'?null:revision,...(order&&a===action?order:{})});
     const res=a==='read'?await Promise.race([req,new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),10000)})]):await req;
     if(res?.data&&!res.error)return res.data;
   }catch(e){}finally{clearTimeout(timeout)}
   return {ok:false,msg:'接続できませんでした。しばらくしてから再度確認してください。'}};
   try{
     let d=await rpc(action);
     if(!active(s))return;
     let problem='';
     // Only a rejected revision can be retried. Background traffic can finish
     // during confirmation. Recheck the recipe or exact civilian destination.
     if(d.stale&&['forge','scan','settle'].includes(action)){
       const fresh=await rpc('read');if(!active(s))return;
       const mat=[1,2,4][old.weapon];
       if(fresh.ok&&fresh.wid===s.world&&fresh.lv===old.lv){
         const exactRecipe=action==='forge'&&fresh.weapon===old.weapon&&fresh.tech>0&&fresh.minerals[mat]>=2;
         const sameTeam=!!old.alliance&&old.alliance===fresh.alliance;
         const body=target({d:fresh},id),prior=target({d:old},id);
         const scan=action==='scan'&&sameTeam&&!fresh.discovery&&fresh.stock>=10;
         const settle=action==='settle'&&body&&prior&&!body.settled&&!prior.settled&&body.name===prior.name&&
           (id!==4||sameTeam&&fresh.discovery?.seed===old.discovery?.seed)&&
           (cell===-1||!body.cells.find(c=>c.id===cell)?.nation)&&fresh.stock>=price[id];
         if(exactRecipe||((scan||settle)&&!transit({d:fresh}))){
           d=await rpc(action,fresh.rev);if(!active(s))return;
         }
       }
     }
     if(!d.ok&&action!=='read'){
       problem=d.msg||'状況が変わりました。';
       d=await rpc('read');if(!active(s))return;
     }
     if(!d.ok||d.wid!==s.world){
       s.warning=problem||d.msg||'世界をもう一度選択してください。';
       if(old)paint(s);
       else setHTML(s.below,'<div class="ob-soil">'+note(esc(s.warning))+btn('retry','もう一度確認','ob-sub')+'</div>');
       s.next=Date.now()+15000;
       return;
     }
     if(problem)s.warnUntil=Date.now()+5800;
     s.d=d;
     if(EA.me?.n&&d.earthRes&&goods.some(k=>EA.me.n.res?.[k]!==d.earthRes[k])){
       EA.me.n.res={...EA.me.n.res,...d.earthRes};ctx.resBar?.()
     }
     if(action==='cargo'&&!problem){
       s.sheet='';s.direct=false;s.cell=-1;s.detail=false;s.tool='';s.fit=null;
       s.planet=id;s.mode='map';s.watch=null;s.picker=false;
     }
     s.warning=problem||(action==='read'&&s.warnUntil>Date.now()?s.warning:'');s.offset=ms(d.now)-Date.now();
     if(d.lv<locked[s.planet])s.planet=d.lv>=4?1:3;
     // 未発見の連合星は地図ではなく星図に戻し、探査への案内を表示する。
     if(s.mode==='surface'&&s.planet===4&&!target(s))s.mode='map';
     if(s.mode==='surface'&&!old&&s.cell<0)s.cell=target(s)?.home??-1;
     if(problem)toast(String(problem));
     if(!problem&&action!=='read'){
       H(10);SFX(action==='forge'?'win':'open');
       if(d.msg)toast(String(d.msg).slice(0,85));
       if(action==='settle'||action==='scan'){s.mode='map';s.cell=-1;s.detail=false;s.picker=false}
       if(action==='forge')s.watch=null;
       if(['march','attack'].includes(action))clearOrder(s);
     }
     feedback(s,old,d);
     const pending=transit(s),due=[...d.flights.filter(f=>f.mine||['attack','missile'].includes(f.kind)&&target(s,f.to)?.cells.some(c=>c.id===f.cell&&c.mine)).map(f=>ms(f.arrival)),
       ...d.bodies.flatMap(b=>[ms(b.mineAt),ms(b.raid?.next),...b.cells.map(c=>ms(c.jamUntil))])].filter(t=>t>now());
     const interval=trial?(pending||s.mode==='raid'?1050:2700):s.mode==='raid'?6500:s.mode==='map'||s.mode==='fleet'?12000:15000;
     s.next=Date.now()+Math.max(350,Math.min(interval,...due.map(t=>t-now()+30)));
     paint(s,!!old&&['settle','cargo'].includes(action));
     if(old&&s.mode==='raid'&&target(s)?.raid?.hp<target({d:old},s.planet)?.raid?.hp){
       const boss=s.root.querySelector('.ob-boss');
       if(boss&&!matchMedia('(prefers-reduced-motion: reduce)').matches)boss.animate([{filter:'brightness(1.65)'},{filter:'none'}],{duration:440});
     }
   }finally{s.loading=false}
 }
 function tick(){
   const s=session;
   if(!s)return;
   if(!active(s)){reset();if(EA.panelKey==='ax-orbit')closePanel();return}
   if(suspended())return;
   for(const el of s.root.querySelectorAll('time[data-arrives]')){
     const text=clockText(+el.dataset.arrives-now());
     if(text!==el.textContent)el.textContent=text;
   }
   if(!s.loading&&!s.doing&&Date.now()>=s.next&&!$('eaModal').classList.contains('on'))query(s);
 }
 async function act(s,a){
   if(s.doing)return;
   H(5);
   if(['civ','earth','close','menu','ports','war'].includes(a))return leave(s,a);
   if(a==='retry')return query(s);
   const d=s.d;if(!d)return;
   const [key,num]=a.split('-'),p=s.planet,b=target(s);
   if(key==='backstore'){
     s.dest=s.prevStore;s.prevStore=null;s.sheet='store';s.sliding=false;
     return paint(s,true)
   }
   if(key==='returnmap'){
     s.sliding=false;
     if(s.direct)return leave(s,'earth');
     s.sheet='';return paint(s);
   }
   if(['store','stock','freight','import'].includes(key)){
     s.prevStore=s.sheet==='store'?s.dest:null;
     if(!s.sheet)s.dest=p;
     if(key==='stock'||key==='import')s.load=Math.max(0,goods.indexOf(num));
     s.sheet=key==='store'||key==='stock'?'store':'freight';
     s.amount=10;
     if(key==='import'){
       const c=owned(b).find(cell=>cell.id===s.cell);
       const required=requirements(c?.[levels[s.tool]]||0)[num]||1;
       s.amount=Math.max(1,Math.ceil(required-(b.res?.[num]||0)))
     }
     s.sliding=false;s.picker=false;return paint(s,true);
   }
   if(key==='dest'){
     if(target(s,+num)?.settled)s.dest=+num;
     return paint(s);
   }
   if(key==='load'&&goods[+num]){
     s.load=+num;s.amount=10;return paint(s)
   }
   if(['lesscargo','morecargo','maxcargo'].includes(key)){
     const max=capOf(s),value=Math.min(s.amount,max);
     s.amount=key==='maxcargo'?max:Math.min(max,Math.max(1,value+(key==='morecargo'?1:-1)));
     return paint(s);
   }
   if(key==='tab'){clearOrder(s);s.tab=num;return paint(s,true)}
   if(key==='switch'){s.picker=!s.picker;return paint(s)}
   if(key==='toMars'){reset();return goto('ports',1)}
   if(key==='surface'&&s.mode==='surface'&&b){
     if(s.detail)return act(s,'unselect');
     const home=owned(b).find(v=>v.id===b.home)||owned(b)[0];
     pickCell(s,home?.id??-1);if(home)centerCell(s,home.id);return;
   }
   if(key==='alert'){
     const id=Number(a.split('-')[2]),planet=target(s,+num);
     if(!planet?.cells.some(c=>c.id===id&&c.mine)||locked[+num]>d.lv)return;
     choose(s,+num,'surface');s.cell=id;s.detail=true;s.tool='defense';paint(s,true);centerCell(s,id);return
   }
   if(key==='pick')return choose(s,+num,s.mode==='surface'?'surface':s.mode==='raid'&&[1,2,4].includes(+num)&&target(s,+num)?'raid':'map');
   if(key==='view')return choose(s,+num,'surface');
   if(key==='track')return watchShip(s,d.flights[+num]);
   if(key==='unwatch'||key==='auto'||key==='unselect'){clearOrder(s);s.watch=null;s.cell=-1;s.detail=false;s.fit=null;return paint(s,true)}
   if(key==='flat'||key==='sphere'){s.projection=key==='flat'?'map':'globe';return paint(s)}
   if(key==='near'||key==='far')return s.surface?.zoom(key==='near'?1.35:1/1.35);
   if(key==='layer'){
     s.layer=({normal:'army',army:'ore',ore:'normal'})[s.layer];return paint(s)
   }
   if(key==='startmine'){
     const mine=owned(b);
     const home=mine.find(c=>c.rich)||mine.find(c=>c.id===b.home)||mine[0];
     if(!home)return;
     clearOrder(s);s.cell=home.id;s.detail=true;s.tool='quarry';s.fit=null;
     paint(s,true);return centerCell(s,home.id)
   }
   if(key==='focus'){
     const id=b.cells.find(v=>v.mine&&v.id===b.home)?.id??owned(b)[0]?.id??b.home??32;
     if(b.settled)pickCell(s,id);else if(s.detail){s.cell=-1;s.detail=false;paint(s,true)}return centerCell(s,id)
   }
   if(key==='tool'||key==='homepanel'){
     s.tool=num||'';s.units=0;s.from=null;return paint(s,true)
   }
   if(['less','plus','half','all'].includes(key)){
     const c=b.cells.find(v=>v.id===s.cell);if(!c)return;
     const {units,cap}=route(s,b,c);
     s.units=Math.max(1,Math.min(cap,({less:units-1,plus:units+1,half:Math.floor(cap/2),all:cap})[key]));
     return paint(s);
   }
   if(key==='gettech'||key==='raid')return choose(s,p,'raid');
   if(key in views)return choose(s,p,key);
   if(key==='rules')return confirmEa('領土戦のルール','鉱山を建てると自動で採掘します。鉱脈のある州なら産出量は2倍です。兵舎で訓練し、上下左右で隣り合う州へ行軍します。敵の耐久を0にすると占領。ミサイルは最低1残して採掘を止めます。防衛設備で耐久と自動回復を強化できます。','わかった');
   if(s.loading){toast('最新の状況を確認中です');return}
   const cell=s.cell,title=target(s)?.name||names[p];
   const op=({strike:'raid',make:'forge'})[key]||key;
   let order=null,actionDetail='';
   if(op==='cargo'){
     const to=target(s,s.dest),k=goods[s.load],amt=Math.min(s.amount,capOf(s));
     if(!to?.settled||!k||!Number.isSafeInteger(amt)||amt<1||transit(s)||s.sheet!=='freight')return;
     order={p_from:s.load,p_units:amt};
     actionDetail='地球の'+goodsName[k]+'を'+amt+'個積み、'+to.name+'へ送ります。地球の在庫は '+earthBalance(s,k)+' → '+earthBalance(s,k,amt)+'。到着まで'+duration(op)+'です。';
   }
   if(op==='march'||op==='attack'){
     const dest=b.cells.find(v=>v.id===cell);if(!dest)return;
     const {from,units,hit}=route(s,b,dest);if(!from||!units)return;
     order={p_from:from.id,p_units:units};
     actionDetail=(from.id===-1?'港':s.names[from.id])+'から'+s.names[cell]+'へ'+units+'兵を送ります。'+(op==='attack'?'物資4を使用。'+duration(op)+'で到着し、予想ダメージは'+hit+'です。':'移動は無料です。');
   }
   const confirms={
     cargo:['資源輸送の確認',actionDetail,'出発する'],
     settle:[title+(p===3?'に基地をつくる':'へ移住する'),'着陸地は'+(cell>=0?province(s,p,cell):'自動選択')+'。'+(target(s,origins[p])?.name||'地球')+'から物資'+price[p]+'を使い、'+duration(op)+'で到着します。元の国と拠点はすべて残ります。'+(p===3?'':'Lv.6では他国に領土を奪われる場合があります。'),'出発する'],
     missile:[s.names?.[cell]+'に弾道ミサイルを発射','物資6を使い、耐久を35減らします。最低1残り、採掘は'+(trial?'20秒':'1時間')+'停止します。','発射する',true],
     attack:[title+'で地上戦を開始',actionDetail,'出撃する',true],
     march:['駐留兵を移動',actionDetail,'移動する'],
     scan:['探査船を出す','物資10を使い、'+duration(op)+'かけて連合軍のための星を探します。','探査を始める'],
     forge:[armaments[d.weapon+1]+'を開発','異星技術1個と'+minerals[[1,2,4][d.weapon]]+'2個を使い、全艦隊に配備します。','開発する']
   };
   s.doing=true;s.root.setAttribute('aria-busy','true');
   try{
     if(confirms[op]&&!await confirmEa(...confirms[op]))return;
     if(!active(s)||s.d!==d||!alive()||suspended())return;
     await query(s,op,op==='forge'?0:op==='cargo'?s.dest:p,['attack','repair','missile','regen','fortify','settle','quarry','barracks','farm','power','works','train','march'].includes(op)?cell:-1,order);
   }finally{s.doing=false;s.root.removeAttribute('aria-busy')}
 }
 return {open,reset,tick};
}
