// Q47 — offline club. GC and records are local to this browser; no account operations.
(() => {
  'use strict';
  const key = 'orrivaeq.club.v1', bridge = () => window.Qbridge, $ = id => document.getElementById(id);
  const price = { car:0, h3:1600, m2:2200, t9:2600, s8:3200, r6:4200 };
  const courses = ['夕景の海岸','山岳の森','夜の港','朝焼けの峡谷'];
  const levels = ['初級','中級','上級'], cond = ['晴れ','雨'];
  const colors = [null,'#ed341f','#ff9329','#f3ce36','#0bb7a5','#2787ff','#8455cd','#f55788','#f0eee7','#515762'];
  const pigments = ['純正','朱赤','橙','黄','翡翠','青','紫','桃','白','鉄紺'];
  const parts = [['power','パワー','駆動力 +2.5% / Lv'],['grip','グリップ','旋回限界 +1.9% / Lv'],['brake','ブレーキ','制動力 +3.3% / Lv']];
  const cost=[350,700,1250], points=[10,7,5,3,1];
  const tests=[
    ['B1','ラインを読む','solo',0,0,'dry','爆発せずに完走','カーブの手前で減速。立ち上がりから加速しよう。',450,r=>r.crashes===0],
    ['B2','追い抜き','race',1,0,'dry','3位以内で完走','直線では前車の後ろにつき、速度を乗せて抜こう。',600,r=>r.place<=3],
    ['A1','雨のブレーキング','solo',2,1,'rain','爆発なし、耐久60%以上で完走','雨の日は早めに減速し、ハンドルを小さく切ろう。',750,r=>!r.crashes&&r.hp>=60],
    ['A2','連続ドリフト','trial',3,1,'dry','1,200 pt ＋ LINK 1回','S8がおすすめ。S字でDRIFTを押したまま、矢印を反対側に約0.2秒。連続で滑らせるとLINK。',950,r=>r.drift>=1200&&r.links>=1],
    ['S1','峠のタイム計測','solo',1,1,'dry','1分40秒以内に完走','最短ラインを意識し、向きを変えてからアクセルを開こう。',1400,r=>r.time<=100],
    ['S2','ナイトファイナル','race',2,2,'rain','雨の夜に2位以内で完走','改造したR6で、手動ブレーキに挑んでみよう。直線が勝負。',2000,r=>r.place<=2]
  ];
  // [course, AI difficulty, weather, laps]
  const season=()=>Math.max(0,data.seasons-(data.placements.length===4?1:0));
  function rounds(){
    // The completed season stays on screen until the driver explicitly advances.
    const n=season(),order=[0,1,2,3],route=[];
    let seed=n*7%24;
    while(order.length){const i=seed%order.length;seed=Math.floor(seed/order.length);route.push(order.splice(i,1)[0])}
    const wet=[4,10,1,12,2,5,8,3,6,9][n%10];
    return route.map((course,i)=>[course,[0,1,1,2][i],wet&(1<<i)?'rain':'dry',i===3?2:1]);
  }
  const cityModes={
    sprint:['ゲート走行','7ゲートを通過',400,v=>v.toFixed(2)+' 秒'],
    job:['配達','制限時間内に配送',350,v=>'荷物 '+Math.round(v)+'%'],
    drift:['街ドリフト','45秒で160 m',500,v=>Math.floor(v)+' m'],
    chase:['警察チェイス','6秒間姿を隠す',600,v=>v.toFixed(1)+' 秒'],
    tag:['鬼ごっこ','CPUから逃げ切る',550,v=>'鬼交代 '+Math.floor(v)+' 回'],
    rings:['リング回収','10個を集める',500,()=> '全10個回収']
  };
  const cityKeys=Object.keys(cityModes);
  const stampCount=()=>cityKeys.filter(k=>data.streets[k].wins>0).length;
  const ranking='ランキング・Gの対象は夕景の海岸、晴れ、1周、改造なし。CPU戦は中級限定、タイムアタックは難易度不問です。';
  const medal = p => p>=32?'ゴールド':p>=24?'シルバー':p>=17?'ブロンズ':'完走';
  const int = (n,max,def=0) => Number.isInteger(n)&&n>=0&&n<=max?n:def;
  const num = n => n.toLocaleString('ja-JP'), gc = n => num(n)+' GC';
  const stock = Object.freeze({power:0,grip:0,brake:0});
  const fresh = () => ({...stock,paint:null,standard:false});
  function read() {
    let a;
    try { a=JSON.parse(localStorage.getItem(key)) } catch {}
    a=a||{};
    const fleet={car:fresh()};
    for(const id of Object.keys(price)) {
      const c=a.fleet?.[id]; if(!c) continue;
      fleet[id]={power:int(c.power,3),grip:int(c.grip,3),brake:int(c.brake,3),paint:colors.includes(c.paint)?c.paint:null,standard:!!c.standard};
    }
    const streets={};
    for(const key of cityKeys){
      const r=a.streets?.[key];
      streets[key]={relay:int(r?.relay,100),wins:int(r?.wins,1e7),tries:int(r?.tries,1e7),best:Number.isFinite(r?.best)&&r.best>=0&&r.best<=1e8?r.best:0};
    }
    return {daily:int(a.daily,1e7),paceBest:int(a.paceBest,5000),paceDay:int(a.paceDay,1e7),fleet, streets, gc:int(a.gc,1e9,1800), passes:tests.map((_,i)=>!!a.passes?.[i]),
      settings:{difficulty:int(a.settings?.difficulty,2,1),weather:a.settings?.weather==='rain'?'rain':'dry',laps:int(a.settings?.laps,3)||1},
      placements:Array.isArray(a.placements)?a.placements.filter(x=>int(x,5)>0).slice(0,4):[],
      best:int(a.best,40), seasons:int(a.seasons,1e7), finishes:int(a.finishes,1e7)};
  }
  let data=read(), session=null, page='', eventId='', section='cup', pending='', notice='', busy=false, temporary=false;
  const total = () => data.placements.reduce((a,p)=>a+points[p-1],0);
  const car = () => bridge()?.car?.() || 'car';
  const profile = () => data.fleet[car()];
  const cfg = () => session||data.settings;
  const changed = () => document.dispatchEvent(new CustomEvent('q9change'));
  function save() {
    try { localStorage.setItem(key,JSON.stringify(data));temporary=false } catch { temporary=true }
    changed();
  }
  const club = window.Q9 = {
    get difficulty(){return cfg().difficulty},get weather(){return cfg().weather}, get laps(){return cfg().laps},
    get tune(){const c=profile();return c&&!c.standard?c:stock},
    get paint(){return profile()?.paint||null},
    get day(){return session?.day||0},get activeTitle(){return session?.title||''},
    get balance(){return data.gc},finish,cityFinish
  };
  const streetReports=new WeakSet();
  function cityFinish(report){
    if(!report||typeof report!=='object'||streetReports.has(report)||!cityKeys.includes(report.mode))return;
    streetReports.add(report);
    if(refreshAfterRace){data=read();refreshAfterRace=false}
    const {mode,won,score}=report,record=data.streets[mode];
    const first=won===true&&!record.wins;
    const value=Number.isFinite(score)&&score>=0?Math.min(score,1e8):0;
    let earned=0;
    record.tries++;
    if(won===true){
      const faster=mode==='sprint'||mode==='chase';
      if(first||(faster?value<record.best:value>record.best))record.best=value;
      record.wins++;
      earned=cityModes[mode][2]+(first?300:0)+(first&&stampCount()===cityKeys.length?1500:0);
      data.gc=Math.min(1e9,data.gc+earned);
    }
    save();
    if(won&&mode!=='rings'){
      const leg=relay(mode);
      queueMicrotask(()=>{
        const credit=$('b-credit')?.querySelector('span');
        if(credit)credit.textContent+='　/　街×決勝 '+leg.seed+'/40点';
      });
    }
    return {earned,balance:data.gc,first,toString(){return '+'+gc(earned)+'　残高 '+gc(this.balance)}};
  }
  // Personal bests seed the second leg. Improving the first leg never costs an entry.
  const relays={
    sprint:[0,'solo',v=>100-v,'60秒以内','海岸を70秒以内。超過1秒につき−2点',r=>60-2*Math.max(0,r.time-70)],
    job:[1,'solo',v=>v*.4,'荷物100%','山岳を100秒以内で無傷完走。損傷1%・超過1秒ごとに−1点',r=>60-(100-r.hp)-Math.max(0,r.time-100)],
    drift:[3,'trial',v=>v/7,'280 m','峡谷で1,200 pt＋LINK 2回。30 ptで1点、LINKで10点',r=>Math.min(40,r.drift/30)+10*Math.min(2,r.links||0)],
    chase:[2,'race',v=>60-v,'20秒以内','港で逃げ切ろう。1位60点、以降1つ下がるごとに−15点',r=>60-15*(r.place-1)],
    tag:[0,'race',v=>20+v*5,'鬼交代4回以上','海岸で接触を避けて首位へ。1位40点、順位ごとに−10点。無傷で＋20点',r=>40-10*(r.place-1)+(r.hp>=100?20:0)],
    rings:[3,'solo',()=>40,'10個回収','峡谷を90秒以内。超過1秒につき−2点',r=>60-2*Math.max(0,r.time-90)]
  };
  const purse=n=>n>=90?1800:n>=75?900:n>=60?400:0;
  const rank=n=>n>=90?'金':n>=75?'銀':n>=60?'銅':'未達';
  function relay(key){
    const rec=data.streets[key];
    if(!rec?.wins||!cityKeys.includes(key))return null;
    const [course,mode,score,target,goal,rate]=relays[key];
    const seed=Math.max(20,Math.min(40,Math.floor(score(rec.best))));
    return {id:'duo-'+key,relay:key,title:cityModes[key][0]+'　決勝',course,mode,weather:seed>=32?'dry':'rain',difficulty:1,laps:1,seed,rate,goal,
      hint:'街のベスト '+cityModes[key][3](rec.best)+' で '+seed+'点。'+target+'で満点。決勝は最大60点、爆発で0点。'+(seed<30?'金を狙うには街で30点以上が必要。':'金まであと'+(90-seed)+'点。')};
  }
  const dateIndex=()=>Math.floor((Date.now()+9*3600000)/86400000)
  function task(id) {
    if(id.startsWith('duo-'))return relay(id.slice(4));
    if(id==='pace'){
      const day=dateIndex()
      return {id,day,course:day%4,difficulty:1,weather:day%3?'dry':'rain',laps:1,mode:'solo',title:'デイリー　ペースセブン',goal:'7つの計測線のうち4つを指定速度 ±15 km/h で通過',hint:'±5 なら200点、±15 なら100点。連続成功で加点。矢印 ↓ は減速、↑ は加速。今日の初達成で700 GC。'}
    }
    if(id==='cup'){
      const round=data.placements.length;
      if(round>=4)return null;
      const [course,difficulty,weather,laps]=rounds()[round];
      return {id,round,season:season(),course,difficulty,weather,laps,mode:'race',title:'選手権　第'+(round+1)+'戦',goal:'4戦合計で17点以上を狙おう',hint:'1位から順に10・7・5・3・1点。着順は完走時に確定します。'};
    }
    const i=tests.findIndex(t=>t[0]===id);
    if(i<0)return null;
    const [code,label,mode,course,difficulty,weather,goal,hint,reward,pass]=tests[i];
    return {id,i,title:code+'　'+label,mode,course,difficulty,weather,laps:1,goal,hint,reward,pass};
  }
  const modal=document.createElement('dialog');
  modal.id='q9club';
  modal.setAttribute('aria-labelledby','clubTitle9');
  document.body.append(modal);
  const btn=(action,text,cl='',disabled=false,extra='')=>'<button type="button" data-pit="'+action+'" class="'+cl+'" '+(disabled?'disabled ':'')+extra+'>'+text+'</button>';
  const small=s=>'<small>'+s+'</small>';
  const tip=s=>'<p class="pitTip">'+s+'</p>';
  const label=s=>'<h3>'+s+'</h3>';
  const flag='<svg aria-hidden="true" viewBox="0 0 44 26"><path fill="currentColor" stroke="none" d="M0 26L12 0h8L8 26zm12 0L24 0h8L20 26zm12 0L36 0h8L32 26z"/></svg>';
  const tabs=(items,active,action,desc)=>'<div class="pitTabs" role="group" aria-label="'+desc+'">'+items.map(([k,v])=>btn(action+':'+k,v,'',false,'aria-pressed="'+(k===active)+'"')).join('')+'</div>';
  const weather=e=>cond[+(e.weather==='rain')];
  const conditions=e=>[courses[e.course],weather(e),e.laps+'周',e.mode==='race'?levels[e.difficulty]:''].filter(Boolean).join('　/　');
  const mainBtn=(action,text,disabled=false)=>btn(action,text+'<span aria-hidden="true">›</span>','pitGo',disabled);
  const details=(title,body)=>'<details><summary>'+title+'</summary>'+body+'</details>';
  const gcNote=()=>tip('完走や街の課題でGCを獲得。このブラウザで車の購入と強化に使えます。');
  function buyRow(key,amount,text) {
    if(data.gc<amount)return mainBtn('',gc(amount)+'　あと '+gc(amount-data.gc),true);
    if(pending===key)return '<div class="pitCheck">'+btn('undo','取消')+mainBtn('pay:'+key,gc(amount)+' で確定')+'</div>';
    return mainBtn('order:'+key,text+'　'+gc(amount));
  }
  function garage(){
    const id=car(), c=profile(), [name,desc,brand]=bridge().specs[id];
    const models=Object.keys(price).map(k=>[k,bridge().specs[k][0]]);
    let html=tabs(models,id,'vehicle','車両を選択');
    const more=details('車の情報・GCの使い方',tip(brand+' '+name+' ｜ '+desc)+gcNote()+tip('強化はソロ走行用。純正に戻してもパーツは残ります。')+tip(ranking));
    if(!c)return html+label(desc)+tip('無料でレンタル中。購入すると強化・塗装できます。')+buyRow('buy',price[id],'購入')+more;
    html+=tabs([['parts','強化'],['paint','塗装']],section,'sub','車庫メニュー');
    if(section==='paint'){
      html+='<div class="pitPaint">'+colors.map((col,i)=>btn('color:'+i,'<span style="--pigment:'+(col||'transparent')+'">'+(!i?'純正':c.paint===col?'✓':'')+'</span>','',false,'aria-label="'+pigments[i]+'" aria-pressed="'+(c.paint===col)+'"')).join('')+'</div>'+tip(pigments[colors.indexOf(c.paint)]+'　・　塗り替え無料');
    } else {
      html+=parts.map(([k,title,sub])=>{
        const v=c[k],amt=cost[v];
        const action=v===3?small('MAX'):btn('order:'+k,'＋ '+gc(amt),'pitBoost',amt>data.gc,'aria-label="'+title+'を強化　'+gc(amt)+'"');
        return '<div class="pitPart"><div>'+title+'</div><div class="pitLevels" role="img" aria-label="レベル'+v+'">'+[1,2,3].map(n=>'<span class="'+(v>=n?'lit':'')+'"></span>').join('')+'</div>'+action+'</div>'+(pending===k?tip('Lv.'+(v+1)+'　'+sub.replace(' / Lv',''))+buyRow(k,amt,title):'');
      }).join('');
      if(c.standard||parts.some(([k])=>c[k]))html+=btn('stock',c.standard?'純正走行中　→　強化を使う':'強化中　→　純正に戻す','pitLink');
    }
    return html+more;
  }
  function settings(){
    const d=data.settings;
    return label('CPUの強さ')+tabs(levels.map((n,i)=>[i,n]),d.difficulty,'difficulty','CPUの強さ')+
      label('天気')+tabs([['dry','晴れ'],['rain','雨']],d.weather,'weather','天候')+
      label('周回数')+tabs([1,2,3].map(i=>[i,i+'周']),d.laps,'laps','周回数')+
      mainBtn('close','決定')+details('大会・ランキングの条件',tip('大会・試験では走行条件が固定されます。')+tip(ranking));
  }
  const log=(title,score)=>'<div class="pitLog">'+title+'<strong>'+score+'</strong></div>';
  const row=(action,code,title,badge,done=false,note='')=>btn(action,'<strong>'+code+'</strong><span>'+title+(note?small(note):'')+'</span><b>'+badge+'</b>','pitTest'+(done?' stamped':''));
  function career(){
    const count=data.placements.length, score=total(),clear=data.passes.filter(Boolean).length;
    let html=tabs([['cup','大会'],['test','試験'],['journal','走破手帳'],['duo','街×決勝']],section,'sub','キャリア種別');
    if(section==='duo'){
      const sum=cityKeys.reduce((v,k)=>v+data.streets[k].relay,0);
      html+=log('街をクリアして決勝へ',sum+' / 600 pt');
      html+=cityKeys.map((k,i)=>{
        const f=relay(k),best=data.streets[k].relay;
        return row(f?'brief:'+f.id:'street:'+k,'0'+(i+1),cityModes[k][0],best?rank(best)+' '+best:f?'決勝へ':'街へ',best>=60);
      }).join('');
      return html+details('得点と報酬',tip('金 '+cityKeys.filter(k=>data.streets[k].relay>=90).length+'/6　街で32点以上なら決勝は晴れ。')+tip('銅60点で400、銀75点で900、金90点で1,800 GC。昇格時は差額を獲得。'))+btn('sub:journal','街の記録を更新する','pitLink');
    }
    if(section==='journal'){
      const stamps=stampCount();
      const title=stamps===6&&clear===6&&data.best>=32?'クラブマスター':stamps===6?'街のエース':stamps>=3?'街の常連':'ルーキー';
      html+=log('街のチャレンジ',stamps+' / 6 達成');
      html+=cityKeys.map((key,i)=>{
        const [name,goal,award,format]=cityModes[key],r=data.streets[key];
        return row('street:'+key,r.wins?'✓':'0'+(i+1),name,r.wins?'再挑戦':'+'+gc(award+300),!!r.wins,r.wins?format(r.best)+'　'+r.wins+'回達成':goal);
      }).join('');
      return html+details('称号・報酬',tip(title+'　試験 '+clear+'/6　大会 '+data.best+' pt')+tip('街と試験を制覇し、大会で32 ptを取るとクラブマスター。')+tip('成功で「街×決勝」が解禁。初回は各300 GCのボーナス込み。全6種達成でさらに1,500 GC。'))+btn('goGarage','車を強化する','pitLink');
    }
    if(section==='test'){
      html+=log('ライセンス試験',clear+'/6 合格');
      return html+tests.map(([id,title,,,,,,,award],i)=>row('brief:'+id,id,title,data.passes[i]?'合格 ✓':'+'+gc(award),data.passes[i])).join('');
    }
    const day=dateIndex(), route=rounds(),done=count===4;
    const [course,d,w,laps]=route[count]||[];
    html+='<div class="pitNext">'+small('シーズン '+(season()+1)+'　・　'+(done?'最終結果':'第'+(count+1)+'戦 / 全4戦'))+'<strong>'+(done?medal(score):courses[course])+'</strong>'+
      (done?'自己最高 '+data.best+' pt':levels[d]+'　'+cond[+(w==='rain')]+'　'+laps+'周')+
      '<div class="pitSteps">'+route.map((_,i)=>'<i class="'+(i<count?'past':i===count?'now':'')+'"></i>').join('')+'</div></div>'+
      (done?mainBtn('newcup','次のシーズンへ'):mainBtn('brief:cup','第'+(count+1)+'戦へ'));
    html+=details('大会記録　'+score+' pt',tip('自己最高 '+data.best+' pt')+route.map(([course,difficulty,w,laps],i)=>'<div class="pitLeg '+(i===count?'now':'')+'"><b>0'+(i+1)+'</b><span>'+courses[course]+small(levels[difficulty]+'　'+cond[+(w==='rain')]+'　'+laps+'周')+'</span><b>'+(i===count?'次戦':i<count?data.placements[i]+'位　+'+points[data.placements[i]-1]:'—')+'</b></div>').join('')+tip('完走 500 GC　銅 17 pt で 1,000 GC<br>銀 24 pt で 1,800 GC　金 32 pt で 3,000 GC')+gcNote());
    return html+row('brief:pace','07','今日の挑戦',data.daily===day?'達成 ✓':'+700 GC',data.daily===day,data.paceDay===day?'ペースセブン　'+data.paceBest+' pt':'ペースセブン');
  }
  function brief(){
    const e=task(eventId);if(!e)return career();
    return '<div class="pitBrief">'+small(conditions(e))+'<strong>'+e.title+'</strong>'+e.goal+'</div>'+
      mainBtn('launch',e.course===bridge().course?'挑戦する':'コースを読み込む')+btn('back','一覧へ戻る','pitLink')+
      details('攻略のヒント・得点',tip(e.hint)+(e.relay?tip('自己最高 '+data.streets[e.relay].relay+' pt　/　銅60　銀75　金90')+btn('street:'+e.relay,'街の記録に再挑戦','pitLink'):e.day?tip('日本時間0時に更新') :e.reward?tip(data.passes[e.i]?'合格済み・再挑戦できます':'初回合格　+'+gc(e.reward)):tip('現在 '+total()+' pt　/　全4戦')));
  }
  const pages={garage9:['GARAGE','ガレージ',garage],events9:['RACE SETUP','走行条件',settings],career9:['DRIVER CLUB','大会・試験',career],brief:['RACE ENTRY','出走確認',brief]};
  function render(reset=false){
    const [en,jp,html]=pages[page], prev=modal.querySelector('.pitBody')?.scrollTop||0;
    const focused=document.activeElement?.dataset?.pit;
    modal.classList.toggle('pitGarage',page==='garage9');
    modal.innerHTML='<div class="pitPane"><div class="pitHead"><div><h2 id="clubTitle9">'+jp+'</h2></div><div class="pitCash">'+flag+gc(data.gc)+'</div>'+btn('close','×','pitClose',false,'aria-label="閉じる"')+'</div><div class="pitBody">'+
      (busy?tip('車両を読み込み中…'):html())+(temporary?tip('保存できません。この画面を離れると進行状況が消えます。'):'')+'<div class="pitNotice" role="status">'+notice+'</div></div></div>';
    const scroller=modal.querySelector('.pitBody');
    if(page==='events9')scroller.classList.add('setup');
    if(page==='career9')scroller.classList.add(section==='cup'?'series':'exams');
    document.body.classList.toggle('pitPreview9',page==='garage9');
    if(!reset)scroller.scrollTop=prev;
    const target=Array.from(modal.querySelectorAll('[data-pit]')).find(n=>n.dataset.pit===focused);
    if(target&&!reset)target.focus({preventScroll:true});
    if(pending)modal.querySelector('.pitCheck')?.scrollIntoView({block:'nearest'});
    if(notice)modal.querySelector('.pitNotice').scrollIntoView({block:'nearest'});
  }
  // Refresh other garage tabs only in the menu so a live race keeps the same set-up.
  let refreshAfterRace=false;
  function refreshStorage(){
    refreshAfterRace=false;
    data=read();pending='';changed();
    if(modal.open)render();
  }
  window.addEventListener('storage',event=>{
    if(event.key!==key)return;
    if(document.body.dataset.state==='home')refreshStorage();
    else refreshAfterRace=true;
  });
  function open(id){
    if(!bridge()||!pages[id])return;
    page=id;pending=notice='';
    if(page==='garage9')section='parts';
    if(page==='career9')section='cup';
    document.body.classList.add('pitOpen9');
    render(true);
    if(!modal.open)modal.showModal();
    modal.querySelector('.pitClose').focus({preventScroll:true});
  }
  const close=()=>{modal.close();document.body.classList.remove('pitOpen9','pitPreview9')};
  document.addEventListener('click',e=>{
    const target=e.target.closest('#garage9,#events9,#career9');
    if(target&&document.body.dataset.state==='home')open(target.id);
  });
  modal.addEventListener('keydown',e=>e.stopPropagation());
  modal.addEventListener('cancel',e=>{e.preventDefault();close()});
  function openBrief(id){
    const e=task(id);if(!e)return;
    section=e.relay?'duo':id==='cup'||id==='pace'?'cup':'test'; eventId=id;open('brief');
  }
  function launch(){
    const e=task(eventId);if(!e)return;
    if(bridge().course!==e.course){
      const target=new URL(location.href);
      target.searchParams.set('course',e.course);
      target.hash='q9='+e.id;
      location.assign(target.href);return;
    }
    close();
    session=e;changed();
    if(bridge().start(e.mode)===false){
      session=null;changed();openBrief(e.id);
      notice='車両の準備中です。少し待って再度お試しください。';render();
    }
  }
  function enterRoute(){
    const match=location.hash.match(/^#q9=(pace|cup|duo-[a-z]+|[BAS][12])$/);
    if(!match||!bridge())return;
    history.replaceState(null,'',location.pathname+location.search);
    openBrief(match[1]);
  }
  window.addEventListener('qbridge9',enterRoute);
  if(bridge())enterRoute();
  new MutationObserver(()=>{
    if(document.body.dataset.state==='home'&&refreshAfterRace)refreshStorage();
    if(document.body.dataset.state==='home'&&session){session=null;changed()}
    if(document.body.dataset.state!=='home'&&modal.open)close();
  }).observe(document.body,{attributes:true,attributeFilter:['data-state']});
  modal.addEventListener('click',async e=>{
    const button=e.target.closest('button[data-pit]');
    if(!button){if(e.target===modal)close();return}
    const [action,val]=button.dataset.pit.split(':');
    if(action==='close')return close();
    if(busy)return;
    const lastOrder=pending;pending=notice='';
    let reset=false;
    if(action==='vehicle'){
      busy=true;render();
      try{if(!await bridge().select(val))notice='読込に失敗しました。もう一度選択してください。'}
      catch{notice='車両を読み込めませんでした。'}
      finally{busy=false}
      if(!modal.open)return;
      bridge().repaint();reset=true;
    } else if(action==='sub'){
      section=val;reset=true;
    } else if(action==='order'){
      pending=val;
    } else if(action==='pay'&&val===lastOrder){
      const id=car(), c=profile(), purchase=val==='buy'&&!c;
      const amount=purchase?price[id]:cost[c?.[val]];
      if(amount>0&&amount<=data.gc){
        data.gc-=amount;
        if(purchase)data.fleet[id]=fresh();
        else {c[val]++;c.standard=false}
        save();notice=purchase?bridge().specs[id][0]+' を購入しました':parts.find(p=>p[0]===val)[1]+'　Lv.'+c[val]+' に強化しました';
        bridge().repaint();
      }
    } else if(action==='stock'){
      profile().standard=!profile().standard;save();
    } else if(action==='color'){
      profile().paint=colors[+val];save();bridge().repaint();
    } else if(['difficulty','weather','laps'].includes(action)){
      data.settings[action]=action==='weather'?val:+val;save();
    } else if(action==='street'&&cityKeys.includes(val)){
      close();window.q9StreetRequest=val;$('city').click();return;
    } else if(action==='goGarage')return open('garage9');
    else if(action==='newcup'){
      data.placements=[];save();reset=true;
    } else if(action==='brief')return openBrief(val);
    else if(action==='back'){page='career9';reset=true}
    else if(action==='launch')return launch();
    render(reset);
  });
  // A fresh race report is issued exactly once per finish. A replay changes no balance.
  const counted=new WeakSet();
  function finish(r){
    if(!r||typeof r!=='object'||counted.has(r)||!['race','solo','trial'].includes(r.mode)||!Number.isFinite(r.time)||r.time<=0)return;
    counted.add(r);
    const raceSettings=cfg();
    if(refreshAfterRace){
      data=read();
      refreshAfterRace=false;
    }
    const e=session, championship=e?.id==='cup';
    const place=int(r.place,5)||5;
    const base=(350+(r.mode==='race'?[450,310,210,130,65][place-1]+raceSettings.difficulty*70:0)
      +(raceSettings.weather==='rain'?120:0)+(r.crashes===0&&r.hp>=90?150:0))*(int(r.laps,3)||1);
    let bonus=0,desc='',next='',go='';
    if(e&&e.course===r.course&&e.mode===r.mode){
      if(e.relay){
        const rec=data.streets[e.relay];
        const track=r.crashes?0:Math.max(0,Math.min(60,Math.floor(e.rate(r)||0)));
        const score=e.seed+track,previous=rec.relay;
        rec.relay=Math.max(previous,score);
        bonus=purse(rec.relay)-purse(previous);
        desc='街 '+e.seed+' ＋ 決勝 '+track+' ＝ '+score+'点　'+rank(score)+(score>previous?'　新記録':'　最高 '+previous)+(bonus?'　+'+gc(bonus):'');
        go='duoResults';next='街×決勝へ';
      }else if(e.day){
        if(r.hits>=4&&data.daily!==e.day){bonus=700;data.daily=e.day}
        data.paceBest=Math.max(data.paceDay===e.day?data.paceBest:0,r.pace);data.paceDay=e.day
        desc='成功 '+r.hits+'/7　自己最高 '+data.paceBest+' pt'+(bonus?'　+700 GC':'')
      }else if(championship&&e.season===season()&&data.placements.length===e.round){
        data.placements.push(place);
        const sum=total();
        desc='第'+(e.round+1)+'戦 +'+points[place-1]+' pt　合計 '+sum+' pt';
        if(data.placements.length===4){
          data.seasons++;data.best=Math.max(data.best,sum);
          bonus=sum>=32?3000:sum>=24?1800:sum>=17?1000:500;
          desc='選手権 '+medal(sum)+'　'+sum+' pt　+'+gc(bonus);
          next='大会結果へ';go='cupResults';
        }else{next='次戦へ';go='cup'}
      }else if(championship){
        desc='練習走行　選手権の順位は確定済み';
        next='大会へ';go='cupResults';
      }else{
        const passed=e.pass(r);
        if(passed&&!data.passes[e.i]){data.passes[e.i]=true;bonus=e.reward}
        desc=e.id+'　'+(passed?'合格'+(bonus?'　+'+gc(bonus):''):'未達　'+e.goal);
        go=passed&&e.i<tests.length-1?tests[e.i+1][0]:'testResults';
        next=go==='testResults'?'課題一覧へ':'次の課題へ';
      }
    }
    const drift=Math.min(650,Math.floor(Math.max(0,Number(r.drift)||0)/5));
    const earned=base+bonus+drift;
    data.gc=Math.min(1e9,data.gc+earned);data.finishes++;save();
    const reward=$('reward9')||document.createElement('div');
    reward.id='reward9';
    $('stats')?.after(reward);
    reward.innerHTML='<div><b>+'+gc(earned)+'</b>　残高 '+gc(data.gc)+(desc?small(desc):'')+(temporary?small('端末に保存できませんでした'):'')+'</div>'+(next?btn('next',next):'');
    if(next)reward.querySelector('button').onclick=()=>{
      document.querySelector('#result .back')?.click();
      if(go==='cupResults'||go==='testResults'||go==='duoResults'){open('career9');section=go==='duoResults'?'duo':go==='testResults'?'test':'cup';render(true)}
      else openBrief(go);
    };
  }
})();
