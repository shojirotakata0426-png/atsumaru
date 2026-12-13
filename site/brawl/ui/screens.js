/* BRAWL: SMALL WORLD — メニュー画面
   ホーム（ロビー）／モード選択／キャラ／トロフィーロード／バトルパス／ショップ／ミッションと実績／ランキング／フレンド／相手さがし／結果
   ごほうび：コイン・パスポイント・宝箱。育成データはサーバー（brawl_profile.prog）に保存し、端末にも控えを置く。 */
(function(){
/* v259：結果画面の数字のカウントアップ */
const BW_STILL=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('lowfx')||document.body.classList.contains('no-motion')}catch(e){return false}};
function BW_COUNT(el,n,sign,delay){if(!el||!(n>0)||BW_STILL()){return}const dur=Math.min(900,380+n*6);el.textContent=sign+'0';setTimeout(()=>{const t0=performance.now();const st=t=>{if(!el.isConnected)return;const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=sign+Math.round(n*e);if(k<1)requestAnimationFrame(st);else{el.textContent=sign+n;el.classList.add('bw-done')}};requestAnimationFrame(st)},delay||0)}

const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LKEY='brawl_prog',XP_LV=lv=>80+lv*40,MAXLV=10,PASS_STEP=100,PASS_N=30;
const MISSIONS=[
  {k:'play',n:'バトルを3回あそぶ',goal:3,xp:60,c:40},{k:'win',n:'2回勝つ',goal:2,xp:80,c:60},{k:'dmg',n:'合計8000ダメージ',goal:8000,xp:70,c:50},
  {k:'kill',n:'相手を5回たおす',goal:5,xp:70,c:50},{k:'boss',n:'ボスバトルに1回挑戦',goal:1,xp:60,c:40},{k:'team',n:'チームバトルを1回あそぶ',goal:1,xp:60,c:40},
  {k:'chal',n:'チャレンジでウェーブ3まで行く',goal:3,xp:80,c:60},{k:'online',n:'オンライン対戦を1回あそぶ',goal:1,xp:90,c:70}
];
const ACH=[
  {k:'win1',n:'はじめての勝利',d:'どこかで1回勝つ',t:p=>p.st.win>=1},{k:'win10',n:'10勝',d:'合計10回勝つ',t:p=>p.st.win>=10},{k:'win50',n:'50勝',d:'合計50回勝つ',t:p=>p.st.win>=50},
  {k:'online1',n:'ライバル撃破',d:'オンラインで1回勝つ',t:p=>p.st.onwin>=1},{k:'boss1',n:'ボスハンター',d:'ボスを1回たおす',t:p=>p.st.boss>=1},
  {k:'bossall',n:'ボスマスター',d:'ギガアリとメカガラスを両方たおす',t:p=>p.st.ant>=1&&p.st.crow>=1},{k:'wave5',n:'波に乗る',d:'チャレンジでウェーブ5',t:p=>p.st.wave>=5},
  {k:'wave10',n:'大波',d:'チャレンジでウェーブ10',t:p=>p.st.wave>=10},{k:'lv5',n:'育ちざかり',d:'どれかのキャラをLv5に',t:p=>Object.values(p.lv).some(v=>v>=5)},
  {k:'lv10',n:'きわめし者',d:'どれかのキャラをLv10に',t:p=>Object.values(p.lv).some(v=>v>=10)},{k:'streak5',n:'5連勝',d:'5回つづけて勝つ',t:p=>p.st.best>=5},
  {k:'box10',n:'宝箱コレクター',d:'宝箱を10個あける',t:p=>p.st.box>=10}
];
const LOGIN=[{coins:50},{box:'box'},{coins:100},{box:'box'},{coins:150},{box:'box'},{box:'big'}];
const SHOP=[{k:'box',n:'宝箱',price:100,box:'box'},{k:'big',n:'大きな宝箱',price:280,box:'big'},{k:'xp',n:'経験値パック',price:120,xp:150},{k:'skin',n:'スキン',price:350,skin:1}];
function road(){const C=window.BRAWL_CHARS,R=[];window.BRAWL_ORDER.forEach(k=>{if(C[k].unlock>0)R.push({t:C[k].unlock,ch:k})});
  [[5,'box'],[15,'coins',80],[20,'box'],[33,'coins',120],[50,'big'],[70,'box'],[95,'coins',200],[125,'big'],[155,'box'],[185,'coins',250],[230,'big'],[260,'box'],[300,'big'],[350,'coins',500],[400,'big']].forEach(([t,k,a])=>R.push(k==='coins'?{t,coins:a}:{t,box:k==='big'?'big':'box'}));
  return R.sort((a,b)=>a.t-b.t)}
function passReward(i){if(i%10===9)return i===29?{box:'big',n:3}:{skin:i===9?'mint':'sakura'};return [{coins:60},{box:'box'},{coins:80},{xp:100},{box:'box'},{coins:100},{box:'big'},{coins:120},{xp:150}][i%9]}
function blank(){return {ch:'piko',mode:'duel',diff:'easy',skin:{},xp:{},lv:{},ach:{},own:{},st:{win:0,onwin:0,boss:0,ant:0,crow:0,wave:0,box:0,best:0},mis:null,coins:0,tok:0,season:'',pass:{},road:{},login:{day:'',n:0},first:'',streak:0,shop:{day:'',b:{}},set:{}}}
function norm(p){const b=blank();p=Object.assign(b,p||{});['skin','xp','lv','ach','st','own','pass','road','login','shop','set'].forEach(k=>{p[k]=Object.assign({},b[k],p[k]||{})});return p}

function Screens(root,host){
  const CH=window.BRAWL_CHARS,ORDER=window.BRAWL_ORDER,ART=window.BRAWL_ART,CPU=window.BRAWL_CPU,RU=window.BRAWL_RULES,ON=window.BRAWL_ONLINE;
  let battle=null,SV=null,P=null,mt=null,pt=null,ticker=null;
  const I=k=>'<img class="bw-ic" src="'+ART.icon(k)+'" alt="">';
  const loggedIn=()=>!!(host.sb&&host.me&&host.me.id);
  function local(){try{return norm(JSON.parse(localStorage.getItem(LKEY)||'{}'))}catch(e){return norm({})}}
  P=local();
  function save(){try{localStorage.setItem(LKEY,JSON.stringify(P))}catch(e){}if(loggedIn())host.sb.rpc('brawl_save_prog',{p:P}).then(()=>{},()=>{})}
  function load(force){if(SV&&!force)return Promise.resolve(SV);if(!loggedIn())return Promise.resolve(null);
    return host.sb.rpc('brawl_me').then(({data})=>{SV=data||null;if(SV&&SV.prog&&Object.keys(SV.prog).length){const loc=P;const sv=norm(SV.prog);P=(sv.coins||0)+(sv.st.win||0)>=(loc.coins||0)+(loc.st.win||0)?sv:loc;P.ch=loc.ch||P.ch;P.mode=loc.mode||P.mode;P.diff=loc.diff||P.diff}return SV}).catch(()=>null)}
  const tro=()=>SV?SV.tro:0;
  const unlocked=k=>CH[k].unlock<=tro()||!!P.own['ch:'+k];
  const lv=k=>Math.max(1,P.lv[k]||1);
  const season=()=>RU.dayKey().slice(0,7);
  function chkSeason(){if(P.season!==season()){P.season=season();P.tok=0;P.pass={}}}
  function missions(){const day=RU.dayKey();if(!P.mis||P.mis.day!==day){const n=Math.floor(Date.now()/864e5);const pick=[];let i=0;while(pick.length<3){const m=MISSIONS[(n*7+i*5)%MISSIONS.length];if(!pick.includes(m.k))pick.push(m.k);i++}P.mis={day,list:pick.map(k=>({k,v:0,done:false}))}}return P.mis}
  function addXp(ch,amt){let L=lv(ch),xp=(P.xp[ch]||0)+amt,up=false;while(L<MAXLV&&xp>=XP_LV(L)){xp-=XP_LV(L);L++;up=true}P.lv[ch]=L;P.xp[ch]=L>=MAXLV?0:xp;return up}
  const skinOwned=(ch,k)=>{const s=ART.skins().find(x=>x.k===k);if(!s)return false;if(s.shop)return !!P.own[ch+':'+k];return lv(ch)>=s.lv};
  // ---- ごほうび ----
  function rollBox(kind){const n=kind==='big'?3:1,out=[];const un=ORDER.filter(unlocked);
    {const lock=ORDER.filter(k=>!unlocked(k));if(lock.length&&Math.random()<(kind==='big'?.3:.1)){const k=lock.sort((a,b)=>CH[a].unlock-CH[b].unlock)[0];out.push({newch:k})}}
    for(let i=0;i<n;i++){const r=Math.random();
      if(r<.12){const cand=[];un.forEach(c=>['mint','sakura'].forEach(k=>{if(!P.own[c+':'+k])cand.push([c,k])}));if(cand.length){const [c,k]=cand[Math.floor(Math.random()*cand.length)];out.push({skin:k,ch:c});continue}}
      if(r<.5){const c=un[Math.floor(Math.random()*un.length)];out.push({xp:(kind==='big'?60:40)+Math.floor(Math.random()*40),ch:c})}
      else out.push({coins:(kind==='big'?40:18)+Math.floor(Math.random()*(kind==='big'?60:30))})}
    if(kind==='big')out.push({coins:50});return out}
  function apply(list){list.forEach(r=>{if(r.newch)P.own['ch:'+r.newch]=1;if(r.coins)P.coins+=r.coins;if(r.xp)addXp(r.ch||P.ch,r.xp);if(r.skin)P.own[(r.ch||P.ch)+':'+r.skin]=1});save()}
  const rwHtml=r=>r.newch?'<div class="bw-rw rare"><span class="bw-rw-pic" data-ch="'+r.newch+'"></span><b>新キャラ！</b><small>'+esc(CH[r.newch].n)+'</small></div>':r.coins?'<div class="bw-rw">'+I('coin')+'<b>+'+r.coins+'</b><small>コイン</small></div>':r.xp?'<div class="bw-rw"><span class="bw-rw-pic" data-ch="'+(r.ch||P.ch)+'"></span><b>+'+r.xp+' XP</b><small>'+esc(CH[r.ch||P.ch].n)+'</small></div>':r.skin?'<div class="bw-rw rare"><span class="bw-rw-pic" data-ch="'+r.ch+'" data-skin="'+r.skin+'"></span><b>スキン！</b><small>'+esc(CH[r.ch].n)+'・'+(r.skin==='mint'?'ミント':'サクラ')+'</small></div>':r.box?'<div class="bw-rw">'+I(r.box==='big'?'bigbox':'box')+'<b>'+(r.box==='big'?'大きな宝箱':'宝箱')+'</b><small>'+(r.n>1?'×'+r.n:'')+'</small></div>':r.char?'<div class="bw-rw rare"><span class="bw-rw-pic" data-ch="'+r.char+'"></span><b>新キャラ！</b><small>'+esc(CH[r.char].n)+'</small></div>':'';
  function modal(html,cls){const m=document.createElement('div');m.className='bw-modal '+(cls||'');m.innerHTML='<div class="bw-mbox">'+html+'</div>';root.appendChild(m);
    m.querySelectorAll('.bw-rw-pic').forEach(e=>e.appendChild(ART.portrait(e.dataset.ch,3,e.dataset.skin)));requestAnimationFrame(()=>m.classList.add('on'));return m}
  function closeModal(m,cb){m.classList.remove('on');setTimeout(()=>{m.remove();cb&&cb()},200)}
  // 宝箱をあける演出
  function openBox(kind,cb,count){count=count||1;const all=[];for(let i=0;i<count;i++)all.push(...rollBox(kind));P.st.box+=count;apply(all);host.hap&&host.hap([30,40,30]);
    const m=modal('<div class="bw-chest"><img class="bw-pix" src="'+ART.icon(kind==='big'?'bigbox':'box')+'"><i class="bw-burst"></i></div><div class="bw-rws"></div><button class="bw-btn-y bw-mok">OK</button>','box');
    const ch=m.querySelector('.bw-chest');setTimeout(()=>{ch.classList.add('open');host.blip&&host.blip(660,.2,.06,'triangle');host.confetti&&host.confetti(80);
      const L=m.querySelector('.bw-rws');all.forEach((r,i)=>setTimeout(()=>{L.insertAdjacentHTML('beforeend',rwHtml(r));const e=L.lastElementChild;if(e)e.querySelectorAll('.bw-rw-pic').forEach(x=>x.appendChild(ART.portrait(x.dataset.ch,3,x.dataset.skin)));host.blip&&host.blip(880+i*80,.08,.04,'square')},250+i*260))},700);
    m.querySelector('.bw-mok').onclick=()=>closeModal(m,cb)}
  function grant(r,cb){if(r.box){openBox(r.box,cb,r.n||1);return}if(r.skin&&!r.ch)r.ch=P.ch;apply([r]);const m=modal('<div class="bw-rws big">'+rwHtml(r)+'</div><button class="bw-btn-y bw-mok">OK</button>','gift');host.blip&&host.blip(880,.15,.05,'triangle');m.querySelector('.bw-mok').onclick=()=>closeModal(m,cb)}

  const stop=()=>{if(mt){mt.cancel();mt=null}if(pt){pt.cancel();pt=null}clearInterval(ticker)};
  const topbar=(title)=>'<div class="bw-tb">'+(title?'<button class="bw-back" aria-label="もどる">‹</button><div class="bw-ttl">'+title+'</div>':'<button class="bw-back" aria-label="アツマルにもどる">‹</button><div class="bw-me"><b>'+esc(host.me&&host.me.name||'あなた')+'</b><small>'+(SV?'勝ち '+SV.wins:'')+'</small></div>')+
    '<div class="bw-pill">'+I('trophy')+'<b>'+(SV?SV.tro:'…')+'</b></div><div class="bw-pill">'+I('coin')+'<b>'+P.coins+'</b></div></div>';
  const backTo=fn=>{const b=root.querySelector('.bw-back');if(b)b.onclick=()=>{stop();host.hap&&host.hap(4);fn()}};
  const scene=(inner,cls)=>'<div class="bw-scr '+(cls||'')+'"><div class="bw-bg"><i class="bw-cl c1"></i><i class="bw-cl c2"></i><i class="bw-cl c3"></i><div class="bw-ground"></div></div>'+inner+'</div>';
  const myPlayer=()=>({id:host.me&&host.me.id||'me',name:host.me&&host.me.name||'あなた',ch:P.ch,skin:P.skin[P.ch]||'me',lv:lv(P.ch)});
  // ロビーの飾り（もらった小物を積み上げる）
  const dp=(f,st)=>'<img class="bw-dp" src="brawl/assets/'+f+'.png?v=1" style="'+st+'" alt="">';
  const DECO='<i class="bw-dsh"></i>'+
    dp('kitchen/match','left:-2%;bottom:14%;width:27%')+dp('kitchen/stone','left:4%;bottom:33%;width:15%')+dp('garden/leaf','left:-6%;bottom:2%;width:16%;transform:rotate(-18deg)')+
    dp('garden/stone','right:-3%;bottom:13%;width:25%')+dp('kitchen/mushroom','right:5%;bottom:34%;width:13%')+dp('park/cap','right:22%;bottom:6%;width:11%')+
    dp('garden/mushroom','left:20%;bottom:3%;width:11%')+dp('kitchen/pebble','right:12%;bottom:0%;width:13%')+
    dp('garden/cap','left:26%;bottom:13%;width:48%;z-index:1')+dp('garden/bush','left:-14%;bottom:40%;width:20%;opacity:.9')+dp('kitchen/bush','right:-12%;bottom:44%;width:18%;opacity:.9');
  const MODEART={train:'#2f9a8a',duel:'#ff8a1f',boss:'#a24dff',team:'#3a8cff',challenge:'#ff4a4a',cpu:'#4ac06a'};

  const S={
    home(){stop();chkSeason();const c=CH[P.ch],L=lv(P.ch),xp=P.xp[P.ch]||0,td=RU.today(),mis=missions(),md=RU.MODES[P.mode]||RU.MODES.duel;
      const R=road(),next=R.find(r=>r.t>tro()),prev=[...R].reverse().find(r=>r.t<=tro()),pr=next?Math.max(0,Math.min(1,(tro()-(prev?prev.t:0))/(next.t-(prev?prev.t:0)))):1;
      const roadN=R.filter(r=>r.t<=tro()&&!P.road[r.t]&&!r.ch).length,misN=mis.list.filter(m=>m.done&&!m.got).length,passN=Array.from({length:PASS_N},(_,i)=>i).filter(i=>P.tok>=(i+1)*PASS_STEP&&!P.pass[i]).length;
      const loginOk=P.login.day!==RU.dayKey(),firstOk=P.first!==RU.dayKey();
      const sub=P.mode==='train'?'ごほうびなし・技のためし打ち':P.mode==='challenge'?'今日：'+td.rule.n:P.mode==='boss'?'ボス：'+window.BRAWL_BOSS[td.boss].n:P.mode==='duel'?'オンライン 1対1':P.mode==='team'?'3対3・CPU補充あり':CPU.DIFF[P.diff].n;
      root.innerHTML=scene(topbar('')+'<div class="bw-hm">'+
        '<button class="bw-road" data-go="road">'+I('trophy')+'<div><small>トロフィーロード'+(next?' ・ 次：'+(next.ch?CH[next.ch].n+'を解放':next.box?(next.box==='big'?'大きな宝箱':'宝箱'):next.coins+'コイン'):'')+'</small><i><span style="width:'+Math.round(pr*100)+'%"></span></i></div><b>'+(next?next.t:'MAX')+'</b>'+(roadN?'<em>'+roadN+'</em>':'')+'</button>'+
        '<div class="bw-hs l"><button data-go="shop">'+I('coin')+'<b>ショップ</b></button><button data-go="chars"><img class="bw-ic" src="brawl/assets/'+P.ch+'/portrait.png?v=2"><b>キャラ</b></button><button data-go="pass">'+I('token')+'<b>パス</b>'+(passN?'<em>'+passN+'</em>':'')+'</button><button data-go="mis">'+I('gift')+'<b>ミッション</b>'+(misN||mis.list.some(m=>!m.done)?'<em>'+(misN||mis.list.filter(m=>!m.done).length)+'</em>':'')+'</button></div>'+
        '<div class="bw-hs r"><button data-go="settings"><b class="bw-gear">⚙</b><b>設定</b></button><button data-go="rank">'+I('crown')+'<b>ランキング</b></button><button data-go="party">'+'<img class="bw-ic" src="brawl/assets/kero/portrait.png?v=2">'+'<b>フレンド</b></button>'+(loginOk?'<button data-go="login" class="glow">'+I('box')+'<b>ログイン</b><em>!</em></button>':'')+'</div>'+
        '<div class="bw-stage" data-go="chars"><div class="bw-dioc"><div class="bw-dio">'+DECO+'<div class="bw-hero"></div></div></div><div class="bw-plate"><b>'+esc(c.n)+'</b><span>Lv'+L+'</span><i><s style="width:'+(L>=MAXLV?100:Math.round(xp/XP_LV(L)*100))+'%"></s></i><small>タップでキャラ変更</small></div></div>'+
        (firstOk?'<div class="bw-first">今日の初勝利でコイン2倍！</div>':P.streak>=2?'<div class="bw-first">🔥 '+P.streak+'連勝中！ ボーナスUP</div>':'<div class="bw-first off"></div>')+
        '<div class="bw-bottom"><button class="bw-modebtn m-'+P.mode+'" data-go="modes"><i>'+md.icon+'</i><div><b>'+md.n+'</b><small>'+esc(sub)+'</small></div><span>変更</span></button><button class="bw-play" data-go="play">バトル</button></div></div>','bw-home');
      const hero=root.querySelector('.bw-hero');hero.appendChild(ART.portrait(P.ch,8,P.skin[P.ch]));
      root.querySelector('.bw-back').onclick=()=>host.close();
      root.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{host.hap&&host.hap(5);const g=b.dataset.go;
        if(g==='play'){const k=P.mode;if(k==='train')S.train();else if(k==='cpu')S.cpuPick();else if(k==='challenge')S.challenge();else S.match(k);return}
        if(g==='login'){S.login();return}if(g==='settings'){S.settings();return}({chars:S.chars,road:S.road,shop:S.shop,pass:S.pass,mis:S.mis,rank:S.rank,party:S.party,modes:S.modes})[g]()});
      if(!SV)load().then(v=>{if(v&&root.querySelector('.bw-home'))S.home()});
      if(window.BRAWL_DUEL){const d=window.BRAWL_DUEL;window.BRAWL_DUEL=null;S.vsDuel(d);return}
      if(window.BRAWL_JOIN){const code=window.BRAWL_JOIN;window.BRAWL_JOIN=null;S.party(code);return}
      if(loginOk&&!S._loginShown){S._loginShown=1;setTimeout(()=>{if(root.querySelector('.bw-home'))S.login()},500)}},
    login(){if(P.login.day===RU.dayKey())return;const n=P.login.n%7,r=LOGIN[n];
      const m=modal('<h2 class="bw-mt">ログインボーナス</h2><div class="bw-days">'+LOGIN.map((x,i)=>'<div class="bw-day'+(i<n?' got':i===n?' now':'')+'"><small>'+(i+1)+'日目</small>'+I(x.box?(x.box==='big'?'bigbox':'box'):'coin')+'<b>'+(x.coins?x.coins:x.box==='big'?'大':'箱')+'</b></div>').join('')+'</div><button class="bw-btn-y bw-mok">受け取る</button>','login');
      m.querySelector('.bw-mok').onclick=()=>{P.login.day=RU.dayKey();P.login.n++;save();closeModal(m,()=>grant(Object.assign({},r),()=>S.home()))}},
    modes(){stop();const td=RU.today();
      root.innerHTML=scene(topbar('モードをえらぶ')+'<div class="bw-mlist">'+['duel','boss','team','challenge','cpu','train'].map(k=>{const m=RU.MODES[k];const sub=k==='challenge'?'今日のルール：'+td.rule.n+'（'+td.rule.d+'）':k==='boss'?'今日のボス：'+window.BRAWL_BOSS[td.boss].n+'。'+m.d:m.d;
        return '<button class="bw-mcard'+(P.mode===k?' on':'')+'" data-m="'+k+'" style="--mc:'+MODEART[k]+'"><i>'+m.icon+'</i><div><b>'+m.n+'</b><small>'+esc(sub)+'</small></div>'+(m.online?'<span class="bw-tag">オンライン</span>':'<span class="bw-tag solo">ひとりで</span>')+'</button>'}).join('')+'</div>','bw-modes-scr');
      backTo(S.home);root.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{P.mode=b.dataset.m;save();host.hap&&host.hap(6);S.home()})},
    chars(sel){stop();sel=sel||P.ch;
      root.innerHTML=scene(topbar('キャラ')+'<div class="bw-grid">'+ORDER.map(k=>{const c=CH[k],u=unlocked(k);return '<button class="bw-card'+(u?'':' lock')+(P.ch===k?' on':'')+(sel===k?' sel':'')+'" data-ch="'+k+'" style="--c:'+c.col+'"><span class="bw-cv"></span><b>'+esc(c.n)+'</b><small>'+(u?'Lv'+lv(k):I('trophy')+c.unlock)+'</small></button>'}).join('')+'</div><div class="bw-panel bw-detail"></div>','bw-chars');
      root.querySelectorAll('.bw-card').forEach(b=>{b.querySelector('.bw-cv').appendChild(ART.portrait(b.dataset.ch,3,P.skin[b.dataset.ch]));b.onclick=()=>{host.hap&&host.hap(4);S.chars(b.dataset.ch)}});
      backTo(S.home);
      const c=CH[sel],u=unlocked(sel),L=lv(sel),bar=(l,v)=>'<div class="bw-st"><span>'+l+'</span><i><b style="width:'+Math.round(Math.max(.08,Math.min(1,v))*100)+'%"></b></i></div>';
      root.querySelector('.bw-detail').innerHTML='<div class="bw-dt-top"><div class="bw-dt-pic"></div><div><div class="bw-dt-h"><b>'+esc(c.n)+'</b><small>'+esc(c.a)+' ・ '+esc(c.role)+'</small></div>'+
          (u?'<div class="bw-lvrow">Lv'+L+(L<MAXLV?' <small>あと '+(XP_LV(L)-(P.xp[sel]||0))+' XP</small>':' <small>MAX</small>')+'</div>':'<div class="bw-lvrow">'+I('trophy')+' '+c.unlock+' で解放</div>')+'</div></div>'+
        '<p>'+esc(c.d)+'</p>'+bar('体力',c.hp/5600)+bar('攻撃',(c.dm*(c.burst||1)*(c.pellets||1))/1300)+bar('射程',c.rg/470)+bar('速さ',(c.sp-100)/40)+
        '<p class="bw-su">必殺「'+esc(c.su.n)+'」：'+esc(c.su.d)+'</p>'+
        (u?'<div class="bw-skins">'+ART.skins().map(s=>{const ok=skinOwned(sel,s.k);return '<button data-skin="'+s.k+'" class="'+((P.skin[sel]||'me')===s.k?'on':'')+(ok?'':' lock')+'" '+(ok?'':'disabled')+'><span class="bw-sk" style="filter:'+ART.filter(s.k)+'"></span>'+s.n+(ok?'':'<small>'+(s.shop?'宝箱・ショップ':'Lv'+s.lv)+'</small>')+'</button>'}).join('')+'</div>':'')+
        (u?(P.ch===sel?'<button class="bw-btn-g" disabled>使用中</button>':'<button class="bw-btn-y bw-pick">このキャラにする</button>'):'<button class="bw-btn-g" disabled>トロフィー '+c.unlock+' で解放</button>');
      root.querySelector('.bw-dt-pic').appendChild(ART.portrait(sel,4,P.skin[sel]));
      root.querySelectorAll('.bw-sk').forEach(e=>e.appendChild(ART.portrait(sel,2)));
      root.querySelectorAll('[data-skin]').forEach(b=>b.onclick=()=>{P.skin[sel]=b.dataset.skin;save();S.chars(sel)});
      const pk=root.querySelector('.bw-pick');if(pk)pk.onclick=()=>{P.ch=sel;save();host.hap&&host.hap(8);S.home()}},
    road(){stop();const R=road(),t=tro();
      root.innerHTML=scene(topbar('トロフィーロード')+'<div class="bw-roadlist">'+R.map(r=>{const ok=t>=r.t,got=r.ch?ok:!!P.road[r.t];
        return '<div class="bw-rn'+(ok?' ok':'')+(got?' got':'')+'"><div class="bw-rn-t">'+I('trophy')+r.t+'</div><div class="bw-rn-r">'+rwHtml(r.ch?{char:r.ch}:r)+'</div>'+(r.ch?'<span class="bw-rn-s">'+(ok?'解放ずみ':'')+'</span>':ok&&!got?'<button class="bw-btn-y sm" data-rt="'+r.t+'">受け取る</button>':'<span class="bw-rn-s">'+(got?'受け取りずみ':'')+'</span>')+'</div>'}).join('')+'</div>','bw-road-scr');
      root.querySelectorAll('.bw-rw-pic').forEach(e=>e.appendChild(ART.portrait(e.dataset.ch,3)));
      backTo(S.home);root.querySelectorAll('[data-rt]').forEach(b=>b.onclick=()=>{const r=R.find(x=>x.t===+b.dataset.rt);P.road[r.t]=1;save();grant(Object.assign({},r),()=>S.road())});
      const firstOpen=root.querySelector('.bw-rn:not(.got)');if(firstOpen)firstOpen.scrollIntoView({block:'center'})},
    pass(){stop();chkSeason();const tier=Math.floor(P.tok/PASS_STEP);
      root.innerHTML=scene(topbar('バトルパス')+'<div class="bw-panel bw-pass-h"><b>シーズン '+P.season.replace('-','年')+'月</b><small>バトルでパスポイント'+I('token')+'をためると、ごほうびがもらえます。毎月リセット。</small><div class="bw-pbar"><i style="width:'+Math.min(100,(P.tok%PASS_STEP)/PASS_STEP*100)+'%"></i><span>'+I('token')+' '+P.tok+' ・ ランク '+tier+'/'+PASS_N+'</span></div></div>'+
        '<div class="bw-roadlist">'+Array.from({length:PASS_N},(_,i)=>{const r=passReward(i),ok=P.tok>=(i+1)*PASS_STEP,got=!!P.pass[i];return '<div class="bw-rn'+(ok?' ok':'')+(got?' got':'')+'"><div class="bw-rn-t">'+(i+1)+'</div><div class="bw-rn-r">'+(r.skin?'<div class="bw-rw rare"><span class="bw-rw-pic" data-ch="'+P.ch+'" data-skin="'+r.skin+'"></span><b>スキン</b><small>今のキャラの'+(r.skin==='mint'?'ミント':'サクラ')+'</small></div>':rwHtml(r.xp?Object.assign({ch:P.ch},r):r))+'</div>'+(ok&&!got?'<button class="bw-btn-y sm" data-pi="'+i+'">受け取る</button>':'<span class="bw-rn-s">'+(got?'受け取りずみ':(i+1)*PASS_STEP)+'</span>')+'</div>'}).join('')+'</div>','bw-road-scr');
      root.querySelectorAll('.bw-rw-pic').forEach(e=>e.appendChild(ART.portrait(e.dataset.ch,3,e.dataset.skin)));
      backTo(S.home);root.querySelectorAll('[data-pi]').forEach(b=>b.onclick=()=>{const i=+b.dataset.pi,r=Object.assign({},passReward(i));if(r.skin)r.ch=P.ch;if(r.xp)r.ch=P.ch;P.pass[i]=1;save();grant(r,()=>S.pass())})},
    shop(){stop();const day=RU.dayKey();if(P.shop.day!==day){const un=ORDER.filter(unlocked),c=un[Math.floor(Math.random()*un.length)],k=Math.random()<.5?'mint':'sakura';P.shop={day,b:{},skin:{ch:c,k}};save()}
      const sk=P.shop.skin||{ch:'piko',k:'mint'};
      root.innerHTML=scene(topbar('ショップ')+'<p class="bw-note c">品物は毎日0時に入れかわります。コインはバトル・ミッション・宝箱でもらえます。宝箱から新キャラが出ることも！</p><div class="bw-shop">'+SHOP.map(it=>{const bought=P.shop.b[it.k],skinGot=it.skin&&P.own[sk.ch+':'+sk.k];
        return '<button class="bw-item'+(bought||skinGot?' sold':'')+'" data-it="'+it.k+'"><div class="bw-it-pic">'+(it.box?'<img class="bw-pix" src="'+ART.icon(it.box==='big'?'bigbox':'box')+'">':it.xp?'<span class="bw-rw-pic" data-ch="'+P.ch+'"></span>':'<span class="bw-rw-pic" data-ch="'+sk.ch+'" data-skin="'+sk.k+'"></span>')+'</div><b>'+(it.skin?esc(CH[sk.ch].n)+'・'+(sk.k==='mint'?'ミント':'サクラ'):it.xp?esc(CH[P.ch].n)+' +'+it.xp+'XP':it.n)+'</b><span class="bw-price">'+(bought||skinGot?'売り切れ':I('coin')+it.price)+'</span></button>'}).join('')+'</div>','bw-shop-scr');
      root.querySelectorAll('.bw-rw-pic').forEach(e=>e.appendChild(ART.portrait(e.dataset.ch,4,e.dataset.skin)));
      backTo(S.home);root.querySelectorAll('[data-it]').forEach(b=>b.onclick=()=>{const it=SHOP.find(x=>x.k===b.dataset.it);if(P.shop.b[it.k]||(it.skin&&P.own[sk.ch+':'+sk.k]))return;
        if(P.coins<it.price){host.toast&&host.toast('コインが足りません');return}host.confirm?host.confirm(it.n+'を買う？','コイン '+it.price+' を使います',buy):buy();
        function buy(){P.coins-=it.price;P.shop.b[it.k]=1;save();grant(it.box?{box:it.box}:it.xp?{xp:it.xp,ch:P.ch}:{skin:sk.k,ch:sk.ch},()=>S.shop())}})},
    mis(){stop();const mis=missions();
      root.innerHTML=scene(topbar('ミッション')+'<h3 class="bw-h3">今日のミッション</h3><div class="bw-list">'+
        mis.list.map((m,i)=>{const d=MISSIONS.find(x=>x.k===m.k);const p=Math.min(1,m.v/d.goal);return '<div class="bw-row'+(m.got?' done':'')+'"><div><b>'+esc(d.n)+'</b><i class="bw-pb"><span style="width:'+Math.round(p*100)+'%"></span></i><small>'+I('coin')+d.c+' ・ '+d.xp+'XP</small></div>'+(m.done&&!m.got?'<button class="bw-btn-y sm" data-mi="'+i+'">受け取る</button>':'<em>'+(m.got?'✓':Math.min(m.v,d.goal)+'/'+d.goal)+'</em>')+'</div>'}).join('')+'</div>'+
        '<p class="bw-note">毎日0時（日本時間）に入れかわります。</p><h3 class="bw-h3">実績</h3><div class="bw-list">'+ACH.map(a=>'<div class="bw-row'+(P.ach[a.k]?' done':' lock')+'"><div><b>'+(P.ach[a.k]?'🏅 ':'🔒 ')+esc(a.n)+'</b><small>'+esc(a.d)+'</small></div></div>').join('')+'</div>','bw-list-scr');
      backTo(S.home);root.querySelectorAll('[data-mi]').forEach(b=>b.onclick=()=>{const m=mis.list[+b.dataset.mi],d=MISSIONS.find(x=>x.k===m.k);m.got=true;P.coins+=d.c;addXp(P.ch,d.xp);save();host.blip&&host.blip(880,.12,.05,'triangle');host.confetti&&host.confetti(40);S.mis()})},
    rank(tab){stop();tab=tab||'tro';
      root.innerHTML=scene(topbar('ランキング')+'<div class="bw-seg"><button data-t="tro" class="'+(tab==='tro'?'on':'')+'">トロフィー</button><button data-t="chal" class="'+(tab==='chal'?'on':'')+'">今日のチャレンジ</button></div><div class="bw-list bw-rk"><p class="bw-note c">読みこみ中…</p></div>','bw-list-scr');
      backTo(S.home);root.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>S.rank(b.dataset.t));
      if(!host.sb)return;host.sb.rpc(tab==='tro'?'brawl_top':'brawl_challenge_top').then(({data})=>{const el=root.querySelector('.bw-rk');if(!el)return;const L=Array.isArray(data)?data:[];
        el.innerHTML=L.length?L.map((r,i)=>'<div class="bw-row'+(host.me&&r.id===host.me.id?' me':'')+(i<3?' top'+(i+1):'')+'"><span class="bw-rnk">'+(i+1)+'</span><div><b>'+esc(r.name||'だれか')+'</b><small>'+(tab==='tro'?'勝ち '+r.wins+'（オンライン '+r.online_wins+'）':'ウェーブ '+r.wave+(r.ch&&CH[r.ch]?' ・ '+CH[r.ch].n:''))+'</small></div><em>'+(tab==='tro'?I('trophy')+r.tro:r.score)+'</em></div>').join(''):'<p class="bw-note c">まだだれもいません。一番乗りしよう！</p>'}).catch(()=>{})},
    party(code){stop();if(!loggedIn()){root.innerHTML=scene(topbar('フレンドとあそぶ')+'<p class="bw-note c">ログインするとフレンドとあそべます</p>');backTo(S.home);return}
      if(!code){root.innerHTML=scene(topbar('フレンドとあそぶ')+'<div class="bw-panel"><b>ルームをつくる</b><p class="bw-note">4けたのコードを友だちに教えるか、招待を送ります。</p><button class="bw-btn-y bw-mk">ルームをつくる</button></div>'+
          '<div class="bw-panel"><b>コードで参加</b><div class="bw-code"><input inputmode="numeric" maxlength="4" placeholder="1234"><button class="bw-btn-y">参加</button></div></div>','bw-list-scr');
        backTo(S.home);root.querySelector('.bw-mk').onclick=()=>S.party(String(1000+Math.floor(Math.random()*9000)));
        root.querySelector('.bw-code .bw-btn-y').onclick=()=>{const v=root.querySelector('.bw-code input').value.replace(/\D/g,'');if(v.length===4)S.party(v);else host.toast&&host.toast('4けたのコードを入れてね')};return}
      let isHost=false,members=[];
      root.innerHTML=scene(topbar('ルーム')+'<div class="bw-panel"><div class="bw-room-code">'+code+'</div><p class="bw-note c">このコードを友だちに教えてね</p><div class="bw-members"></div></div>'+
        '<div class="bw-pmodes"></div><h3 class="bw-h3">フレンドを招待</h3><div class="bw-list bw-fr"><p class="bw-note">読みこみ中…</p></div>','bw-list-scr');
      backTo(()=>S.party());
      const draw=()=>{const m=root.querySelector('.bw-members');if(!m)return;m.innerHTML=members.map((x,i)=>'<span class="bw-mem">'+(i===0?'👑 ':'')+esc(x.name)+'<small>'+esc(CH[x.ch]?CH[x.ch].n:'')+'</small></span>').join('');
        const pm=root.querySelector('.bw-pmodes');pm.innerHTML=isHost?['duel','boss','team'].map(k=>'<button class="bw-mcard" data-pm="'+k+'" style="--mc:'+MODEART[k]+'"><i>'+RU.MODES[k].icon+'</i><div><b>'+RU.MODES[k].n+'</b><small>'+(k==='duel'?'2人で対決':k==='boss'?'2人で協力（1人ならCPUの仲間）':'みんな同じチーム＋CPU')+'</small></div></button>').join(''):'<p class="bw-note c">ホスト（👑）がモードを選ぶのを待っています…</p>';
        pm.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{if(b.dataset.pm==='duel'&&members.length<2){host.toast&&host.toast('ライバルバトルは2人そろってから');return}pt&&pt.start(b.dataset.pm)})};
      pt=ON.party({sb:host.sb,code,me:myPlayer(),onList:(l,h)=>{members=l;isHost=h;draw()},onMatch:m=>{pt=null;S.fight(m.cfg.mode,m)},onFail:msg=>{host.toast&&host.toast(msg);S.party(code)}});
      host.sb.rpc('my_friends').then(({data})=>{const el=root.querySelector('.bw-fr');if(!el)return;const fr=(data||[]).filter(f=>f.status==='accepted'||!f.status).sort((a,b)=>(b.last_seen?Date.parse(b.last_seen):0)-(a.last_seen?Date.parse(a.last_seen):0));
        el.innerHTML=fr.length?fr.map(f=>'<div class="bw-row"><div><b>'+esc(f.name||'')+'</b></div><button class="bw-btn-y sm" data-u="'+esc(f.id||f.uid)+'">招待</button></div>').join(''):'<p class="bw-note">フレンドがいません</p>';
        el.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{host.sb.rpc('notify',{target:b.dataset.u,k:'brawl_invite',p:{code}}).then(()=>{b.textContent='送った';b.disabled=true},()=>{host.toast&&host.toast('送れませんでした')})})}).catch(()=>{})},
    vsDuel(d){stop();const me=myPlayer(),isHost=d.host===me.id;
      root.innerHTML=scene(topbar('タイマン')+'<div class="bw-mm"><div class="bw-radar"><i></i><i></i><i></i></div><b class="bw-mm-t">相手を待っています</b><p class="bw-mm-n">ビジネスの星のタイマン（3本勝負）</p></div>','bw-match');
      backTo(()=>{host.vsReport&&host.vsReport(d.ids.find(x=>x!==me.id));S.home()});
      ON.room(host.sb,'bwvs-'+d.room,me,isHost,d.ids,hs=>{const c=ON.makeCfg('duel',hs,d.host);c.players=c.players.filter(p=>!p.cpu);return c},
        m=>{m.vs=d;S.fight('duel',m)},msg=>{host.toast&&host.toast(msg);S.home()})},
    cpuPick(){stop();const pers=CPU.PERS_KEYS;
      root.innerHTML=scene(topbar('CPU対戦')+'<div class="bw-panel"><b>CPUの強さ</b><div class="bw-seg">'+Object.entries(CPU.DIFF).map(([k,d])=>'<button data-diff="'+k+'" class="'+(P.diff===k?'on':'')+'">'+d.n+'</button>').join('')+'</div>'+
        '<b class="mt">CPUの性格</b><div class="bw-seg"><button data-p="rand" class="on">おまかせ</button>'+pers.map(k=>'<button data-p="'+k+'">'+CPU.PERS[k].n+'</button>').join('')+'</div>'+
        '<b class="mt">相手のキャラ</b><div class="bw-foes"><button data-f="rand" class="on">？<small>おまかせ</small></button>'+ORDER.map(k=>'<button data-f="'+k+'"><span class="bw-cv" data-ch="'+k+'"></span><small>'+CH[k].n+'</small></button>').join('')+'</div></div>'+
        '<div class="bw-bottom"><button class="bw-play wide">たたかう</button></div>','bw-list-scr');
      root.querySelectorAll('.bw-foes .bw-cv').forEach(e=>e.appendChild(ART.portrait(e.dataset.ch,2)));
      backTo(S.home);let pp='rand',ff='rand';const pick=(sel,fn)=>root.querySelectorAll(sel).forEach(b=>b.onclick=()=>{fn(b);root.querySelectorAll(sel).forEach(x=>x.classList.toggle('on',x===b))});
      pick('[data-diff]',b=>{P.diff=b.dataset.diff;save()});pick('[data-p]',b=>pp=b.dataset.p);pick('[data-f]',b=>ff=b.dataset.f);
      root.querySelector('.bw-play').onclick=()=>{const p=pp==='rand'?pers[Math.floor(Math.random()*pers.length)]:pp,f=ff==='rand'?ORDER[Math.floor(Math.random()*ORDER.length)]:ff;
        const td=RU.today(),me=Object.assign(myPlayer(),{team:0,self:true});
        S.fight('cpu',null,{players:[me,{id:'cpu',name:'CPU・'+CH[f].n+'（'+CPU.PERS[p].n+'）',ch:f,team:1,cpu:true,pers:p,diff:P.diff}],map:td.map})}},
    train(){const td=RU.today(),me=Object.assign(myPlayer(),{team:0,self:true}),pool=ORDER.filter(k=>k!==P.ch);
      const cpus=['dummy','dummy','walker'].map((p,i)=>{const ch=pool[(i*3+Math.floor(Math.random()*pool.length))%pool.length];return{id:'d'+i,name:(p==='dummy'?'的・':'歩く的・')+CH[ch].n,ch,team:1,cpu:true,pers:p,diff:'easy'}});
      S.fight('train',null,{players:[me].concat(cpus),map:td.map})},
    settings(){const st=P.set;const row=(k,t,d)=>'<button class="bw-row bw-set'+(st[k]?' on':'')+'" data-k="'+k+'"><div><b>'+t+'</b><small>'+d+'</small></div><i>'+(st[k]?'ON':'OFF')+'</i></button>';
      const m=modal('<h2 class="bw-mt">設定</h2>'+row('left','左ききモード','攻撃・必殺ボタンを左、スティックを右にする')+row('nohap','振動をオフ','当たったときのブルッをなくす')+row('nomini','ミニマップをかくす','右上の小さい地図を出さない')+'<button class="bw-btn-y bw-mok">とじる</button>','set');
      m.querySelectorAll('.bw-set').forEach(b=>b.onclick=()=>{const k=b.dataset.k;st[k]=!st[k];save();b.classList.toggle('on',st[k]);b.querySelector('i').textContent=st[k]?'ON':'OFF';host.hap&&!st.nohap&&host.hap(5)});
      m.querySelector('.bw-mok').onclick=()=>closeModal(m)},
    challenge(){stop();const td=RU.today();
      root.innerHTML=scene(topbar('チャレンジ')+'<div class="bw-panel bw-chal"><i>🔥</i><b>今日のルール</b><h2>'+esc(td.rule.n)+'</h2><p>'+esc(td.rule.d)+'</p></div>'+
        '<div class="bw-panel"><p class="bw-note">CPUが波のように出てきます。たおすほどスコアが増え、ウェーブを越えると体力が少し回復。やられたら終わり。全国のみんなと今日のスコアを競います。</p></div>'+
        '<div class="bw-bottom"><button class="bw-btn-g bw-rk2">ランキング</button><button class="bw-play">挑戦</button></div>','bw-list-scr');
      backTo(S.home);root.querySelector('.bw-rk2').onclick=()=>S.rank('chal');
      root.querySelector('.bw-play').onclick=()=>S.fight('challenge',null,{players:[Object.assign(myPlayer(),{team:0,self:true})],map:td.map,rule:td.rule})},
    match(mode){stop();const M=RU.MODES[mode],q=ON.Q[mode];let t0=Date.now(),n=0;
      root.innerHTML=scene(topbar(M.n)+
        '<div class="bw-mm"><div class="bw-mm-hero"></div><div class="bw-radar"><i></i><i></i><i></i></div><b class="bw-mm-t">'+(mode==='duel'?'対戦相手をさがしています':'仲間をさがしています')+'</b><p class="bw-mm-n">つないでいます…</p><p class="bw-mm-s">0秒</p></div>'+
        '<div class="bw-bottom col"><button class="bw-btn-y bw-cpu">'+(mode==='duel'?'待たずにCPUとたたかう':'いますぐCPUと始める')+'</button><p class="bw-note c">'+(mode==='duel'?'相手が見つかったら自動で始まります':'足りない人数はCPUが入ります'+(q.auto?'（'+q.auto+'秒で2人以上なら自動スタート）':''))+'</p></div>','bw-match');
      root.querySelector('.bw-mm-hero').appendChild(ART.portrait(P.ch,6,P.skin[P.ch]));
      backTo(S.home);
      const solo=()=>{stop();const me=Object.assign(myPlayer(),{self:true});const cfg=ON.makeCfg(mode,[me],me.id);cfg.players.forEach(p=>{if(p.id===me.id)p.self=true;if(p.cpu&&mode==='duel')p.diff=P.diff});S.fight(mode,null,cfg)};
      root.querySelector('.bw-cpu').onclick=solo;
      ticker=setInterval(()=>{const e=root.querySelector('.bw-mm-s');if(!e){clearInterval(ticker);return}const sec=Math.floor((Date.now()-t0)/1000);e.textContent=sec+'秒'+(sec>=20&&n<2?' ・ いまは人が少ないみたい':'')},1000);
      if(!loggedIn()){root.querySelector('.bw-mm-n').textContent='ログインするとオンラインで遊べます';return}
      mt=ON.find({sb:host.sb,queue:mode,me:myPlayer(),
        onWait:l=>{n=l.length;const e=root.querySelector('.bw-mm-n');if(e)e.textContent='いま さがしている人：'+l.length+'人（あなたをふくむ）'},
        onMatch:m=>{mt=null;clearInterval(ticker);host.hap&&host.hap([20,40,20]);const e=root.querySelector('.bw-mm-t');if(e)e.textContent='見つかった！';setTimeout(()=>S.fight(mode,m),600)},
        onFail:msg=>{const e=root.querySelector('.bw-mm-n');if(e)e.textContent=msg+'。もう一度さがします…';setTimeout(()=>{if(root.querySelector('.bw-mm'))S.match(mode)},1500)}})},
    fight(mode,m,cfg){stop();host.started&&host.started();cfg=m?m.cfg:cfg;const myId=host.me&&host.me.id||'me';
      const players=cfg.players.map(p=>Object.assign({},p,{self:p.id===myId||!!p.self}));if(!players.some(p=>p.self)&&players[0])players[0].self=true;
      S.loading(()=>window.BRAWL_LOAD_PHASER()).then(()=>{
        battle=window.BRAWL_BATTLE.start({root,host,mode,set:P.set,map:cfg.map,rule:cfg.rule,boss:cfg.boss,players,diff:P.diff,net:m?m.net:null,
          onEnd:r=>{battle=null;if(m&&m.leave)m.leave();if(mode==='train'){S.home();return}const meP=players.find(x=>x.self),opp=m?players.find(p=>!p.self&&!p.cpu&&p.team!==meP.team):null;S.result(r,m,opp)}})}).catch(()=>{root.innerHTML='<div class="bw-load"><b>読みこみに失敗しました</b><button class="bw-btn-y">もどる</button></div>';root.querySelector('.bw-btn-y').onclick=()=>S.home()})},
    // バトル前のロード画面（マップ名・ルール・ヒント）
    loading(job){const td=RU.today(),tips=['草むらに入ると、相手から見えなくなる','攻撃しないでいると体力が回復する','必殺ボタンが光ったら必殺技が使える','攻撃ボタンを引っぱると、自分で狙える','投げるキャラは壁をこえて当てられる','今日の初勝利はコイン2倍'];
      root.innerHTML='<div class="bw-loadscr"><img class="bw-pix bw-ll" src="brawl/assets/logo.png?v=1" alt="">'+window.BRAWL_CHASE()+'<div class="bw-lbar"><i></i></div><p class="bw-tip">💡 '+tips[Math.floor(Math.random()*tips.length)]+'</p></div>';
      const bar=root.querySelector('.bw-lbar i');let p=0;const iv=setInterval(()=>{p=Math.min(90,p+8);bar.style.width=p+'%'},90);const t0=Date.now();
      return Promise.resolve(job()).then(r=>new Promise(ok=>{clearInterval(iv);bar.style.width='100%';setTimeout(()=>ok(r),Math.max(250,900-(Date.now()-t0)))}))},
    result(r,m,opp){const M=RU.MODES[r.mode],ch=P.ch,day=RU.dayKey();chkSeason();
      // ごほうびの計算
      let gain=r.quit?0:(r.win?40:15)+Math.min(30,r.kills*5);if(r.mode==='challenge')gain=Math.min(120,10+r.wave*12);if(r.mode==='boss'&&r.win)gain+=30;
      let coins=r.quit?0:(r.win?(r.online?30:20):8)+Math.min(15,r.kills*3);if(r.mode==='challenge')coins=r.quit?0:Math.min(60,5+r.wave*6);
      let tok=r.quit?0:(r.win?20:10)+(r.online?5:0);if(r.mode==='challenge')tok=r.quit?0:Math.min(30,5+r.wave*3);
      const first=r.win&&P.first!==day&&!r.quit;if(first){coins*=2;tok*=2;P.first=day}
      if(r.mode!=='challenge'&&!r.quit){if(r.win){P.streak++;P.st.best=Math.max(P.st.best,P.streak)}else P.streak=0}const sb=r.win&&P.streak>=2?Math.min(5,P.streak)*4:0;coins+=sb;
      P.coins+=coins;const tok0=P.tok;P.tok+=tok;const tierUp=Math.floor(P.tok/PASS_STEP)>Math.floor(tok0/PASS_STEP);
      const L0=lv(ch),xp0=P.xp[ch]||0,up=addXp(ch,gain),L=lv(ch);
      if(r.win){P.st.win++;if(r.online&&r.mode==='duel')P.st.onwin++;if(r.mode==='boss'){P.st.boss++;P.st[r.bossKind]=(P.st[r.bossKind]||0)+1}}if(r.mode==='challenge')P.st.wave=Math.max(P.st.wave,r.wave);
      const mis=missions();const add=(k,v)=>mis.list.forEach(x=>{if(x.k===k&&!x.done){x.v+=v;if(x.v>=MISSIONS.find(y=>y.k===k).goal)x.done=true}});
      if(!r.quit){add('play',1);if(r.win)add('win',1);add('dmg',r.dmg||0);add('kill',r.kills||0);if(r.mode==='boss')add('boss',1);if(r.mode==='team')add('team',1);if(r.mode==='challenge'&&r.wave>=3)add('chal',3);if(r.online)add('online',1)}
      const newAch=ACH.filter(a=>!P.ach[a.k]&&a.t(P,tro()));newAch.forEach(a=>P.ach[a.k]=1);save();
      if(r.win)host.win&&host.win();if(r.kills)host.kill&&host.kill(r.kills);
      const win=r.win||r.mode==='challenge',big=r.mode==='challenge'?'ウェーブ '+r.wave:r.draw?'引き分け':r.win?'勝利！':'敗北';
      const line=r.mode==='challenge'?'スコア '+r.chScore:r.mode==='boss'?(r.win?'ボスをたおした！':'ボスの体力 のこり'+Math.round((r.bossHp||0)*100)+'%'):r.mode==='team'?'たおした数 '+r.score[0]+' - '+r.score[1]:r.score[0]+' - '+r.score[1];
      root.innerHTML='<div class="bw-scr bw-res '+(win?'win':'lose')+'"><div class="bw-rays"></div><div class="bw-res-top"><small>'+esc(M.n+(r.online?' ・ オンライン':'')+(r.why==='left'?' ・ 相手がいなくなりました':'')+(r.quit?' ・ とちゅうでやめました':''))+'</small><h1>'+big+'</h1><div class="bw-res-s">'+line+'</div></div>'+
        '<div class="bw-res-hero"></div>'+
        '<div class="bw-res-card">'+
          '<div class="bw-rr">'+I('trophy')+'<span>トロフィー</span><b class="bw-tro-d">…</b></div>'+
          '<div class="bw-rr">'+I('coin')+'<span>コイン'+(first?' <em>初勝利×2</em>':'')+(sb?' <em>連勝+'+sb+'</em>':'')+'</span><b data-cu="'+coins+'">+'+coins+'</b></div>'+
          '<div class="bw-rr">'+I('token')+'<span>パスポイント'+(tierUp?' <em>ランクUP！</em>':'')+'</span><b data-cu="'+tok+'">+'+tok+'</b></div>'+
          '<div class="bw-rr xp">'+I('xp')+'<span>'+esc(CH[ch].n)+' Lv'+L+(up?' <em>レベルアップ！</em>':'')+'</span><b data-cu="'+gain+'">+'+gain+'</b><i><s style="width:'+(up?0:Math.round(xp0/XP_LV(L0)*100))+'%" data-to="'+(L>=MAXLV?100:Math.round((P.xp[ch]||0)/XP_LV(L)*100))+'"></s></i></div>'+
          (newAch.length?'<div class="bw-rr">🏅<span>実績：'+newAch.map(a=>esc(a.n)).join('、')+'</span></div>':'')+
          (r.mode!=='challenge'?'<div class="bw-rr stat"><span>たおした数 <b>'+r.kills+'</b></span><span>ダメージ <b>'+r.dmg+'</b></span></div>':'')+
        '</div>'+
        '<div class="bw-bottom"><button class="bw-btn-g bw-home2">ホーム</button><button class="bw-play">'+(m?'もう一度':'もう一度')+'</button></div></div>';
      root.querySelector('.bw-res-hero').appendChild(ART.portrait(ch,6,P.skin[ch]));
      setTimeout(()=>{const s=root.querySelector('.bw-rr.xp s');if(s)s.style.width=s.dataset.to+'%'},(BW_STILL()?0:900));
      /* v259：ごほうびの行が順に出てきて、数字が0から数え上がる（動きをへらす設定では止める） */
      root.querySelectorAll('.bw-rr').forEach((e,i)=>e.style.setProperty('--d',(.32+i*.09).toFixed(2)+'s'));
      root.querySelectorAll('[data-cu]').forEach(e=>{const row=e.closest('.bw-rr'),i=[...root.querySelectorAll('.bw-rr')].indexOf(row);BW_COUNT(e,+e.dataset.cu,'+',(.32+i*.09+.18)*1000)});
      if(up){const em=root.querySelector('.bw-rr.xp em');if(em)em.classList.add('bw-lvup')}
      if(win||up){host.confetti&&host.confetti(120);host.blip&&host.blip(880,.3,.06,'triangle')}
      root.querySelector('.bw-play').onclick=()=>{if(r.mode==='cpu')S.cpuPick();else if(r.mode==='challenge')S.challenge();else S.match(r.mode)};root.querySelector('.bw-home2').onclick=()=>S.home();
      const out=root.querySelector('.bw-tro-d'),show=(dt,t)=>{if(!out)return;out.innerHTML=(dt==null?'':'<span class="bw-td">'+(dt>=0?'+':'')+dt+'</span>')+' <small>（'+t+'）</small>';out.classList.remove('up','down');void out.offsetWidth;out.classList.add('in',dt>0?'up':dt<0?'down':'z');const td=out.querySelector('.bw-td');if(td&&dt)BW_COUNT(td,Math.abs(dt),dt>0?'+':'-',0)};
      if(!loggedIn()){out.textContent='ログインで記録';return}
      if(r.mode==='challenge'){host.sb.rpc('brawl_challenge_submit',{p_score:r.chScore,p_wave:r.wave,p_ch:ch}).then(({data})=>{if(out&&data&&data.ok)out.innerHTML='全国 '+data.rank+'位 <small>（ベスト '+data.best+'）</small>'}).catch(()=>{});return}
      if(m&&m.vs){const w=r.why==='left'||r.win?host.me.id:(opp?opp.id:null);host.vsReport&&host.vsReport(w);out.textContent='タイマン精算';return}
      if(m&&r.mode==='duel'&&opp){const winner=r.win?host.me.id:opp.id;host.sb.rpc('brawl_report',{p_match:m.room,p_opp:opp.id,p_winner:winner}).then(({data})=>{SV=null;
          if(data&&data.state==='applied')show(data.d,data.tro);else if(data&&data.state==='conflict')out.textContent='結果が食いちがい';else{out.textContent='相手を待っています…';setTimeout(()=>load(true).then(v=>{if(v)show(null,v.tro)}),3500)}}).catch(()=>{out.textContent='記録できませんでした'});return}
      if(r.quit){out.textContent='記録なし';return}
      host.sb.rpc('brawl_cpu_result',{p_won:!!r.win,p_diff:r.mode==='cpu'||r.mode==='duel'?P.diff:'normal'}).then(({data})=>{SV=null;if(data&&data.ok)show(data.d,data.tro);else if(data&&data.tro!=null)show(0,data.tro);else out.textContent='記録できませんでした'}).catch(()=>{out.textContent='記録できませんでした'})},
    destroy(){stop();if(battle){battle.destroy();battle=null}root.innerHTML=''}};
  load();
  return S}
window.BRAWL_SCREENS=Screens;
})();
