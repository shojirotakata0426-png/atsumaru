// 地球戦争・兵器工房。ここでの計算は試着用。保存、費用、配備時の性能はサーバーで確定する。
const kinds={arm:['戦車','機甲師団',400,400,'暁'],art:['大砲','砲兵旅団',300,300,'轟'],air:['航空機','航空団',900,600,'飛燕'],nav:['戦艦','艦隊',1100,800,'潮騒']};
const frame=['強襲型','装甲型','高速型'],core=['熔火','氷晶','雷光','恒星'],chip=['照準器','重装盾','推進器','レーダー'];
const colors=['#ffa169','#8cceff','#c4a2ff','#ffd070'];
const zone=['平野・砂漠・草原','山岳・高原・ツンドラ・氷原','森林・熱帯雨林・湿地','海沿い'];
const skills=[['灼熱の一撃','陽炎の盾','熱風加速','紅蓮の陣'],['氷槍','氷晶城壁','雪上滑走','白夜の陣'],['落雷','電磁障壁','紫電一閃','雷雲の陣'],['流星弾','星海の盾','光速航行','星環の陣']];
const labels=['火力','防御','機動'],modes=['本体','動力コア','制御装置'];
const mod=[[2,0,0],[0,2,0],[0,0,3],[1,1,1]],base=[[4,0,0],[0,4,0],[0,0,5]];
const skillPower=[[[10,0,0],[0,12,0],[0,0,18],[6,6,0]],[[13,0,0],[0,16,0],[0,0,24],[8,8,0]]];
const active=d=>d.m===3?Math.min(...d.p)>=3:d.p[d.m]>=6;
const skill=p=>skillPower[+active(p)][p.m];
const req=m=>m===3?'全項目に3pt以上':labels[m]+'に6pt以上';
const stat=d=>d.p.map((x,i)=>x+base[d.h][i]+mod[d.c][i]+mod[d.m][i]);
const effect=a=>a.map((v,i)=>v?labels[i]+' +'+v+'%':'').filter(Boolean).join(' / ');
const ids=d=>[d.k+d.h,'core'+d.c,'chip'+d.m];
const names=d=>[frame[d.h],core[d.c],chip[d.m]];
const price=id=>id.length===4?kinds[id.slice(0,3)][2]+200*Number(id[3]):200+100*Number(id[4]);
const slots=['h','c','m'];
const asset=id=>'geo/forge/'+id+'.webp';
const image=(id,cls='',filter='')=>`<img alt="" class="${cls}" draggable="false" src="${asset(id)}" style="filter:${filter||'none'}">`;
const paths={
 back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5L5 19',edit:'M4 16l12-12 4 4L8 20H4zM13 7l4 4',coin:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M9 12l3-4 3 4-3 4z',
 box:'M3 7l9-4 9 4v11l-9 4-9-4zM3 7l9 4 9-4M12 11v11M8 5l9 4',ok:'M4 12l5 5L20 6',reset:'M3 11a9 9 0 1 1 2 7M3 4v7h7',
 palette:'M21 11a9 9 0 1 0-9 10c4 0 0-5 4-5s5-2 5-5M7 10v1m4-5v1m5 1v1m-9 6v1',
 flame:'M12 2c-1 7-7 7-7 13a7 7 0 0 0 14 0c0-3-1-5-3-7 0 2-1 3-2 3 1-4 0-6-2-9zM12 14l-2 4a2 2 0 0 0 4 0z',
 shield:'M12 2L4 5v6q0 7 8 11 8-4 8-11V5zM12 6v11',fast:'M4 5l6 7-6 7m9-14 6 7-6 7',minus:'M5 12h14',plus:'M5 12h14M12 5v14',
 fusion:'M2 12l10-10 10 10-10 10zM8 12l4-4 4 4-4 4z',tip:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 11v5m0-9v.5',
 arm:'M2 14h16l3 3-3 3H5l-3-3zM6 14l2-6h8l3 6M10 10H1M7 17h.1m4 0h.1m4 0h.1',
 art:'M3 20a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M8 17l13-9M7 14l4-3 3 4M10 18h11',
 air:'M12 2l2 3v5l8 5v2l-8-2v4l2 2h-8l2-2v-4l-8 2v-2l8-5V5z',nav:'M2 13l10-3 10 3-4 6H6zM6 11V7h12v4M10 7V3h4v4M12 11v7',
};
const icon=(k,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const btn=(a,label,cls='',disabled=false,alt='')=>`<button type="button" class="${cls}" data-forge="${a}" ${disabled?'disabled':''} ${alt?'aria-label="'+alt+'"':''}>${label}</button>`;
const cash=n=>n>=100?Number((n/100).toFixed(2)).toLocaleString('ja-JP',{maximumFractionDigits:2})+'億ドル':Math.floor(n)+'百万ドル';
const empty=()=>({rev:0,designs:[],owned:[],active:{}});
const blank=k=>({k,h:0,c:k==='nav'?3:0,m:k==='air'?2:0,paint:0,p:[4,3,2],name:kinds[k][4]});
const spec=d=>({k:d.k,h:d.h,c:d.c,m:d.m,paint:d.paint,p:d.p.slice(),name:d.name.trim()});
// v323：できた兵器をツナガルに見せる（ツナガルの結果カードのしくみを使う。国名や数の多い情報は入れない）
const tgLink=x=>{const st=x.stats||stat(x);const r=frame[x.h]+'の'+kinds[x.k][0]+'　火力+'+st[0]+'% 防御+'+st[1]+'% 機動+'+st[2]+'%　特殊能力「'+skills[x.c][x.m]+'」';
 return 'https://tsunagaru-578.pages.dev/?share=1&t='+encodeURIComponent('兵器工房「'+x.name+'」')+'&r='+encodeURIComponent(r.slice(0,88))+'&u='+encodeURIComponent('https://atsumaru-7sn.pages.dev/?from=tsunagaru_forge')+'&c='+encodeURIComponent(colors[x.c]);};
const tgBtn=(x,cls='')=>`<a class="fg-tg ${cls}" href="${tgLink(x)}" target="_blank" rel="noopener"><svg width="16" height="16" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="3.4" aria-hidden="true"><circle cx="15" cy="20" r="9.5"/><circle cx="25" cy="20" r="9.5"/></svg>ツナガルに見せる</a>`;
const paintNames=['標準','紅蓮','蒼天','翡翠','紫苑','モノクロ'];
const paintColors=['#f3e1bd','#ff6568','#70b5ff','#69f3c7','#c795ff','#a9b7c4'];

export function openForge({EA,$,esc,panel,back,refreshMe,hud,sb,H,SFX,paint,initKind}){
 const n=EA.me.n,w=EA.wid,uid=n.uid,founded=n.founded;
 let st=n.tech?._forge||empty(),money=+n.money,screen='new',overlay='',slot=0,pending=false,error='',done=0;
 const drafts={},undo={};let before=null,modalTrigger='';
 for(const k of Object.keys(kinds))drafts[k]=blank(k);
 let d=drafts[initKind||'arm'];
 panel('forge','<div id="fgRoot"></div>',true);
 const r=$('fgRoot');
 const valid=()=>r.isConnected&&EA.on&&EA.panelKey==='forge'&&w===EA.wid&&EA.me?.n?.uid===uid&&EA.me.n.founded===founded&&EA.me.n.alive;
 const get=id=>st.designs.find(x=>x.id===id);
 const vehicle=(x,cls='')=>image(x.k+x.h,cls,paint(x));
 const todo=()=>ids(d).filter(id=>!st.owned.includes(id));
 const total=()=>todo().reduce((a,id)=>a+price(id),kinds[d.k][3]);
 const left=()=>12-d.p.reduce((a,b)=>a+b,0);
 const current=()=>get(st.active[d.k]);
 const equipCount=k=>(EA.world?.armies||[]).filter(a=>a.k==='u:'+uid).reduce((a,b)=>a+(b.units?.[k]||0),0);
 const head=()=>`<div class="fg-head">${btn('back',icon('back',22),'fg-square',pending,'戻る')}<b>${screen==='new'?'兵器工房':'保管庫'}</b><span>${icon('coin',17)}${cash(money)}</span>${btn(screen==='new'?'store':'resume',screen==='new'?icon('box')+'保管庫':'設計へ','fg-link',pending)}</div>`;
 function stage(x,ready=false){
   return `<div class="fg-stage" style="--flare:${colors[x.c]}">
    <div class="fg-floor"></div><div class="fg-model">${vehicle(x)}</div>
    ${ready?`<b class="fg-sign">${esc(x.name)}</b>`:btn('rename',esc(x.name)+icon('edit',15),'fg-sign',false,'兵器名を変更　'+esc(x.name))+btn('paint',icon('palette',19)+'塗装','fg-coat')}
    <span class="fg-code">${({arm:'MBT',art:'HOW',air:'FTR',nav:'BB'})[x.k]} – 0${x.h+1}</span>
   </div>`;
 }
 const ability=(x,small=false,detail=false)=>`<div class="fg-skill" style="--flare:${colors[x.c]}">
  <span class="fg-gem">${image('core'+x.c)+image('chip'+x.m,'fg-inset')}</span>
  <span><b>${skills[x.c][x.m]}${active(x)?'<em>覚醒</em>':''}</b>
  <small>${zone[x.c]}で${effect(x.boost||skill(x))}</small>
  ${small?'':`<small>${active(x)?'覚醒条件を達成':req(x.m)+'で覚醒'}</small>`}</span>${small||detail?'':icon('next',16)}</div>`;
 // 地形が違う能力を足し合わせない。通常時と試着した機体の発動地形での差を分ける。
 function compare(x,withSkill=false){
   const old=get(st.active[x.k]);
   if(!old||old.id===x.id)return '';
   const live=x.stats||stat(x),was=old.stats||stat(old);
   const diff=live.map((v,i)=>v-was[i]+(withSkill?(x.boost||skill(x))[i]-(x.c===old.c?(old.boost||skill(old))[i]:0):0));
   return '<div class="fg-compare"><b>'+(withSkill?'発動時の差':'配備中との差')+'</b>'+diff.map((n,i)=>'<span>'+labels[i]+'<b'+(n<0?' style="color:#ffaba4"':!n?' style="color:var(--dim)"':'')+'>'+(n>0?'＋':'')+n+'%</b></span>').join('')+'</div>';
 }
 function tune(){
  return `<div class="fg-tune"><div class="fg-line"><b>性能配分</b><span>残り <strong>${left()}</strong> / 12 pt</span>${(undo[d.k]?btn('undo',icon('reset',14)+'元に戻す'):btn('reset',icon('reset',14)+'リセット'))+btn('auto','おまかせ')}</div>
  ${labels.map((label,i)=>`<div class="fg-stat" style="--tone:${['#ff9566','#78b9ff','#6ce5c6'][i]}">
  <b>${icon(['flame','shield','fast'][i],16)}${label}</b>
  ${btn('sub:'+i,icon('minus'),'fg-step',!d.p[i],label+'を減らす')}
  <div class="fg-bar">${Array.from({length:8},(_,j)=>`<i class="${j<d.p[i]?'filled':''}"></i>`).join('')}</div>
  <span>${d.p[i]}<small>pt</small></span>
  ${btn('add:'+i,icon('plus'),'fg-step',!left()||d.p[i]===8,label+'を増やす')}<strong>+${stat(d)[i]}%</strong></div>`).join('')}${compare(d)}</div>`;
 }
 function design(){
  return `<div class="fg-tabs">${Object.keys(kinds).map(k=>btn('type:'+k,icon(k,21)+kinds[k][0],d.k===k?'chosen':'')).join('')}</div>
  ${stage(d)}
  <div class="fg-body">
   <div class="fg-line"><b>パーツ選択</b>${btn('guide',icon('tip',15)+'作り方','fg-help')}</div>
   <div class="fg-parts">${ids(d).map((id,i)=>btn('slot:'+i,`<span>${modes[i]}${icon('next',13)}</span>${i===0?vehicle(d):image(id)}<b>${names(d)[i]}</b>`,'fg-part',false,modes[i]+'を選ぶ')).join('')}</div>
   ${tune()}
   ${btn('skills',ability(d),'fg-skillbtn',false,'特殊能力を選ぶ')}
  </div>`;
 }
 function foot(){
  const full=st.designs.length>=9;
  const tip=left()?'残り'+left()+'ptを振り分けよう':money<total()?cash(total()-money)+' 不足':todo().length?'未購入のパーツ'+todo().length+'点を含む':'購入済みパーツを使用';
  return `<div class="fg-foot">${full?btn('store','保管庫を整理する　9 / 9','fg-go'):btn('confirm',`<b>製造して配備</b><span>${icon('coin')}${cash(total())}</span>`,'fg-go',pending||!!left()||total()>money)}
    <div>${full?'未配備の兵器を廃棄すると空きができます':tip}</div></div>`;
 }
 function store(){
   return `<div class="fg-body fg-shelf"><div class="fg-line"><b>保有兵器　${st.designs.length} / 9</b>${btn('new',icon('plus',16)+'新しく作る')}</div>
   <p>各兵種に1機種ずつ配備できます。全ての同じ兵種に自動で反映され、入れ替えは無料です。</p>
   ${st.designs.length?'':`<div class="fg-empty">${vehicle(d)}まだ兵器がありません。${btn('new','最初の1機を作る','fg-go')}</div>`}
   ${st.designs.slice().reverse().map(x=>{
      const on=x.id===st.active[x.k];
      return `<article class="fg-card ${on?'fitted':''}"><div class="fg-summary">${vehicle(x)}
       <span><small>${kinds[x.k][0]} ・ ${frame[x.h]}</small><b>${esc(x.name)}</b></span>${on?'<em>配備中</em>':''}</div>
       <div class="fg-numbers">${labels.map((l,i)=>`<span>${l} <b>+${x.stats[i]}%</b></span>`).join('')}</div>
       ${ability(x,true)}
       <div class="fg-row">${btn('copy:'+x.id,'改造して新造')+btn(on?'release:'+x.id:'scrap:'+x.id,on?'配備解除':'廃棄',on?'':'fg-red')+(on?'':btn('equip:'+x.id,'配備する','fg-lit'))}</div>${tgBtn(x)}
      </article>`;
   }).join('')}</div>`;
 }
 function chooser(){
   const list=[frame,core,chip][slot],key=slots[slot],id=ids(d)[slot];
   const currentOwned=st.owned.includes(id);
   return sheet(modes[slot]+'を選ぶ',`<p>タップで試着。購入したパーツはこの国で何度でも使えます。</p>
    <div class="fg-options">${list.map((label,i)=>{
     const x={...d,[key]:i},a=ids(x)[slot];
     return btn('try:'+i,`${slot?image(a):vehicle(x)}<span><b>${label}</b><small>${effect((slot?mod:base)[i])}</small>${slot?`<small>${slot===1?zone[i]+'で発動':skills[x.c][i]+' / '+effect(skill(x))}</small>`:''}</span>
     <strong>${st.owned.includes(a)?'購入済':cash(price(a))}</strong>`,i===d[key]?'chosen':'');
   }).join('')}</div>
   <div class="fg-row">${!currentOwned?btn('purchase',money>=price(id)?cash(price(id))+'で購入':'資金不足','',money<price(id)):''}${btn('apply','設計に使う','fg-lit')}</div>`);
 }
 function sheet(title,body){
   return `<div class="fg-mask" data-forge="dismiss"></div><section class="fg-sheet" role="dialog" aria-modal="true" aria-label="${title}"><div class="fg-sheethead"><b>${title}</b>${btn('dismiss',icon('close',22),'fg-square',pending,'閉じる')}</div>${body}</section>`;
 }
 function pop(){
   if(overlay==='choose')return chooser();
   if(overlay==='guide')return sheet('兵器の作り方',`<div class="fg-notes">
    <b>01　パーツを試す</b><p>本体で形、コアで発動する地形、制御装置で特殊能力の効果を決めます。試着は無料。パーツ代は初回のみです。</p>
    <b>02　性能を調整する</b><p>12ptを3項目に振り分けます。1ptにつき1%上昇。表示はパーツと配分の合計です。特殊能力をタップすると16通りの組み合わせを試せます。</p>
    <b>03　製造して配備する</b><p>今いる部隊と今後生産する同じ兵種に適用。部隊自体は「軍事」の「生産」で作ります。機動は行軍速度です。混成部隊は最も遅い兵種に合わせ、海上輸送は艦隊の機動が反映されます。</p>
    <p>保管庫は9枠。配備の入れ替えは無料です。国を作り直すと購入品もリセットされます。</p></div>`+btn('dismiss','設計に戻る','fg-go'));
   if(overlay==='rename')return sheet('兵器名を決める',`<input id="fgName" type="text" autocomplete="off" aria-label="兵器名" maxlength="10" value="${esc(d.name)}"><p>日本語や英数字を含む10文字まで</p>`+btn('saveName','決定','fg-go'));
   if(overlay==='paint')return sheet('塗装を選ぶ',stage(d,true)+`<div class="fg-paints">${paintNames.map((x,i)=>btn('dye:'+i,`<i style="background:${paintColors[i]}"></i>${x}`,i===d.paint?'chosen':'')).join('')}</div>`+btn('apply','この塗装にする','fg-go'));
   if(overlay==='skills')return sheet('特殊能力の組み合わせ',`<p>コアと制御装置をひとつずつ選んで、能力を作ろう。</p>
     ${[core,chip].map((list,j)=>`<div class="fg-line"><b>${modes[j+1]}</b><span>${j?'効果':'発動条件'}</span></div>
       <div class="fg-combos">${list.map((x,i)=>btn((j?'m:':'c:')+i,image((j?'chip':'core')+i)+x,d[j?'m':'c']===i?'chosen':'')).join('')}</div>`).join('')}
     ${ability(d,false,true)}
     <div class="fg-compare"><b>発動時の合計</b>${labels.map((l,i)=>`<span>${l}<b>+${stat(d)[i]+skill(d)[i]}%</b></span>`).join('')}</div>
     ${compare(d,true)}
     <p>${current()?'「'+esc(current().name)+'」も同じ地形で比較。':''}${active(d)?'覚醒中。':req(d.m)+'で「'+effect(skillPower[1][d.m])+'」に強化。'}${d.k==='nav'?'艦隊の攻撃は海沿いのみ。':d.k==='art'?'砲兵は山岳で攻撃が少し下がります。':''} 機動は移動先の地形で判定します。</p>`+btn('apply','この組み合わせで設計','fg-go'));
   if(overlay==='purchase'){
     const id=ids(d)[slot];
     return sheet('パーツの購入',`<div class="fg-summary">${image(id)}<span><small>${modes[slot]}</small><b>${names(d)[slot]}</b></span></div><p>購入後もほかの設計に使えます。兵器の製造費は別です。</p>`+btn('buy',cash(price(id))+'で購入する','fg-go',pending));
   }
   if(overlay==='confirm'){
    const old=current(),count=equipCount(d.k);
    return sheet('製造内容を確認',`<div class="fg-summary">${vehicle(d)}<span><small>${kinds[d.k][0]} ・ ${paintNames[d.paint]}塗装</small><b>${esc(d.name)}</b></span></div>
     ${ids(d).map((id,i)=>`<div class="fg-cost">${names(d)[i]}<span>${st.owned.includes(id)?'購入済み':cash(price(id))}</span></div>`).join('')}
     <div class="fg-cost">製造費<span>${cash(kinds[d.k][3])}</span></div>
     ${compare(d)}
     <div class="fg-cost fg-total">支払い後の国庫<span>${cash(money-total())}</span></div>
     <p>${old?'「'+esc(old.name)+'」を保管庫に戻し、':''}${kinds[d.k][1]}に配備します。${count?'現在の'+count+'部隊と新しい部隊が対象です。':'「軍事 → 生産」で対象部隊を作ると使えます。'}</p>`+
     btn('craft','確定する　'+cash(total()),'fg-go',pending||!!left()||money<total()));
   }
   if(overlay==='complete'){
     const x=get(done);
     return sheet('製造完了・配備中',`<div class="fg-finish">${stage(x,true)}</div>${ability(x,true)}<p>${kinds[x.k][1]}に「${esc(x.name)}」を配備しました。${equipCount(x.k)?'同じ兵種に自動で反映されます。':'軍事の「生産」で対象部隊を作ると性能が反映されます。'}</p>`+btn('store','保管庫を見る','fg-go')+tgBtn(x,'wide'));
   }
   if(['equip','scrap','release'].includes(overlay)){
    const x=get(done),old=get(st.active[x.k]);
    return sheet(({equip:'配備先を確認',release:'配備を解除',scrap:'兵器を廃棄'})[overlay],`<div class="fg-summary">${vehicle(x)}<span><small>${kinds[x.k][1]}</small><b>${esc(x.name)}</b></span></div>${overlay==='equip'?compare(x)+ability(x,true):''}<p>${overlay==='equip'?(old?'「'+esc(old.name)+'」を保管庫に戻し、':'')+'今いる部隊と今後生産する同じ兵種に配備します。':overlay==='release'?'性能が通常に戻ります。保管庫から再配備できます。':'この兵器は元に戻せません。購入したパーツは残り、費用は戻りません。'}</p>`+
      btn('accept',({equip:'配備する',release:'解除する',scrap:'廃棄する'})[overlay],overlay==='scrap'?'fg-go danger':'fg-go',pending));
   }
   return '';
 }
 function draw(reset=false){
  if(!valid())return;
  const y=reset?0:r.querySelector('.fg-scroll')?.scrollTop||0;
  const sy=overlay===r.dataset.fgSheet?r.querySelector('.fg-sheet')?.scrollTop||0:0;
  const opened=overlay&&overlay!==r.dataset.fgSheet;
  const closed=!overlay&&!!r.dataset.fgSheet;
  const focused=document.activeElement?.dataset?.forge;
  r.dataset.fgSheet=overlay;
  r.innerHTML=`<div class="fg-main" ${overlay?'inert':''}>${head()}<div class="fg-scroll">${screen==='new'?design():store()}</div>${screen==='new'?foot():''}</div>
   ${pop()}${pending?'<div class="fg-wait" role="status">保存中…</div>':''}
   ${error?btn('error',esc(error),'fg-error'):''}`;
  r.querySelector('.fg-scroll').scrollTop=y;
  const modal=r.querySelector('.fg-sheet');
  if(modal)modal.scrollTop=sy;
  const focusKey=closed?modalTrigger:focused;
  if(opened&&overlay!=='rename')modal?.querySelector('button')?.focus({preventScroll:true});
  else if(focusKey){
    const target=Array.from((modal||r).querySelectorAll('[data-forge]')).find(el=>el.dataset.forge===focusKey);
    target?.focus({preventScroll:true});
  }
 }
 function notice(msg){
   error=msg;draw();setTimeout(()=>{if(valid()&&error===msg){error='';r.querySelector('.fg-error')?.remove()}},3800);
 }
 async function call(action,data){
   let timer;
   try{
    const res=await Promise.race([sb.rpc('ax_forge',{p_w:w,p_do:action,p_rev:st.rev,p_founded:founded,p_data:data}),
      new Promise(resolve=>{timer=setTimeout(()=>resolve(null),action==='read'?4500:12500)})]);
    if(res&&!res.error&&res.data)return res.data;
   }catch{}finally{clearTimeout(timer)}
   return null;
 }
 function sync(res){
   if(!valid()||!res?.ok||res.state.rev<st.rev)return;
   st=res.state;money=+res.money;
   const nation=EA.me.n;
   nation.tech={...nation.tech,_forge:st};nation.money=money;
   EA.dirty=true;hud();
 }
 async function send(act,data){
   pending=true;error='';draw();
   const result=await call(act,data);
   if(!valid())return;
   if(!result?.ok){
    const latest=await call('read',{});
    if(!valid())return;
    sync(latest);pending=false;overlay='';
    notice(result?.msg||'通信が途切れました。保管庫と残高を確認してね');
    return;
   }
   sync(result);pending=false;H([8,28,15]);
   if(act==='craft'){
     done=result.state.rev;overlay='complete';screen='store';SFX('win');
   }else{
     overlay=act==='buy'?'choose':'';SFX('open');
   }
   draw(act==='craft');
   refreshMe().catch(()=>{});
 }
 r.onclick=e=>{
   const b=e.target.closest('[data-forge]');if(!b||pending||!valid()||b.disabled)return;
   const [cmd,v]=b.dataset.forge.split(':'),i=Number(v);error='';H(5);
   if(!overlay)modalTrigger=b.dataset.forge;
   if(cmd==='resume'){screen='new';return draw(true)}
   if(cmd==='back')return screen==='store'?(screen='new',draw(true)):back();
   if(cmd==='new'||cmd==='store'){if(cmd==='new'){delete undo[d.k];d=drafts[d.k]=blank(d.k)}screen=cmd;overlay='';return draw(true)}
   if(['slot','skills','paint'].includes(cmd))before=spec(d);
   if(cmd==='apply'){before=null;overlay=''}
   if(cmd==='dismiss'){
     if(overlay==='purchase'){overlay='choose'}
     else{
       if(before&&['choose','skills','paint'].includes(overlay))Object.assign(d,before);
       before=null;overlay='';
     }
   }
   if(!overlay&&cmd==='dismiss')r.onNationUpdate();
   if(cmd==='type'){const from=d.k;d=drafts[v];draw(true);const m=r.querySelector('.fg-model');if(m&&from!==v)m.classList.add('fg-swap');return}
   if(cmd==='slot'){slot=i;overlay='choose'}
   if(cmd==='try')d[slots[slot]]=i;
   if(cmd==='m'||cmd==='c')d[cmd]=i;
   if(cmd==='dye')d.paint=i;
   if(cmd==='auto'||cmd==='reset')undo[d.k]=d.p.slice();
   if(cmd==='undo'&&undo[d.k]){d.p=undo[d.k];delete undo[d.k]}
   if(cmd==='add'||cmd==='sub')delete undo[d.k];
   if(cmd==='reset')d.p=[0,0,0];
   if(cmd==='auto')d.p=[[6,3,3],[3,6,3],[3,3,6],[4,4,4]][d.m];
   if(cmd==='add'&&d.p[i]<8&&left()>0)d.p[i]++;
   if(cmd==='sub'&&d.p[i]>0)d.p[i]--;
   if(['reset','auto','undo','sub','add'].includes(cmd)){
     r.querySelector('.fg-tune').outerHTML=tune();
     r.querySelector('.fg-skillbtn').innerHTML=ability(d);
     r.querySelector('.fg-foot').outerHTML=foot();
     const follow=cmd==='reset'?'undo':cmd==='undo'?'reset':b.dataset.forge;
     r.querySelector('[data-forge="'+follow+'"]')?.focus({preventScroll:true});
     return;
   }
   if(cmd==='copy'){
     const x=get(i);delete undo[x.k];d=drafts[x.k]=spec(x);d.name=Array.from(x.name).slice(0,9).join('')+'改';screen='new';return draw(true);
   }
   if(cmd==='saveName'){
     const name=$('fgName').value.trim();
     if(!/[A-Za-z0-9０-９ａ-ｚＡ-Ｚぁ-んァ-ヶ一-龯々]/u.test(name)||/[<>\x00-\x1f]/.test(name)){
       $('fgName').setCustomValidity('日本語や英数字を含む名前にしてね');$('fgName').reportValidity();
       $('fgName').oninput=()=>$('fgName').setCustomValidity('');return;
     }
     d.name=name;overlay='';
   }
   if(['skills','guide','purchase','confirm','paint','rename'].includes(cmd))overlay=cmd;
   if(['equip','release','scrap'].includes(cmd)){done=i;overlay=cmd}
   if(cmd==='accept')return send(overlay==='release'?'unequip':overlay,{id:done});
   if(cmd==='buy')return send('buy',{part:ids(d)[slot]});
   if(cmd==='craft')return send('craft',spec(d));
   draw();
   if(cmd==='rename'){$('fgName').focus();$('fgName').select()}
 };
 r.onkeydown=e=>{
   if(e.isComposing||pending||!valid())return;
   if(e.key==='Tab'&&overlay){
     const focusables=r.querySelectorAll('.fg-sheet button:enabled,.fg-sheet input');
     const first=focusables[0],last=focusables[focusables.length-1];
     if(e.shiftKey&&e.target===first||!e.shiftKey&&e.target===last){
       e.preventDefault();(e.shiftKey?last:first)?.focus();
     }
   }
   if(e.key==='Enter'&&e.target.id==='fgName'){e.preventDefault();r.querySelector('[data-forge="saveName"]').click()}
   if(e.key==='Escape'&&overlay){e.preventDefault();r.querySelector('.fg-sheethead button')?.click()}
 };
 draw();
 r.onNationUpdate=()=>{
   if(!valid()||pending||overlay)return;
   const fresh=EA.me.n.tech?._forge||empty();
   if(fresh.rev<st.rev)return;
   if(fresh.rev>st.rev){st=fresh;money=+EA.me.n.money;draw();return}
   if(money!==+EA.me.n.money){
     money=+EA.me.n.money;
     r.querySelector('.fg-head').outerHTML=head();
     if(screen==='new')r.querySelector('.fg-foot').outerHTML=foot();
   }
 };
 const rev=st.rev;
 call('read',{}).then(res=>{
    if(!valid()||!res?.ok||rev!==st.rev||pending||res.state.rev<st.rev)return;
    if(!overlay&&(+res.money!==money||res.state.rev!==st.rev)){sync(res);draw()}
 });
}
