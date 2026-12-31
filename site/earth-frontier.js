import {createBranches} from './earth-branches.js?v=7';
import {createSiege} from './earth-siege.js?v=6';
import {createOrbit} from './earth-orbit.js?v=10';
import {createSummit} from './earth-summit.js?v=3';
/* 地球戦争 | 世界の選択、各世界の文明と惑星開拓。地球戦争を開いたときだけ読み込む。 */
const eras=['地上開発','国際協力','軌道開発','火星移住','恒星間航行','星間戦争'];
const icons=['gov','globe','orbit','lander','planet','fleet'];
const places=['地球','火星','ネレイド'];
const gates=['黎明回廊','白夜回廊','極光回廊'];
const projects=[
 ['都市の基盤づくり','国際交易港','宇宙飛行士の育成','火星の発電網','星間補給網'],
 ['大陸交易路の再開','共同観測所','軌道輸送隊の育成','火星への定期便','深宇宙の中継基地'],
 ['開拓地の復興','救援隊の結成','共同発射場','火星の生活航路','外宇宙の警備隊'],
 ['大陸横断輸送隊','世界の物資交換所','極軌道エレベーター','火星の探査隊','深宇宙の交易港']
];
const glyphs={
 orbit:'<circle cx="12" cy="12" r="7.3"/><path d="M5 11C0 15 0 21 10 17S27 4 17 6"/><circle cx="18" cy="5" r="2" fill="currentColor"/>',
 planet:'<path d="M5 15A8 8 0 0 1 19 8M19.5 10A8 8 0 0 1 6.4 18M4 12c-8 8 5 5 11 1s11-11 3-8"/>',
 lander:'<path d="M7 15v-5l5-7 5 7v5zm-2 6 3-6m8 0 3 6m-17 0h5m10 0h5M9 10h6m-3 8v3"/>',
 fleet:'<path d="M12 2l5.5 14L12 13.5 6.5 16zM5 13 2 21l6-3m11-5 3 8-6-3M12 17v4"/>',
 servers:'<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.5m0 11H7M12 6.5h5m-5 11h5"/>',
 arrow:'<path d="M9 5l7 7-7 7"/>', refresh:'<path d="M20 10A8 8 0 1 0 19 16M20 4v6h-6"/>'
};
const date=t=>new Date(t).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
const until=(at,now)=>{
 const m=Math.max(0,Math.ceil((Date.parse(at)-now)/60000));
 return m===0?'まもなく':m>=1440?Math.floor(m/1440)+'日'+Math.floor(m%1440/60)+'時間':(m>=60?Math.floor(m/60)+'時間':'')+(m%60?m%60+'分':'');
};
export function createFrontier(ctx){
 const {EA,$,ico,esc,alive,sb,toast,H,SFX,panel,closePanel,confirmEa,openLand,openArmy,openWorld,startFound,switchWorld,wName,isPlayerWorld,navOn,setMode,earthInvite}=ctx;
 const icon=(k,s=18)=>glyphs[k]?'<svg aria-hidden="true" class="ea-i" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65">'+glyphs[k]+'</svg>':ico(k,s);
 const summit=createSummit(ctx);
 const siege=EA.siege=createSiege(ctx);
 const branches=EA.branches=createBranches(ctx);
 EA.openBranches=branches.open;
 EA.summit=back=>summit.open(back);
 const active=()=>EA.on&&EA.panelKey?.startsWith('ax-')&&EA.panelKey!=='ax-orbit';
 const orbit=createOrbit({...ctx,icon,goto:(page,id)=>{
   if(page==='ports')selectedPort=id===2?2:1;
   return enter(page);
 }});
 function explore(id,mode='map',projection='map',resource){
   token++;pending=false;refreshAt=0;err='';
   return orbit.open(id??(view?.lv===3?3:1),mode,projection,resource);
 }
 EA.openOrbit=explore;
 const wid=()=>EA.wid||1;
 let view=null,token=0,pending=false,refreshAt=0,chosen=14,err='',worldsSupported=true,notifyAt=0,selectedPort=null;
 const header=(t,back='world',extra='')=>'<div class="ax-header"><button aria-label="戻る" data-ax="'+back+'">'+icon('back')+'</button><b>'+t+'</b>'+extra+'<button data-x aria-label="閉じる">'+icon('x')+'</button></div>';
 const button=(action,label,cls='',off=false)=>'<button type="button" data-ax="'+action+'" class="ax-button '+cls+'"'+(off?' disabled':'')+'>'+label+'</button>';
 const intro=(img,kicker,title,info='')=>'<div class="ax-hero ax-art-'+img+'"><span>'+kicker+'</span><h3>'+title+'</h3>'+info+'</div>';
 const warning=t=>'<div role="status" class="ax-warning">'+esc(t)+'</div>';
 const worldKey=w=>isPlayerWorld(w)?'#'+(w-1000000+1):'S'+String(w).padStart(2,'0');
 const current=()=>EA.panelKey?.slice(3);
 function reset(){
   orbit.reset();summit.reset();siege.reset();branches.reset();
   view=null;token++;pending=false;refreshAt=0;chosen=14;err='';notifyAt=0;selectedPort=null;
   const chip=$('axBadge');if(chip)chip.hidden=true;mapEntry(null);simulation=null;
 }
 async function call(fn,args={}){
   // 読み取りのタイムアウトだけを扱い、作成や送信を自動で再実行しない。
   const readOnly=fn==='earth_vacancies'||fn==='geo_worlds_info'||fn==='ax_worlds'||fn==='ax_civ'&&['read','badge'].includes(args.p_do);
   let timeout;
   try{
    const req=sb.rpc(fn,args);
    const r=readOnly?await Promise.race([req,new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),10000)})]):await req;
    if(!r)return {ok:false,msg:'読み込みに時間がかかっています。もう一度確認してください。'};
    if(!r.error&&r.data)return r.data;
    if(r.error?.code==='PGRST202')return {ok:false,msg:'この世界ではまだ利用できません'};
   }catch(e){}finally{clearTimeout(timeout)}
   return {ok:false,msg:'通信できませんでした。再度開いて最新の状態を確認してください'};
 }
 function mapEntry(lv){
   EA.canFreight=lv>=3;
   const el=$('axBody');if(!el)return;
   el.hidden=!alive()||!lv;
   if(el.hidden)return;
   el.innerHTML=icon('globe',17)+'地球 <span>⌄</span>';
   el.onclick=()=>{
     if(!alive())return;
     H(5);pending=false;token++;refreshAt=0;
     const title=header('地図の切り替え','civ');
     let h='<div class="ax-earthchoice"><b>地球</b><div>'+button('earthmap','2D 地図',EA.mode==='map'?'ax-current':'')+
       (EA.noGlobe?'':button('earthglobe','3D 地球儀',EA.mode==='globe'?'ax-current':''))+'</div></div>';
     const lands=[[3,'月','ヘリウム3'],[4,'火星','紅鋼石'],[5,'ネレイド','潮晶石'],[6,'連合の星','星核石']];
     h+='<div class="ax-othermaps">'+lands.filter(([level])=>level<=lv).map(([level,t,ore])=>
       button('atlas-'+[3,1,2,4][level-3],'<b>'+t+'</b><span>'+ore+'</span>'+icon('arrow',16),'ax-to ax-to'+level)).join('')+'</div>';
     if(lv<3)h+=button('civ','月の開拓まで　文明 Lv.3 '+icon('arrow',16));
     else h+=button('atlas-0',icon('orbit')+'星間マップを開く','ax-primary');
     if(lv>=3)h+=button('freight',icon('send')+'地球から資源を送る');
     display('maps',title+h);
   }
 }
 // 期間は各段階の開始から数える。計算は毎日同時刻に報告する場合の参考値。
 const plans=[
   {title:'新しい世界',goal:[8,10,14,16,20],jobs:'建交訓建交'},
   {title:'公式 1',goal:[12,14,16,18,20],jobs:'交建訓交建'},
   {title:'公式 2',goal:[4,5,6,8,10],jobs:'建訓建交訓'},
   {title:'公式 3',goal:[18,22,26,30,36],jobs:'訓交建訓交'}
 ];
 // 特別任務の表があるのは初期の3世界だけ。以降の公式・ユーザー世界は通常の目安を表示。
 const planIndex=()=>!ctx.trial&&!isPlayerWorld()&&view?.legacy!==false&&plans[wid()]?wid():0;
 let simulation=null;
 function planPanel(){
   const q=simulation,plan=plans[q.index]||plans[0],days=q.index?[2,2,2,3,4]:[3,4,5,4,5];
   const current=!ctx.trial&&view?.lv<6&&q.index===planIndex();
   const amount=q.effort*q.count,targets=['国際協力','月面開拓','火星移住','ネレイド','星間戦争'];
   let elapsed=0;
   const rows=plan.goal.map((total,i)=>{
     const reports=Math.ceil(total/amount);
     elapsed+=Math.max(days[i],reports);
     return '<tr><td>Lv.'+(i+2)+'　'+targets[i]+'</td><td>'+({建:'建設',交:'交易',訓:'訓練'})[plan.jobs[i]]+'</td><td>'+total+'</td><td>'+days[i]+'日</td><td>'+elapsed+'日</td></tr>'
   }).join('');
   let h=header('本編の文明レベル','civ')+'<div class="ax-planner"><div class="ax-project-intro"><small>Lv.1 から最高レベルまでの目安</small><b>約 '+elapsed+' 日</b></div>';
   if(current){
     const left=Math.max(0,view.goal-view.total);
     const preparation=Date.parse(view.ends)>Date.parse(view.now)?'準備完了 '+date(view.ends):'準備完了';
     const progress=left?'あと '+left+' pt ・ 1日 '+amount+' pt なら約 '+Math.ceil(left/amount)+' 日分':'ポイント達成';
     h+='<div class="ax-note" role="status"><b>'+esc(wName())+'　Lv.'+view.lv+' → '+(view.lv+1)+'</b><br>'+progress+'<br>'+preparation+(view.lv>=4&&!view.task?' ・ '+places[view.lv-3]+'の港 Lv.2 が必要':'')+'</div>';
   }
   h+='<p>みんなのポイントが目標に届き、準備期間が終わると、次の時代へ進めます。</p>';
   h+='<div class="ax-choice">'+plans.map((g,i)=>button('planworld-'+i,i===0&&!ctx.trial&&!isPlayerWorld()&&wid()>3?'公式 '+wid()+'・通常':g.title,i===q.index?'ax-current':'')).join('')+'</div>';
   h+='<div class="ax-parties"><span>毎日参加する国</span>'+button('plandown','−','',q.count<=1)+'<b>'+q.count+' か国</b>'+button('planup','＋','',q.count>=50)+'</div>';
   h+='<div class="ax-choice ax-pair">'+button('planeffort-1','調査のみ 1pt',q.effort===1?'ax-current':'')+button('planeffort-4','成果込み 4pt',q.effort===4?'ax-current':'')+'</div>';
   h+='<table><thead><tr><th>次の時代</th><th>活動</th><th>目標pt</th><th>準備</th><th>累計</th></tr></thead><tbody>'+rows+'</tbody></table>';
   h+='<p>1日1回の調査で1pt。表にある活動の実績を報告すると、さらに最大3ptです。日本時間の0時に更新します。</p><p>Lv.5には火星、Lv.6にはネレイドで、誰かが港をLv.2にする必要があります。表は港の建設が間に合い、毎日同じ時刻に報告する場合の概算です。新しい時代では前の実績を数え直しません。</p>'+button('civ','共同任務に戻る')+'</div>';
   display('plan',h);
 }
 function chip(lv,incoming=false,progress={}){
   mapEntry(lv);
   const el=$('axBadge');if(!el)return;
   el.hidden=false;el.classList.toggle('ax-danger',incoming);
   notifyAt=Date.now()+(lv===6?60000:240000);
   if(incoming){
     el.innerHTML=icon('fleet',17)+'防衛要請 '+icon('arrow',12);
     el.setAttribute('aria-label','星間戦争の増援を送る');el.onclick=()=>enter('war');return;
   }
   el.innerHTML=alive()&&lv?icon(icons[lv-1],17)+'文明 Lv.'+lv+' '+icon('arrow',12):icon('servers',16)+'サーバー '+icon('arrow',12);
   if(alive()&&lv&&lv<6&&progress.goal){
     const bar=document.createElement('i');bar.className='ax-map-progress';
     const part=document.createElement('i');part.style.width=Math.min(100,progress.total*100/progress.goal)+'%';bar.appendChild(part);el.appendChild(bar);
   }
   el.setAttribute('aria-label',alive()&&lv?wName()+' 文明レベル'+lv+'を開く':'サーバーを選ぶ');
   el.onclick=()=>{H(5);alive()&&lv?enter('civ'):servers()};
 }
 async function badge(){
   const w=wid(),i=token;
   if(!alive()){chip(null);return}
   const r=await call('ax_civ',{p_w:w,p_do:'badge'});
   if(EA.on&&w===wid()&&i===token){
     if(!r.ok&&alive()){
       const el=$('axBadge');
       if(el){
         el.hidden=false;el.classList.remove('ax-danger');
         el.innerHTML=icon('refresh',15)+'文明を再読込';
         el.setAttribute('aria-label','文明レベルを読み直す');
         el.onclick=()=>enter('civ');
       }
       notifyAt=Date.now()+20000;return;
     }
     chip(r.ok?r.lv:null,r.incoming,r);
   }
 }
 function links(){
   return '<div class="ax-links">'+(alive()?button('civ',icon('orbit')+'文明'):'')+
     (alive()?button('summit','首脳会議'):'')+button('servers','サーバー')+'</div>';
 }
 function bindLinks(){
   $('eaPanel').querySelectorAll('[data-ax]').forEach(b=>b.onclick=()=>act(b.dataset.ax));
 }
 function display(key,html){
   $('eaAdv')?.remove();navOn('world');
   panel('ax-'+key,'<div class="ax-wrap">'+html+'</div>',true);
   bindLinks();
 }
 async function servers(next){
   if(!EA.worlds){toast('ログインしてから選んでね');return}
   const i=++token;pending=false;refreshAt=0;
   display('servers',header('サーバー')+'<div class="ax-note">世界を読み込んでいます…</div>');
   const [a,r]=await Promise.all([call('geo_worlds_info'),call('ax_worlds')]);
   if(i!==token||current()!=='servers')return;
   const official=a.worlds?a:EA.worlds;
   worldsSupported=!!r.ok;
   const list=official.worlds.filter(w=>!isPlayerWorld(w.wid)).concat(r.ok?r.worlds:EA.worlds.worlds.filter(w=>isPlayerWorld(w.wid)));
   EA.worlds={...official,worlds:list};
   let mode=isPlayerWorld()&&r.ok?'user':'official',filter='';
   function draw(){
    const picker=mode==='new';
    let html=header('サーバー',picker?'servers':'world')+
     intro(7,'EARTH WAR　 /　'+worldKey(wid()),esc(wName()),'<small>'+(alive()?'滞在中 ・ '+esc(EA.me.n.full_name):'滞在中 ・ 建国前')+'</small>');
    html+='<div class="ax-switch">'+[['official','公式'],['user','みんなの世界'],['new','＋ 作成']].map(([key,label])=>button('mode-'+key,label,key===mode?'is-on':'')).join('')+'</div>';
    if(picker){
     html+='<h4>新しい地球をつくる</h4><p>誰でも参加できる公開サーバーです。国、領土、文明は世界ごとに別々に保存されます。</p>'+
      '<form id="axNew"><label for="axName">サーバー名</label><input class="ea-in" type="text" id="axName" maxlength="10" placeholder="1〜10文字" required autocomplete="off"><p>本名や学校名などの個人情報は入れないでね。作成後は建国し、10分たつと次の世界を作れます。</p>'+
      '<div id="axError" role="status"></div><button class="ax-button ax-primary" type="submit">'+icon('plus')+'作成して参加</button></form>';
    }else{
     html+='<p>'+(mode==='official'?'公式で持てる国は1つ。今より古い公式サーバーにだけ軍を引き継げます。':'みんなの世界では公式の所持金やスキンを使いません。国は世界ごとに持てます。')+'</p>';
     if(mode==='user')html+='<input type="search" id="axFilter" autocomplete="off" class="ea-in" placeholder="サーバー名・番号で探す" aria-label="世界を検索" value="'+esc(filter)+'">';
     if(mode==='user'&&isPlayerWorld()&&EA.worlds.worlds.some(w=>w.wid===wid()&&w.open)&&location.protocol!=='file:')
       html+=button('invite',icon('send')+'この世界に友だちを招待');
     html+='<div id="axList"></div>';
     if(!alive())html+='<button class="ax-button ax-primary" id="eaWGo">この世界で建国する'+icon('arrow',16)+'</button>';
    }
    if(!worldsSupported&&mode!=='official')html=header('サーバー','world')+warning(r.msg)+button('servers','公式サーバーに戻る');
    display('servers',html);
    $('eaPanel').querySelectorAll('[data-ax^="mode-"]').forEach(b=>b.onclick=()=>{mode=b.dataset.ax.slice(5);filter='';draw()});
    if($('eaWGo'))$('eaWGo').onclick=()=>{EA.wpicked=true;closePanel();(next||startFound)()};
    if($('axNew'))$('axNew').onsubmit=async e=>{
       e.preventDefault();if(pending)return;
       const name=$('axName').value.trim(),out=$('axError');
       if(!name||Array.from(name).length>10){out.textContent='1〜10文字で入力してね';return}
       const submit=$('axNew').querySelector('button');
       pending=submit.disabled=true;submit.textContent='世界を準備しています…';
       const q=await call('ax_create',{p_name:name});
       if(i!==token)return;
       if(!submit.isConnected||!active()){
         pending=false;
         if(q.ok&&EA.on){
           toast('作成しました。「みんなの世界」から参加できます');
           if(current()==='servers'&&mode==='user'){list.push({wid:q.wid,name,open:true,nations:0,mine:true,joined:true,opened:new Date().toISOString()});rows()}
         }
         return;
       }
       pending=submit.disabled=false;submit.textContent='作成して参加';
       if(!q.ok){out.textContent=q.msg;return}
       EA.worlds.worlds.push({wid:q.wid,name,open:true,nations:0,mine:true,joined:true,opened:new Date().toISOString()});
       await pick(q.wid,true)
    };
    if($('axFilter'))$('axFilter').oninput=e=>{filter=e.target.value;rows()};
    rows();
   }
   function rows(){
    const el=$('axList');if(!el)return;
    const q=filter.trim().toLowerCase().normalize('NFKC');
    const choices=list.filter(w=>isPlayerWorld(w.wid)===(mode==='user')&&
      (!q||(/^#[0-9]+$/.test(q)?worldKey(w.wid)===q:(w.name+' '+worldKey(w.wid)).toLowerCase().normalize('NFKC').includes(q))));
    if(mode==='user')choices.sort((x,y)=>(+(y.wid===wid())-+(x.wid===wid()))||(+y.joined-+x.joined)||(y.wid-x.wid));
    el.innerHTML=choices.map(w=>{
      const own=w.wid===wid(),user=isPlayerWorld(w.wid),home=!user&&EA.worlds.has&&w.wid===EA.worlds.me;
      const moving=!own&&!user&&w.open&&w.wid<=4&&EA.worlds.has&&EA.worlds.me===wid()&&alive();
      const older=moving&&Date.parse(w.opened)<Date.parse(list.find(v=>v.wid===wid())?.opened);
      const blocked=!own&&!user&&!home&&!moving&&(EA.worlds.has||!w.open);
      const status=own?'選択中':moving?(older?'軍を引き継ぐ':'初期部隊で移る'):!blocked&&(home||w.has)?'帰還':blocked?(w.open?'公式の自国に戻ってから引っ越せます':'受付終了'):w.joined?'参加済み':'参加';
      return '<button class="ax-choice'+(own?' is-on':'')+'" data-w="'+w.wid+'" '+(blocked?'disabled':'')+'><span>'+worldKey(w.wid)+'</span><div><b>'+esc(w.name)+'</b><small>'+(w.mine?'作成者 ・ ':'')+w.nations+'か国 ・ '+new Date(w.opened).toLocaleDateString('ja-JP',{month:'numeric',day:'numeric'})+' 開設</small>'+(blocked&&w.open?'<em style="display:block;white-space:normal;margin-top:4px">'+status+'</em></div>':'</div><em>'+status+'</em>')+'</button>'
    }).join('')||'<p class="ax-note">'+(filter?'一致する世界がありません':'まだ世界がありません。最初の世界を作ってみよう。')+'</p>';
    el.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>pick(Number(b.dataset.w)));
   }
   async function relocate(to){
    const from=wid(),account=EA.account,params={p_from:from,p_to:to},seq=++token;
    const valid=()=>seq===token&&EA.on&&EA.account===account&&wid()===from&&current()==='relocate';
    const top=header(esc(wName(to))+' の空き地','servers');
    display('relocate',top+'<p>移動できる州を確認中…</p>');
    const z=await call('earth_vacancies',params);
    if(!valid())return;
    const fail=msg=>display('relocate',top+warning(msg)+button('servers','サーバーに戻る'));
    if(!z.ok)return fail(z.msg);
    const places=z.ids.map(id=>ctx.provinces[id]).filter(Boolean).sort((a,b)=>b.pop-a.pop);
    if(!places.length)return fail('今は空き地がありません。別のサーバーを選んでね。');
    const carry=z.carry&&z.armies>0;
    const rule=carry?'古いサーバーなので、全'+z.armies+'部隊を新首都へ移します。':
     z.carry?'移せる部隊がないため、初期部隊で始めます。':'新しいサーバーなので、今の軍は失われ、初期部隊で始めます。';
    const loss='今の'+z.lands+'州をすべて手放し、国庫・資源・研究・施設・外交は初期化されます。';
    display('relocate',top+'<h4>'+esc(wName(from))+' → '+esc(wName(to))+'</h4>'+
      '<p>'+rule+' 国名と国旗はそのままです。指揮官・隊長は移りません。</p>'+
      warning(loss)+'<p>新しい首都を選んでね。引っ越しとやり直しは合わせて24時間に1回です。</p>'+
      '<input class="ea-in" type="search" id="axPlace" autocomplete="off" aria-label="空き地を検索" placeholder="国名・州名で検索">'+
      '<p id="axCount" role="status"></p><div id="axLands"></div><button class="ax-button" id="axMore">さらに表示</button>');
    const input=$('axPlace'),out=$('axLands'),more=$('axMore');
    let matches=[],end=0;
    const norm=v=>v.normalize('NFKC').toLowerCase().trim();
    function append(){
     const batch=matches.slice(end,end+20);
     out.insertAdjacentHTML('beforeend',batch.map(p=>'<button class="ax-choice" data-place="'+p.id+'"><div><b>'+esc(p.name)+'</b><small>'+esc(p.cn)+' ・ '+(p.coast?'沿岸':'内陸')+' ・ '+(p.pop>=10000?Math.round(p.pop/10000).toLocaleString()+'万':p.pop.toLocaleString())+'人</small></div><em>選ぶ</em></button>').join(''));
     end+=batch.length;more.hidden=end>=matches.length;
     more.style.display=more.hidden?'none':'';
    }
    input.oninput=()=>{
     const q=norm(input.value);
     matches=places.filter(p=>norm([p.cn,p.cc,p.name].join(' ')).includes(q));
     $('axCount').textContent=matches.length?'空き地 '+matches.length+'州 ・ 人口順':'一致する空き地がありません';
     end=0;out.replaceChildren();append()
    };
    more.onclick=append;input.oninput();
    out.onclick=async e=>{
     const el=e.target.closest('[data-place]');if(!el||pending||!valid())return;
     const p=ctx.provinces[Number(el.dataset.place)];
     pending=true;
     const yes=await confirmEa(wName(to)+'・'+p.name+'へ引っ越す？',rule+loss+' 元には戻せません。','引っ越す',true);
     if(!valid()){if(seq===token)pending=false;return}
     if(!yes){pending=false;return}
     display('relocate','<p role="status">国を移動中です…</p>');
     const res=await call('earth_relocate',{...params,p_prov:p.id,p_confirm:z.stamp});
     if(!EA.on||EA.account!==account||wid()!==from)return;
     pending=false;
     if(!res.ok){
      // 通信が切れた場合、確定を再送せず現在地を問い合わせる。
      const state=await call('geo_worlds_info');
      if(!EA.on||EA.account!==account||wid()!==from)return;
      if(!state.has||state.me!==to){if(valid())fail(res.msg);return}
     }
     EA.worlds.me=to;EA.worlds.has=true;
     const loaded=await switchWorld(to);
     if(EA.on&&EA.account===account)toast(loaded?p.name+'に引っ越しました':'移動は完了しました。地球戦争を開き直してね')
    };
   }
   async function pick(w,created=false){
    if(pending)return;
    if(w===wid()&&EA.me&&EA.world){if(alive())closePanel();return}
    if(!created&&w!==wid()&&!isPlayerWorld(w)&&EA.worlds.has&&EA.worlds.me===wid()&&alive())return relocate(w);
    if(!created&&isPlayerWorld(w)&&!list.find(x=>x.wid===w)?.joined&&
       !await confirmEa('新しい世界に参加','「'+wName(w)+'」に参加します。今の国は元の世界に残ります。','参加する'))return;
    if(current()!=='servers')return;
    pending=true;
    const ok=await switchWorld(w);pending=false;
    if(!EA.on)return;
    if(!ok){if(!active()||created)servers(next);return}
    if(alive()){closePanel();toast(wName()+'に戻りました')}
    else if(created||isPlayerWorld(w)){EA.wpicked=true;closePanel();startFound()}
    else return servers(next)
   }
   draw();
 }
 const tabs=(page,d)=>'<div class="ax-switch">'+[['civ','共同任務',1],['orbit','星図',3],['war','航路戦',6],['log','記録',1]]
  .map(([key,name,need])=>button(key,(need>d.lv?icon('lock',13):'')+name,page===key?'is-on':'')).join('')+'</div>';
 const rail=d=>'<ol class="ax-rail" aria-label="文明の段階">'+['地上','協力','軌道','火星','星間','戦争'].map((a,i)=>
    '<li '+(i+1===d.lv?'aria-current="step"':'')+' class="'+(i+1<d.lv?'past':'')+'"><b>'+icon(icons[i],17)+'</b><small>'+a+'</small></li>').join('')+'</ol>';
 const tag=(yes,text)=>'<div class="ax-goal '+(yes?'done':'')+'">'+icon(yes?'check':'clock',15)+'<span>'+text+'</span></div>';
 const scoreList=(list,prop,title)=>!list.length?'':'<h4>'+title+'</h4><ol class="ax-results">'+list.map((r,i)=>'<li><span>'+String(i+1).padStart(2,'0')+'</span><div>'+esc(r.nation)+(r.mine?' <em>自国</em>':'')+'</div><b>'+r[prop]+(prop==='wins'?'勝':' pt')+'</b></li>').join('')+'</ol>';
 const topics={build:'都市建設',train:'共同訓練',trade:'国際交易'};
 const jointGoals=['地上の国を育てよう','各国が国際協力を始めます','月面基地の開発が始まります','火星への移住が始まります','ネレイドへの移住が始まります','星間戦争と連合軍の探査が始まります'];
 function councilLink(d){
  const priority=(d?.priority||[]).map(x=>topics[x]).filter(Boolean).join('・');
  const progress=d?.priority_progress;
  const numbers=progress?(d.priority||[]).filter(k=>Object.hasOwn(topics,k)&&Number.isFinite(progress[k])).map(k=>topics[k]+' '+progress[k].toLocaleString('ja-JP')+({build:'件',train:'部隊',trade:'回'})[k]):[];
  const summary=numbers.length?numbers.join(' ・ '):priority;
  return button('summit','<span>首脳会議</span><small>'+(priority?'今週　'+summary:'毎週末、上位7か国で開催')+'</small>'+icon('arrow',15),'ax-council');
 }
 function civ(d){
  const l=d.lv,m=({build:['工事を完了','施設へ','build'],train:['部隊の訓練を完了','軍事へ','army'],trade:['市場で売買','市場へ','trade']})[d.metric];
  let h=intro(l<=3?l+3:l-3,esc(wName())+'　/　世界共通','<span>Lv.'+l+'</span> '+eras[l-1],
    '<small>'+(l===6?'すべての時代を開放':'次は Lv.'+(l+1)+'　'+eras[l])+'</small>')+rail(d);
  if(l===6)return h+button('plan','本編の条件と所要日数を見る')+'<p>連合軍で新しい星を探せます。各星で領土を広げ、異星生物の討伐で技術を手に入れよう。</p>'+button('orbit',icon('orbit')+'星図を開く','ax-primary')+button('explore-4','連合軍で星を探す')+button('ports','港と移住者を管理')+councilLink(d)+scoreList(d.top,'credit','共同任務に貢献した国');
  const title=(d.legacy&&projects[d.wid]||projects[0])[l-1],done=d.total>=d.goal,ended=Date.parse(d.ends)<=Date.parse(d.now);
  const own=d.stage_credit||0,participants=d.contributors??0,left=Math.max(0,d.goal-d.total);
  const step=done?'目標達成':'あと '+left+' pt';
  const credits=scoreList(d.stage_top||[],'credit','この時代の貢献 上位5か国');
  const counted=d.priority_progress?.since?'<p>首脳会議で決めた今週の活動は、'+date(d.priority_progress.since)+'からの各国の合計です。共同任務のポイントとは別に集計します。</p>':'';
  const allies='<details class="ax-allies"><summary>'+icon('people',18)+'<span>'+participants+'か国が協力中</span><b>自国 '+own+' pt</b></summary>'+
    '<p>この世界の全'+(d.members||1)+'か国でポイントを共有します。'+(ctx.trial?'体験版ではCPUも協力します。':'')+'</p>'+
    (credits||'<p>最初の1か国になろう。</p>')+'</details>';
  h+='<section class="ax-project" aria-label="世界の共同任務"><div class="ax-caption">'+(d.legacy?'この世界の特別任務':'世界の共同任務')+'</div>'+
      '<div class="ax-title"><h4>'+title+'</h4><b>'+step+'</b></div>'+
      '<div class="ax-meter" role="progressbar" aria-label="みんなの合計" aria-valuemin="0" aria-valuemax="'+d.goal+'" aria-valuenow="'+Math.min(d.total,d.goal)+'"><i style="width:'+Math.min(100,d.total/d.goal*100)+'%"></i></div>'+
      '<div class="ax-delta"><span>みんなの合計</span><strong>'+d.total+' / '+d.goal+' pt</strong></div>'+allies+'</section>';
  if(!ctx.trial&&!ended)h+=tag(false,'準備完了まで '+until(d.ends,Date.parse(d.now))+'（'+date(d.ends)+'）');
  if(l>=4)h+=tag(d.task,d.task?places[l-3]+'の港がLv.2に到達':'どこか1か国が'+places[l-3]+'の港をLv.2にする');
  if(d.ready)h+='<p class="ax-ready">'+jointGoals[l]+'。</p>'+button('advance','みんなで Lv.'+(l+1)+'へ進む'+icon('arrow',16),'ax-primary');
  else if(!done){
   const report=d.free&&d.points===1?'共同調査に参加':'成果を報告';
   h+=button('work',d.points?report+'　+'+d.points+' pt':'今日の分は報告済み','ax-primary',!d.points);
   if(ctx.trial)h+='<small class="ax-hint">短縮体験 ・ CPUが3ptを報告済み。あと1ptです。</small>';
   else h+='<div class="ax-daily"><small>調査は毎日1回で1pt。'+m[0]+'すると、1日最大3ptを追加できます。日本時間0時に更新。</small>'+button(m[2],m[1]+icon('arrow',14))+'</div>';
  }else if(ended&&d.task)h+='<p>全員で目標を達成しました。最新の状態を確認しよう。</p>';
  if(l>=4&&!d.task){
   const dest=l===5&&d.ports[1]>=2?2:1;
   if(d.ports[dest])h+=button('planet-'+dest,places[dest]+'の港を拡張する',done?'ax-primary':'');
   else if(dest!==l-3)h+=button('explore-'+dest,'先に'+places[dest]+'へ移住する',done?'ax-primary':'');
  }
  if(l>=3)h+=button('explore-'+(l===3?3:l===4?1:2),icon('orbit')+(l===3?'月を開拓する':l===4?'星図で火星を開く':'星図でネレイドを開く'));
  h+=button('plan','本編の条件と所要日数を見る '+icon('arrow',16),'ax-estimate');
  h+=councilLink(d);
  h+='<details><summary>文明レベルの上げ方</summary><p>'+
      (ctx.trial?'体験版では調査1回でポイントが集まり、準備期間も短縮しています。':(d.legacy?'特別任務が始まってからの実績を数えます。':'地球で発展し、Lv.3から月面鉱山を建設できます。火星への移住は最短12日後です。')+'この時代の準備には'+d.days+'日かかります。')+
      '条件がそろえば、どの国でも次の時代へ進めます。</p>'+counted+'<p>Lv.4で火星、Lv.5で海洋惑星ネレイドに移住できます。各星の港をLv.2に拡張し、Lv.6からは2つの星を結ぶ航路を争います。</p></details>';
  return h;
 }
 const upgradeCost=(d,p)=>6+6*d.ports[p]-(p===1&&d.residents?.[1]>=300?4:0);
 const stores=d=>'<div class="ax-stock">'+icon('iron',19)+'<b>物資 '+d.stock+' <small>/ 90</small></b><span>毎時 +'+d.rate+'</span><small>'+(d.stock===90?'満タン':'次は '+date(d.next).split(' ').pop())+'</small></div>';
 const locked=(d,lv,title,desc,img)=>intro(img,'LV.'+lv+'　 /　'+title,'未解放','<small>現在は文明 Lv.'+d.lv+'</small>')+rail(d)+'<p>'+desc+'</p>'+button('civ','共同任務へ','ax-primary');
 // 航路の線と印は状態から描く。星と現在地は画面サイズに関係なく押せる。
 const globe=p=>'<i aria-hidden="true" class="ax-orb ax-orb-'+p+'"></i>';
 function chart(d,war=false){
   const select=d.ports[1]===0?1:d.lv>=5&&d.ports[2]===0?2:d.base;
   if(!war&&selectedPort===null)selectedPort=select;
   const dot=(p,i)=>'<button data-ax="planet-'+p+'" class="ax-node ax-pos-'+i+
     (selectedPort===p&&!war?' ax-pick':'')+'">'+globe(p)+'<b>'+places[p]+'</b><span>'+
      (p===d.base?'本拠地':(p===2&&d.lv<5?'Lv.5':d.ports[p]?(p===0?'母星':'港 Lv.'+d.ports[p]):'未入植'))+'</span></button>';
   if(!war)return '<div class="ax-chart"><svg aria-hidden="true" class="ax-lines" viewBox="0 0 330 110" preserveAspectRatio="none"><path d="M55 62 Q110 15 165 31"/><path class="'+(d.lv<5?'inactive':'')+'" d="M165 31 Q220 15 275 62"/></svg>'+dot(0,0)+dot(1,1)+dot(2,2)+'</div>';
   const paths=d.gates.map((g,i)=>{
    const y=62+(i-1)*86;
    const q=g.arrival?1-(Date.parse(g.arrival)-Date.parse(d.now))/((g.minutes||30)*60000):0;
    const t=Math.min(1,Math.max(0,g.origin===1?q:1-q));
    return '<path class="'+(g.arrival?'alert':g.mine?'':'inactive')+'" d="M49 62 Q165 '+y+' 281 62"/>'+
     (g.arrival?'<circle r="4" cx="'+(49+232*t)+'" cy="'+(62+2*t*(1-t)*(y-62))+'"/>':'');
   }).join('');
   return '<div class="ax-chart ax-routes">'+dot(1,0)+dot(2,2)+'<svg aria-hidden="true" class="ax-lines" viewBox="0 0 330 124" preserveAspectRatio="none">'+paths+'</svg>'+
     d.gates.map((g,i)=>'<button data-ax="gate-'+g.id+'" class="ax-station '+(g.arrival?'alert':g.mine?'mine':'')+'" style="top:'+(i*34.5+15.5)+'%">'+gates[i].slice(0,2)+' '+(g.arrival?'交戦中':g.mine?'自国':'防衛 '+g.defense)+'</button>').join('')+'</div>';
 }
 function ports(d){
  if(d.lv<4)return locked(d,4,'惑星移住','火星への移住には、まず地球の共同任務を進めてください。地球の国は移住後も残ります。',1);
  let h=button('explore-'+(selectedPort||1),icon('orbit')+'星間マップへ')+chart(d)+stores(d);
  if(d.flight)h+='<div class="ax-cargo">'+icon('lander',17)+places[d.flight.dest]+'へ移住中　100人 ・ あと'+until(d.flight.arrival,Date.parse(d.now))+'</div>';
  for(const p of [selectedPort]){
   const lv=d.ports[p],cur=d.base===p,locked=p===2&&(d.lv<5||d.ports[1]<2);
   h+='<section class="ax-port">'+intro(p,(p===1?'SOL　 /　04':p===2?'LYRA　 /　02':'SOL　 /　03')+(cur?'　 本拠地':''),places[p],'<small>'+(p?(lv?'港 Lv.'+lv+'　毎時 +'+lv*(p===1?2:1):locked?'未解放':'移住可能'):'母星　毎時 +1')+'</small>');
   if(locked)h+='<p>'+icon('lock',14)+'文明Lv.5 と 火星の港Lv.2 で移住できます。</p>';
   else{
    if(p)h+='<p>'+(p===1?'鉱山都市 ・ 物資の生産に強い。本拠地なら毎時 +2':'海上都市 ・ 航路の防衛に強い。本拠地なら毎時 +1')+'</p>';
    else h+='<p>移住しても、地球の領土や資産は残ります。</p>'+button('earth','地球の地図を開く');
    const up=upgradeCost(d,p);
    if(!lv&&p)h+=button('explore-'+p,'星図で移住先を選ぶ','ax-primary');
    else if(p||!cur)h+='<div class="ax-pair">'+(p?button('upgrade-'+p,lv>=5?'港は最大レベル':'港を拡張<span>物資 '+up+'</span>','',lv>=5||d.stock<up):'')+
      (cur?'':button('move-'+p,(p?'本拠地にする':'地球を本拠地に')+'<span>物資 3</span>','',d.stock<3))+'</div>';
    if(p&&lv>0&&lv<5&&d.stock<up)h+='<small class="ax-hint">拡張まで物資があと '+(up-d.stock)+' 必要です。'+(d.rate>0?'今の補給なら '+Math.ceil((up-d.stock)/d.rate)+' 回分です。':'')+'</small>';
   }
   if(p&&lv&&d.residents){
     const pop=d.residents[p];
     h+='<div class="ax-title"><b>移住者 '+pop+' <small>/ '+(300*lv)+' 人</small></b><small>生産ボーナス 毎時 +'+Math.floor(pop/300)+'</small></div>'+
       '<progress max="'+(300*lv)+'" value="'+pop+'" aria-label="移住者"></progress>'+
       '<div class="ax-industry'+(pop>=300?' on':'')+'">'+icon(pop>=300?'check':'lock',15)+
       (p===1?'製鋼所 ・ 港の拡張費 −4':'深海レーダー ・ 増援の防衛力 +2')+'<span>'+(pop>=300?'稼働中':'300人で稼働')+'</span></div>'+
       button('convoy-'+p,d.flight?'移住船は運航中':pop>=300*lv?'港の定員に到達':'100人を送る　物資 10','',!!(d.flight||pop>=300*lv||d.stock<10));
   }
   h+='</section>';
  }
  return h+'<small class="ax-hint">星をタップして移住先を選べます。物資は地球の国庫とは別で、毎時補給されます。移住船は1時間で到着。各港はLv.5まで拡張でき、移住者300人ごとに毎時の物資が1増えます。地球で建国をやり直すと、港と戦績はリセットされます。</small>';
 }
 // 出撃後の戦況。残り時間と航行位置をサーバーの到着予定から算出する。
 function dispatch(d){
   const scene=d.gates.find(g=>g.mine&&g.arrival&&!g.reinforced)||
     d.gates.find(g=>g.outgoing)||d.gates.find(g=>g.mine&&g.arrival);
   if(!scene){
     if(d.gates.length===3&&d.gates.every(g=>g.mine))
       return intro(3,'全航路を支配中','星間制覇','<small>3航路の守りを固めよう</small>');
     const result=d.history.find(r=>['win','hold','cancel'].includes(r.kind));
     if(!result||d.report)return '';
     const k=result.kind,b=result.detail;
     return '<button class="ax-outcome" data-ax="log"><small>最新の戦報 ・ '+gates[b.gate-1]+'</small><b>'+
       (k==='cancel'?'出撃中止':esc(k==='win'?result.nation:result.target)+(k==='win'?'が占領':'が防衛'))+
       '</b><small>攻撃 '+b.attack+'　防衛 '+b.defense+'　'+date(result.at_time)+'</small>'+icon('arrow')+'</button>';
   }
   const g=scene,dir=g.origin===1?1:-1;
   const q=Math.max(0,Math.min(1,1-(Date.parse(g.arrival)-Date.parse(d.now))/((g.minutes||30)*60000)));
   const label=g.outgoing?'自国艦隊':g.reinforced?'増援済み':'防衛要請';
   return '<button data-ax="gate-'+g.id+'" class="ax-transit ax-hero ax-art-3">'+
    '<span>'+label+'　 /　'+gates[g.id-1]+'</span><b>到着まで '+until(g.arrival,Date.parse(d.now))+'</b>'+
    '<small>攻撃 '+g.power+'　防衛 '+g.defense+'　'+(g.mine&&!g.reinforced?'増援へ':'詳細へ')+' ›</small>'+
    '<i aria-hidden="true" style="--flight:'+Math.round(100*(dir===1?q:1-q))+'%;--dir:'+dir+'">'+
    '<svg viewBox="0 0 48 24" width="40" height="20"><path fill="#65cec6" d="M0 12 18 10v4z"/>'+
    '<path fill="#accbdb" d="m14 3 19 6 12 3-12 3-19 6 5-7V10z"/>'+
    '<path fill="#f6eee1" d="m16 12 4-4 12 1 14 3-14 3-12 1z"/><path fill="#245069" d="M27 11h5l4 1-4 1h-5z"/>'+
    '<path fill="#edf8fc" d="M7 2h6l6 2H9zm0 20h6l6-2H9z"/></svg></i></button>'
 }
 function war(d){
  if(d.lv<6)return locked(d,6,'星間戦争','火星とネレイドを結ぶ3つの航路をめぐって戦います。地球の領土と各惑星の港は失いません。',3);
  const ready=d.base>0&&d.ports[1]&&d.ports[2],now=Date.parse(d.now),busy=d.gates.some(g=>g.outgoing);
  let h=chart(d,true)+stores(d);
  h+=dispatch(d);
  if(!ready)h+='<p>両方の港を開き、本拠地を火星かネレイドに移すと出撃できます。</p>'+button('ports','移住先を選ぶ','ax-primary');
  else{
   h+='<div class="ax-title"><h4>'+places[d.base]+' → '+places[3-d.base]+'</h4><small>支配 '+d.gates.filter(g=>g.mine).length+'/3　'+d.wins+'勝</small></div>'+
    '<div class="ax-title"><b>出撃に使う物資</b><small>攻撃力 '+(chosen+d.ports[d.base])+'</small></div>'+
    '<div class="ax-switch">'+[8,14,20].map(x=>button('size-'+x,'<b>物資 '+x+'</b><span>'+((x-2)/6*10)+'分</span>',chosen===x?'is-on':'')).join('')+'</div>';
  }
  h+='<details><summary>出撃から勝敗まで</summary><p>物資に出発港のレベルを足した数が攻撃力です。小さな艦隊ほど早く到着。守備側は物資8で1回だけ増援を送り、防衛力が「4＋ネレイドの港Lv」上がります。深海レーダーが稼働すると、さらに2上がります。</p><p>到着時に攻撃力が防衛力を上回れば占領。引き分けは守備側の勝ちです。勝利で物資5（白夜は8）、決着後は3時間の休戦（黎明は2時間）。同時に送れる艦隊は1つで、同盟・不可侵・停戦中の相手には出撃できません。</p></details>';
  for(const g of d.gates){
    const calm=Date.parse(g.lock)>now,attack=chosen+d.ports[d.base];
    h+='<section id="axGate'+g.id+'" class="ax-gate"><div class="ax-title"><h4><small>0'+g.id+'</small> '+gates[g.id-1]+'</h4><b>防衛 '+g.defense+'</b></div><p>支配国　'+esc(g.holder)+(g.mine?'（自国）':'')+'</p><small>'+['短期決戦 ・ 休戦は2時間','補給路 ・ 勝利で物資8','要衝 ・ 占領時の防衛力 +2'][g.id-1]+'</small>';
    if(g.arrival){
      h+='<div class="ax-battle"><b>'+esc(g.attacker)+'　攻撃 '+g.power+'</b><div>'+places[g.origin]+'発 ・ 到着まで '+until(g.arrival,now)+'</div><progress value="'+Math.max(0,(g.minutes||30)*60000-Date.parse(g.arrival)+now)+'" max="'+((g.minutes||30)*60000)+'"></progress></div>';
      if(g.mine)h+=button('defend-'+g.id,g.reinforced?'増援済み':'増援を送る　物資 8','ax-primary',d.stock<8||g.reinforced);
    }else if(calm)h+='<small>休戦中 ・ あと'+until(g.lock,now)+'</small>';
    else if(g.friendly)h+='<small>同盟・不可侵・停戦中のため出撃できません</small>';
    else if(!g.mine&&ready){
      const need=[8,14,20].find(n=>n+d.ports[d.base]>g.defense);
      if(!busy&&need&&d.stock>=need&&(attack<=g.defense||d.stock<chosen)){
        h+=button('size-'+need,'物資 '+need+' に変更　攻撃力 '+(need+d.ports[d.base]));
      }else{
        const why=busy?'ほかの航路へ出撃中':!need?g.defense>=25?'現在の防衛力では占領できません':'港を強化して攻撃力を上げよう':d.stock<need?'出撃まで物資あと '+(need-d.stock):'';
        h+=button('launch-'+g.id,why||'この航路へ出撃　物資 '+chosen,'',!!why);
      }
    }
    h+='</section>';
  }
  return h+scoreList(d.board,'wins','航路戦の勝利数');
 }
 function log(d){
  const events=d.history.map(r=>{
   const v=r.detail,k=esc(r.nation),t=esc(r.target),g=gates[v.gate-1];
   const line={arrival:k+'の移住者100人が'+places[v.place]+'に到着',advance:'文明 Lv.'+v.lv+' に到達',settle:k+'が'+places[v.place]+'に移住',launch:k+'が'+g+'へ出撃',defend:k+'が'+g+'に増援',win:k+'が'+t+'から'+g+'を奪取',hold:t+'が'+k+'から'+g+'を防衛',cancel:g+'への出撃が中止'}[r.kind]||'世界の記録';
   return '<li><small>'+date(r.at_time)+'</small><b>'+line+'</b>'+(['win','hold'].includes(r.kind)?'<span>攻撃 '+v.attack+'　防衛 '+v.defense+'</span>':'')+'</li>';
  });
  return '<h4>'+esc(wName())+'の記録</h4>'+(events.length?'<ol class="ax-history">'+events.join('')+'</ol>':'<p>文明が進むと、ここに移住や航路戦の記録が残ります。</p>')+scoreList(d.top,'credit','共同任務に貢献した国');
 }
 function show(page,d){
   const refresh='<button data-ax="refresh" aria-label="最新の状況に更新">'+icon('refresh')+'</button>';
   const h=header(page==='ports'?'港の管理':'文明レベル',page==='ports'?'explore-'+(selectedPort||1):'world',refresh)+tabs(page,d)+(err?warning(err):'')+({civ,ports,war,log}[page])(d)+button('servers',icon('servers')+esc(wName())+'　切替・追加','ax-footer');
   display(page,h);chip(d.lv,d.gates.some(g=>g.mine&&g.arrival&&!g.reinforced),d);
 }
 async function enter(page='civ',action='read',target=0,units=0){
   if(!alive())return servers();
   if(pending)return;
   const i=++token,w=wid(),rev=view?.rev;
   pending=true;
   const same=active()&&current()===page;
   if(!same)display(page,header('文明レベル')+'<div class="ax-note">世界の状況を確認しています…</div>');
   const root=$('eaPanel').querySelector('.ax-wrap');
   const expanded=same?[...root.querySelectorAll('details')].map(el=>el.open):[];
   root?.setAttribute('aria-busy','true');
   let r=await call('ax_civ',{p_w:w,p_do:action,p_rev:rev??null,p_target:target,p_units:units});
   let msg='';
   if(!r.ok&&r.stale){msg=r.msg;r=await call('ax_civ',{p_w:w,p_do:'read'})}
   if(token!==i||w!==wid())return;
   pending=false;root?.removeAttribute('aria-busy');
   if(!EA.on||current()!==page||!active())return;
   if(!r.ok&&view&&action!=='read'){err=r.msg;show(page,view);toast(err);return}
   if(!r.ok){display(page,header('文明レベル')+warning(r.msg)+button('refresh','最新の状態を確認する')+button('servers','サーバーを選ぶ'));refreshAt=0;return}
   if(view?.lv!==r.lv&&page!=='ports')selectedPort=null;view=r;err=msg;
   refreshAt=Date.now()+(page==='war'?15000:60000);
   show(page,r);
   if(expanded.length&&!r.action)$('eaPanel').querySelectorAll('.ax-wrap details').forEach((el,j)=>el.open=!!expanded[j]);
   if(r.action==='work')$('eaPanel').querySelector('.ax-project')?.classList.add('ax-earned');
   if(r.action){
    H(12);SFX(['settle','advance'].includes(r.action)?'win':'open');
    toast(r.msg);
    if(['advance','settle','launch'].includes(r.action)){
      $('eaPanel').scrollTop=0;$('eaPanel').querySelector('.ax-hero')?.classList.add('ax-arrive');
    }
   }
 }
 async function act(key){
   if(pending&&key!=='world'&&active())return;
   const [a,id]=key.split('-'),n=Number(id)||0;
   const pageChange=p=>{if(current()===p&&view){show(p,view);$('eaPanel').scrollTop=0;return}return enter(p)};
   H(5);
   if(a==='earthmap'||a==='earthglobe'){closePanel();if(EA.mode!==a.slice(5))setMode(a.slice(5));return}
   if(a==='freight'&&EA.canFreight)return explore(3,'freight',EA.mode);
   if(a==='atlas')return n?explore(n,'surface',EA.mode==='globe'?'globe':'map'):explore(0,'map',EA.mode);
   if(['plan','planworld','planeffort','planup','plandown'].includes(a)){
     if(a==='plan'||!simulation)simulation={index:planIndex(),count:3,effort:4};
     if(a==='planworld')simulation.index=n;
     if(a==='planeffort')simulation.effort=n;
     if(a==='planup')simulation.count=Math.min(50,simulation.count+1);
     if(a==='plandown')simulation.count=Math.max(1,simulation.count-1);
     pending=false;token++;refreshAt=0;
     return planPanel()
   }
   if(a==='orbit'||a==='explore'){
      if((view?.lv||0)<3){toast('月の開発は文明 Lv.3 からです');return}
      return explore(a==='explore'?n:undefined);
   }
   if(a==='planet'){selectedPort=n;return pageChange('ports')}
   if(a==='gate'){$('axGate'+n)?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return}
   if(a==='earth'){closePanel();setMode('map');return}
   if(a==='world'){token++;pending=false;return openWorld('news')}
   if(a==='summit'){const back=current()==='civ'?()=>enter('civ'):()=>openWorld(EA.worldTab);return EA.summit(back)}
   if(a==='invite')return earthInvite();
   if(a==='servers')return servers();
   if(a==='refresh')return enter(current());
   if(['civ','ports','war','log'].includes(a)){if(a==='ports'&&current()!=='ports')selectedPort=view?.lv===5?2:null;return enter(a)}
   if(a==='army')return openArmy('make');
   if(a==='trade'||a==='build')return openLand(a==='trade'?'mkt':'build');
   if(a==='size'){
     const expanded=$('eaPanel').querySelector('.ax-wrap details')?.open;
     chosen=n;show('war',view);
     const rules=$('eaPanel').querySelector('.ax-wrap details');if(rules)rules.open=!!expanded;
     return;
   }
   if(!view||!active())return;
   const d=view,page=current(),count=chosen;
   const asks={
     convoy:['移住船を送る','物資10で地球から'+places[n]+'へ100人を送ります。1時間で到着します。','出発する'],
     advance:['次の時代へ','この世界のみんなが文明Lv.'+(d.lv+1)+'「'+eras[d.lv]+'」へ進みます。','進む'],
     settle:[places[n]+'に移住','物資'+(n===1?12:24)+'を使って港をつくり、本拠地を移します。地球の国は残ります。','移住する'],
     upgrade:['港を拡張する',places[n]+'の港をLv.'+(d.ports[n]+1)+'に拡張します。物資'+upgradeCost(d,n)+'を使います。','拡張する'],
     move:['本拠地を移動','物資3で本拠地を'+places[n]+'へ移します。ほかの港は残ります。','移動する'],
     launch:[gates[n-1]+'へ出撃','物資'+count+'を使い、攻撃力'+(count+d.ports[d.base])+'の艦隊を送ります。'+((count-2)/6*10)+'分後に決着します。取り消しはできません。','出撃する']
   }[a];
   if(asks&&!await confirmEa(...asks))return;
   if(!active()||page!==current()||d!==view)return;
   return enter(page,a,n,a==='launch'?count:0);
 }
 function tick(){
  summit.tick();
  orbit.tick();siege.tick();
  if(EA.panelKey==='ax-orbit')return;
  if(!pending&&notifyAt&&Date.now()>=notifyAt&&!active()&&alive()&&!document.hidden){notifyAt=0;badge()}
  if(!pending&&refreshAt&&Date.now()>=refreshAt&&active()&&current()!=='servers'&&!document.hidden&&!$('eaModal').classList.contains('on')){
    refreshAt=0;enter(current());
  }
 }
 return {badge,links,bindLinks,reset,tick,servers};
}
