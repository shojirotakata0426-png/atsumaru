/* BRAWL: SMALL WORLD — バトル本体（Phaser 3）
   start({root, host, mode, map, rule, boss, players:[{id,name,ch,team,cpu,pers,diff,self,skin,lv}], diff, net, onEnd}) → {destroy}
   mode：duel（ライバル）/ cpu（CPU対戦）/ team（3対3）/ boss（ボス）/ challenge（チャレンジ）
   net（オンライン）：{role:'host'|'guest', send(obj), onmsg}
     ・それぞれの端末は自分のキャラの位置を送る（'s'）
     ・ホストは CPU・ボス・ザコの位置、全員の体力、当たり判定、たおれた・復活、モードの進行を決めて送る
     ・攻撃（'f'）は撃った本人（CPU はホスト）が送り、全員が同じように弾を出す */
(function(){
const T=32,SHOT_H=14;
const SOLID={'#':1,'o':1,'m':1},WALK={'#':1,'o':1,'m':1,'w':1};

function start(opt){
  const CH=window.BRAWL_CHARS,BOSS=window.BRAWL_BOSS,MIN=window.BRAWL_MINION,ART=window.BRAWL_ART,CPU=window.BRAWL_CPU,RU=window.BRAWL_RULES;
  const MK=opt.mode||'cpu',MODE=RU.MODES[MK]||RU.MODES.cpu,MAP=window.BRAWL_MAPS[opt.map]||window.BRAWL_MAPS.garden,RULE=opt.rule||null;
  // 横画面専用：マップを90度回して横長に（下側スタートAが左、上側Bが右）
  const rows=(R=>{const H=R.length,W=R[0].length,o=[];for(let y=0;y<W;y++){let l='';for(let x=0;x<H;x++)l+=R[H-1-x][y];o.push(l)}return o})(MAP.rows),COLS=rows[0].length,ROWS=rows.length,WW=COLS*T,WH=ROWS*T;
  const NET=opt.net||null,HOST=!NET||NET.role==='host',H=opt.host||{};
  const root=opt.root;root.innerHTML='';
  const wrap=document.createElement('div');wrap.className='bw-battle';root.appendChild(wrap);
  const hud=document.createElement('div');hud.className='bw-hud';
  hud.innerHTML='<div class="bw-top"><button class="bw-quit" aria-label="やめる">✕</button><div class="bw-side me"></div><div class="bw-timer"></div><div class="bw-side foe"></div></div><div class="bw-bossbar"><b></b><i><span></span></i></div><div class="bw-msg"></div><div class="bw-feed"></div><canvas class="bw-mini" width="125" height="75"></canvas><div class="bw-vig"></div><div class="bw-supok">必殺OK!</div><div class="bw-call"></div><div class="bw-rsp"></div><button class="bw-emo-btn" aria-label="スタンプ">💬</button><div class="bw-emos"></div>';
  wrap.appendChild(hud);
  const $=s=>hud.querySelector(s),msgEl=$('.bw-msg'),timerEl=$('.bw-timer'),sideL=$('.bw-side.me'),sideR=$('.bw-side.foe'),bossBar=$('.bw-bossbar');
  const SET=opt.set||{};if(SET.left)wrap.classList.add('bw-left');if(SET.nomini)wrap.classList.add('bw-nomini');
  const HAP=(x)=>{if(!SET.nohap&&H.hap)H.hap(x)};
  // ミニマップ
  const mini=$('.bw-mini'),mctx=mini.getContext('2d');let miniT=0;
  let miniBg=null;function drawMini(){if(SET.nomini)return;const W=mini.width,Hh=mini.height,sx=W/WW,sy=Hh/WH;
    if(!miniBg){miniBg=document.createElement('canvas');miniBg.width=W;miniBg.height=Hh;const g=miniBg.getContext('2d');g.fillStyle='rgba(20,50,30,.78)';g.fillRect(0,0,W,Hh);
      for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const c=rows[y][x];if(c==='.'||c==='A'||c==='B')continue;g.fillStyle=c==='b'?'#3f8a3a':c==='w'?'#4a9ad8':'#c9c2b0';g.fillRect(x*T*sx,y*T*sy,Math.ceil(T*sx),Math.ceil(T*sy))}}
    mctx.clearRect(0,0,W,Hh);mctx.drawImage(miniBg,0,0);
    const v=scene&&scene.cameras.main.worldView;if(v){mctx.strokeStyle='rgba(255,255,255,.6)';mctx.lineWidth=1;mctx.strokeRect(v.x*sx,v.y*sy,v.width*sx,v.height*sy)}
    for(const f of F){if(f.dead||f.gone||f.kind==='turret')continue;if(f!==self&&f.team!==self.team&&!B.sees(self,f))continue;
      mctx.fillStyle=f===self?'#7cff6a':f.team===self.team?'#4aa8ff':f.kind==='boss'?'#c04aff':'#ff4a4a';const r=f===self?3.2:f.kind==='boss'?4.5:f.kind==='minion'?1.6:2.6;
      mctx.beginPath();mctx.arc(f.x*sx,f.y*sy,r,0,7);mctx.fill();if(f===self){mctx.strokeStyle='#fff';mctx.stroke()}}}
  // キルログ
  const feedEl=$('.bw-feed');function feed(t,by){if(!t||(t.kind!=='hero'&&t.kind!=='boss'))return;const col=o=>o?(o.team===self.team?'me':'foe'):'';
    const d=document.createElement('div');d.className='bw-fr';d.innerHTML=(by?'<b class="'+col(by)+'">'+esc(by.name)+'</b><i>➜</i>':'')+'<b class="'+col(t)+'">'+esc(t.name)+'</b>';feedEl.prepend(d);while(feedEl.children.length>4)feedEl.lastChild.remove();setTimeout(()=>d.classList.add('out'),3200);setTimeout(()=>d.remove(),3600)}
  // れんぞくでたおした
  let myKos=[],firstKo=true;const callEl=$('.bw-call');function callout(t){callEl.textContent=t;callEl.classList.remove('on');void callEl.offsetWidth;callEl.classList.add('on')}
  function onMyKo(t){if(t.kind!=='hero')return;const now=B.time;myKos=myKos.filter(x=>now-x<5);myKos.push(now);HAP([20,30,20]);
    if(myKos.length>=3)callout('トリプルたおし!!');else if(myKos.length===2)callout('ダブルたおし!');else if(firstKo&&MK!=='duel'&&MK!=='cpu')callout('ファーストたおし!');firstKo=false}
  // スタンプ
  const EMO=['👍 ナイス','🙏 ごめん','👉 こっち','😆 わはは','🔥 いくぞ'],emoBtn=$('.bw-emo-btn'),emoBox=$('.bw-emos');let emoCd=0;
  emoBox.innerHTML=EMO.map((e,i)=>'<button data-e="'+i+'">'+e+'</button>').join('');
  emoBtn.onclick=e=>{e.stopPropagation();emoBox.classList.toggle('on')};
  emoBox.querySelectorAll('button').forEach(b=>b.onclick=e=>{e.stopPropagation();emoBox.classList.remove('on');if(B.time<emoCd||!scene)return;emoCd=B.time+3;const i=+b.dataset.e;scene.emote(self,i);if(NET)NET.send({t:'em',id:self.id,e:i})});
  emoBtn.addEventListener('pointerdown',e=>e.stopPropagation());emoBox.addEventListener('pointerdown',e=>e.stopPropagation());
  // 復活カウント・ピンチ・必殺OK
  const rspEl=$('.bw-rsp'),vigEl=$('.bw-vig'),supEl=$('.bw-supok');let rspAt=0,supWas=false;
  const sfx=(f,d,v,t)=>{try{H.blip&&H.blip(f,d,v,t)}catch(e){}};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  // ---- 盤面 ----
  const tile=(tx,ty)=>(tx<0||ty<0||tx>=COLS||ty>=ROWS)?'#':rows[ty][tx];
  const F=[],FI={};let self=null,scene=null,state='intro',ended=false,timeLeft=MODE.time||0,round=0,aimPreview=null;
  const score=[0,0];let wave=0,chScore=0,lastMsgFrom={},sendT=0,zones=[];
  const B={cols:COLS,rows:ROWS,diff:opt.diff||'normal',time:0,
    block:(tx,ty)=>!!WALK[tile(tx,ty)],
    solidAt:(x,y)=>!!SOLID[tile(Math.floor(x/T),Math.floor(y/T))],
    walkAt:(x,y)=>!WALK[tile(Math.floor(x/T),Math.floor(y/T))],
    bushAt:(x,y)=>tile(Math.floor(x/T),Math.floor(y/T))==='b',
    los(x0,y0,x1,y1,walk){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/8);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(walk?!B.walkAt(x,y):B.solidAt(x,y))return false}return true},
    sees(v,t){if(t.dead||t.gone)return false;if(t.team===v.team)return true;const d=Math.hypot(t.x-v.x,t.y-v.y);if(t.stealthT>0)return d<50;if(t.kind!=='hero')return true;if(!B.bushAt(t.x,t.y)||t.reveal>0)return true;return d<72},
    onScreen(f,t){if(!t||t.cpu||t.kind!=='hero')return true;if(t===self&&scene&&scene.cameras){const v=scene.cameras.main.worldView;if(v.width>0)return f.x>v.x+10&&f.x<v.right-10&&f.y>v.y+10&&f.y<v.bottom-10}return Math.abs(f.x-t.x)<300&&Math.abs(f.y-t.y)<140},
    target(f){let best=null,bd=1e9;for(const o of F){if(o.team===f.team||o.dead||o.gone||!B.sees(f,o))continue;const d=Math.hypot(o.x-f.x,o.y-f.y)+(o.kind==='turret'?60:0);if(d<bd){bd=d;best=o}}return best},
    leader(f){return F.find(o=>o.team===f.team&&o!==f&&!o.cpu&&o.kind==='hero'&&!o.dead)||null},
    nearestBush(f,away){let best=null,bd=1e9;for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(rows[y][x]==='b'){const cx=x*T+16,cy=y*T+16,d=Math.hypot(cx-f.x,cy-f.y)-Math.hypot(cx-away.x,cy-away.y)*.6;if(d<bd){bd=d;best={x:cx,y:cy}}}return best},
    randomOpen(){for(let k=0;k<50;k++){const x=3+Math.floor(Math.random()*(COLS-6)),y=Math.floor(Math.random()*ROWS);if(!WALK[rows[y][x]])return{x:x*T+16,y:y*T+16}}return{x:WW/2,y:WH/2}},
    fire:(f,k,a,d)=>doFire(f,k,a,d)};
  function spawnPos(team,idx){const c=team===0?'A':'B';let bx=team===0?48:WW-48,by=WH/2;for(let y=0;y<ROWS;y++){const x=rows[y].indexOf(c);if(x>=0){bx=x*T+16;by=y*T+16}}
    const dx=team===0?64:-64,offs=[[0,0],[0,-64],[0,64],[0,-128],[0,128],[dx,0],[dx,-64],[dx,64]];
    for(let i=idx;i<offs.length+idx;i++){const o=offs[i%offs.length],x=bx+o[0],y=by+o[1];if(B.walkAt(x,y)&&x>16&&x<WW-16)return{x,y}}return{x:bx,y:by}}
  function clampWalk(x,y,fx,fy){x=Math.max(20,Math.min(WW-20,x));y=Math.max(20,Math.min(WH-20,y));for(let k=0;k<12;k++){if(B.walkAt(x,y))return{x,y};x+=(fx-x)*.2;y+=(fy-y)*.2}return{x:fx,y:fy}}

  // ---- キャラ ----
  function base(o){return Object.assign({x:0,y:0,vx:0,vy:0,face:1,aimT:0,aimAng:0,lastHurt:-9,lastAtk:-9,reveal:0,dead:false,gone:false,burst:null,flash:0,anim:0,kills:0,dmg:0,sc:0,slowT:0,stealthT:0,dashT:0,jumpT:0,happyT:0,blink:2,net:null,rad:16,z:0},o)}
  function mkHero(p,idx){let st=RU.apply(CH[p.ch]||CH.piko,RULE,p.cpu);const lv=Math.max(1,Math.min(10,p.lv||1));st=Object.assign({},st,{hp:Math.round(st.hp*(1+.02*(lv-1)))});
    return base({id:p.id,name:p.name,ch:CH[p.ch]?p.ch:'piko',team:p.team||0,kind:'hero',cpu:!!p.cpu,pers:p.pers,diff:p.diff,self:!!p.self,skin:p.skin||'me',st,hp:st.hp,max:st.hp,ammo:st.am,idx})}
  function addF(f){F.push(f);FI[f.id]=f;if(scene)f.view=scene.mkView(f);return f}
  (opt.players||[]).forEach(p=>{const f=addF(mkHero(p,F.filter(o=>o.team===(p.team||0)).length));if(f.self)self=f});
  if(!self)self=F[0];
  if(MODE.boss){const bk=opt.boss||'ant',bd=BOSS[bk],heroes=F.filter(f=>f.team===0).length;const hp=Math.round(bd.hp*(heroes>=2?1:.75)*(RULE&&RULE.k==='hp2'?2:1));
    addF(base({id:'boss',name:bd.n,kind:'boss',bk,team:1,cpu:true,st:{hp,sp:bd.sp,am:0,rl:1,superNeed:1e9,su:{}},hp,max:hp,rad:bd.rad,fly:!!bd.fly,bt:{bite:0,charge:5,summon:8,feather:2,dive:7,ring:12}}))}
  const isSim=f=>f===self||(HOST&&(f.cpu||f.kind!=='hero'));
  // 自動狙い：いちばん近い見えている相手を、動きを先読みして狙う。いなければ進んでいる向き
  let lastAng=0;
  function autoAim(k){const s=self.st,su=k==='super',rg=su?(s.su.rg||s.rg):s.rg,lob=s.lob&&!su||su&&/bigLob|blizzard|leap|jump/.test(s.su.kind||'');
    const v=scene&&scene.cameras?scene.cameras.main.worldView:null;let best=null,bs=1e9;
    for(const o of F){if(o.team===self.team||o.dead||o.gone||!B.sees(self,o))continue;
      if(v&&v.width>0&&(o.x<v.x||o.x>v.right||o.y<v.y||o.y>v.bottom))continue;
      const d=Math.hypot(o.x-self.x,o.y-self.y);let sc=d;if(d>rg*1.1)sc+=400;if(!lob&&!B.los(self.x,self.y,o.x,o.y))sc+=260;if(o.kind==='turret')sc+=80;if(o.kind==='minion')sc+=40;if(o.hp<o.max*.35)sc-=40;
      if(sc<bs){bs=sc;best=o}}
    if(best){const t=best,dist=Math.hypot(t.x-self.x,t.y-self.y);let lx=0,ly=0;const sp=Math.hypot(t.vx||0,t.vy||0);
      if(sp>20&&dist>70){const tt=lob?.45:dist/(s.bs||560);lx=(t.vx||0)*tt*.6;ly=(t.vy||0)*tt*.6;const ll=Math.hypot(lx,ly);if(ll>40){lx*=40/ll;ly*=40/ll}}
      const ax=t.x+lx,ay=t.y+ly;return{a:Math.atan2(ay-self.y,ax-self.x),d:Math.min(rg,Math.hypot(ax-self.x,ay-self.y)),t}}
    return{a:lastAng,d:null,t:null}}

  // ---- 操作 ----
  const ctl=window.BRAWL_CONTROLS(wrap,{
    aim:(k,a,fr)=>{aimPreview=k?{k,a,fr:fr||1}:null},
    fire:(k,a,fr)=>{if(state!=='fight'||self.dead)return;let d=null;
      if(a==null){const au=autoAim(k);a=au.a;d=au.d}
      else if(fr!=null){const s=self.st,rg=k==='super'?(s.su.rg||s.rg):s.rg;d=rg*fr}
      doFire(self,k,a,d)},
    fireAt:(k,cx,cy)=>{if(state!=='fight'||self.dead||!scene)return;const cam=scene.cameras.main,r=scene.game.canvas.getBoundingClientRect();const wp=cam.getWorldPoint(cx-r.left,cy-r.top);doFire(self,k,Math.atan2(wp.y-self.y,wp.x-self.x),Math.hypot(wp.x-self.x,wp.y-self.y))}});
  const quitNow=()=>{if(NET)NET.send({t:'quit',id:self.id});finish(null,true)};
  $('.bw-quit').onclick=()=>{if(ended)return;H.confirm?H.confirm('バトルをやめる？',NET?'とちゅうでやめると負けになります':'ここまでの結果は残りません',quitNow):(confirm('バトルをやめる？')&&quitNow())};
  let msgT=null;function msg(t,cls,ms){msgEl.className='bw-msg on '+(cls||'');msgEl.innerHTML=t;clearTimeout(msgT);if(ms)msgT=setTimeout(()=>msgEl.className='bw-msg',ms)}
  function hudTop(){const myT=self.team;
    if(MODE.rounds){const dots=n=>{let h='';for(let i=0;i<2;i++)h+='<i class="'+(i<n?'on':'')+'"></i>';return '<span class="bw-dots">'+h+'</span>'};const foe=F.find(f=>f.team!==myT);
      sideL.innerHTML='<b>'+esc(self.name)+'</b>'+dots(score[myT]);sideR.innerHTML=dots(score[1-myT])+'<b>'+esc(foe?foe.name:'')+'</b>'}
    else if(MK==='team'){sideL.innerHTML='<b class="bw-ko">味方 '+score[myT]+'</b>';sideR.innerHTML='<b class="bw-ko">'+score[1-myT]+' 相手</b>'}
    else if(MK==='boss'){sideL.innerHTML='<b>'+esc(self.name)+'</b>';sideR.innerHTML='<b>ボスバトル</b>'}
    else if(MK==='challenge'){sideL.innerHTML='<b>ウェーブ '+wave+'</b>';sideR.innerHTML='<b>スコア '+chScore+'</b>'}}
  function timerShow(){if(!MODE.time){timerEl.textContent=RULE?RULE.n:'';timerEl.classList.add('rule');return}const s=Math.max(0,Math.ceil(timeLeft));timerEl.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');timerEl.classList.toggle('low',s<=10)}

  // ---- 攻撃 ----
  function doFire(f,k,a,d){if(!scene||!applyFire(f,k,a,d,false))return false;if(NET)NET.send({t:'f',id:f.id,k,a:+a.toFixed(3),d:d==null?null:Math.round(d)});return true}
  function applyFire(f,k,a,d,force){if(!f||f.dead||f.gone||state!=='fight')return false;const st=f.st;
    if(f.kind==='boss'){bossFx(f,k,a,d);return true}
    if(f.kind==='turret'){shoot(f,a,f.tdm,f.trg,520,{});return true}
    if(k==='super'){if(!force&&f.sc<st.superNeed)return false;f.sc=0;const s=st.su;f.aimT=.45;f.aimAng=a;f.lastAtk=B.time;f.reveal=1.2;
      if(f===self){scene.cameras.main.shake(120,.004);H.hap&&H.hap([20,30,20])}sfx(220,.25,.08,'sawtooth');
      switch(s.kind){
        case 'fan':for(let i=0;i<s.count;i++)shoot(f,a+(-s.arc/2+s.arc*i/(s.count-1)),s.dm,s.rg,s.bs,{big:1});break;
        case 'ring':for(let i=0;i<s.count;i++)shoot(f,i/s.count*Math.PI*2,s.dm,s.rg,s.bs,{bounce:1,big:1});break;
        case 'dash':f.dashT=.34;f.dashA=a;f.dashHit={};break;
        case 'jump':case 'leap':{const L=Math.min(d||s.rg,s.rg),p=clampWalk(f.x+Math.cos(a)*L,f.y+Math.sin(a)*L,f.x,f.y);f.jumpT=.55;f.jumpD=.55;f.jumpFrom={x:f.x,y:f.y};f.jumpTo=p;f.leap=s.kind==='leap';break}
        case 'bigLob':lob(f,a,Math.min(d||s.rg,s.rg),s.dm,s.aoe,true);break;
        case 'heal':scene.ring(f.x,f.y,s.aoe,0x8cff8c);if(HOST){F.forEach(o=>{if(o.team===f.team&&!o.dead&&o.kind==='hero'&&Math.hypot(o.x-f.x,o.y-f.y)<s.aoe){o.hp=Math.min(o.max,o.hp+o.max*s.heal);scene.pop(o.x,o.y-34,'+'+Math.round(o.max*s.heal),'#8cff8c')}})}break;
        case 'stealth':f.stealthT=s.time;break;
        case 'turret':{f.tn=(f.tn||0)+1;const tu=addF(base({id:f.id+'_t'+f.tn,name:'ドローン',kind:'turret',team:f.team,cpu:true,owner:f,st:{hp:1500,sp:0,am:0,rl:1,superNeed:1e9,su:{}},hp:1500,max:1500,rad:14,life:s.time,tdm:s.dm,trg:s.rg,tcd:.5,x:f.x+Math.cos(a)*20,y:f.y+Math.sin(a)*20}));if(tu.view)tu.view.root.setPosition(tu.x,tu.y);break}
        case 'blizzard':{const L=Math.min(d||s.rg,s.rg),p={x:f.x+Math.cos(a)*L,y:f.y+Math.sin(a)*L};zones.push({x:p.x,y:p.y,r:s.aoe,t:s.time,team:f.team,dm:s.dm,own:f,tick:0,g:scene.zoneG(p.x,p.y,s.aoe,0xbfe6ff)});break}
      }return true}
    if(!force&&(f.ammo<1||f.burst))return false;f.ammo=Math.max(0,f.ammo-1);f.aimT=.4;f.aimAng=a;f.lastAtk=B.time;f.reveal=1;
    if(st.lob){lob(f,a,Math.min(d||st.rg,st.rg),st.dm,st.aoe,false);return true}
    if(f.burst&&force){f.burst.n+=(st.burst||1);return true}
    f.burst={n:st.burst||1,t:0,a};return true}
  function burstTick(f,dt){const st=f.st;f.burst.t-=dt;if(f.burst.t>0)return;
    if(st.pellets){for(let i=0;i<st.pellets;i++)shoot(f,f.burst.a+(-st.spread/2+st.spread*i/(st.pellets-1)),st.dm,st.rg,st.bs,{})}
    else shoot(f,f.burst.a+(Math.random()*2-1)*(st.spread||0),st.dm,st.rg,st.bs,{bounce:st.bounce||0,slow:st.slow||0,hitR:st.hitR});
    f.burst.n--;f.burst.t=st.gap||.1;if(f.burst.n<=0)f.burst=null}
  function shoot(f,a,dm,rg,bs,o){const sx=f.x+Math.cos(a)*16,sy=f.y+Math.sin(a)*16;const key=o.tex||(f.pre?f.pre+'shot':'bx_puff');
    const sc=o.tex?2:(f.rig?f.rig.shot:2);const spr=scene.add.image(sx,sy-SHOT_H,key).setScale(o.big?sc*1.4:sc).setDepth(sy+1);const dir=o.tex||(f.rig&&f.rig.shotDir);if(dir)spr.rotation=a;
    scene.shots.push({x:sx,y:sy,vx:Math.cos(a)*bs,vy:Math.sin(a)*bs,left:rg,dm,own:f,team:f.team,spr,spin:dir?0:(Math.random()<.5?-1:1)*12,bounce:o.bounce||0,slow:o.slow||0,hitR:o.hitR||16});
    if(f.kind==='hero')sfx(f===self?620:480,.05,.03,'square')}
  function lob(f,a,dist,dm,aoe,big){const tx=f.x+Math.cos(a)*dist,ty=f.y+Math.sin(a)*dist,TT=.55+dist/900;const spr=scene.add.image(f.x,f.y-SHOT_H,f.pre+'shot').setScale(big?3:2).setDepth(9000);
    scene.lobs.push({x0:f.x,y0:f.y,tx,ty,t:0,T:TT,dm,aoe,own:f,team:f.team,spr,big});const g=scene.zoneG(tx,ty,aoe,0xffb03a,.18);scene.time.delayedCall(TT*1000,()=>g.destroy())}

  // ---- ダメージ（ホストだけ） ----
  function hurt(t,dm,src,o){if(!HOST||!t||t.dead||t.gone||t.jumpT>0||state!=='fight')return;o=o||{};
    if(src&&src.cpu&&src.kind==='hero')dm*=(CPU.DIFF[src.diff||B.diff]||CPU.DIFF.normal).dmg;if(src&&src.st&&src.st.dmMul)dm*=src.st.dmMul;dm=Math.round(dm);
    t.hp=Math.max(0,t.hp-dm);if(o.slow)t.slowT=1.5;if(src&&src.kind==='hero'){src.sc=Math.min(src.st.superNeed,src.sc+dm);src.dmg+=dm}
    scene.hitFx(t,dm);if(NET)NET.send({t:'h',tg:t.id,so:src?src.id:null,dm,hp:Math.round(t.hp),sc:src?Math.round(src.sc):0,sl:o.slow?1:0});
    if(t.hp<=0)ko(t,src)}
  function area(x,y,r,dm,src,o){F.forEach(t=>{if(t.team!==src.team&&!t.dead&&Math.hypot(t.x-x,t.y-y)<r+t.rad*.5)hurt(t,dm,src,o)})}
  function ko(t,by){if(t.dead)return;scene.koFx(t);if(by)by.kills++;feed(t,by);if(by===self)onMyKo(t);if(by&&by.cpu&&by.kind==='hero'&&Math.random()<.35){const ei=Math.random()<.5?3:4;setTimeout(()=>{if(scene&&!ended){scene.emote(by,ei);if(NET)NET.send({t:'em',id:by.id,e:ei})}},500)}if(NET)NET.send({t:'k',tg:t.id,by:by?by.id:null});onKO(t,by)}

  // ---- モードの進行（ホスト） ----
  function onKO(t,by){
    if(MODE.train){if(t.kind==='hero')respawnLater(t,MODE.respawn||2);return}
    if(MODE.rounds){endRound(by?by.team:(1-t.team));return}
    if(t.kind==='turret'||t.kind==='minion'){t.gone=true;return}
    if(MK==='team'&&t.kind==='hero'){score[by?by.team:1-t.team]++;hudTop();sendMS();if(score[0]>=MODE.kos||score[1]>=MODE.kos){finish(score[0]>=MODE.kos?0:1);return}respawnLater(t,MODE.respawn)}
    if(MK==='boss'){if(t.kind==='boss'){msg('<b>ボスをたおした！</b>','win',2000);finish(0);return}if(t.kind==='hero')respawnLater(t,MODE.respawn)}
    if(MK==='challenge'){if(t===self){msg('<b>やられた…</b>','lose',1600);finish(1);return}chScore+=100+wave*20;hudTop();if(!F.some(o=>o.team===1&&!o.dead))setTimeout(()=>{if(!ended)nextWave()},1200)}}
  function respawnLater(t,sec){if(t===self)msg('<small>'+sec+'秒後に復活</small>','count',1500);setTimeout(()=>{if(ended||!HOST)return;const p=spawnPos(t.team,t.idx||0);respawn(t,p.x,p.y);if(NET)NET.send({t:'rs',id:t.id,x:p.x,y:p.y})},sec*1000)}
  function respawn(t,x,y){t.dead=false;t.hp=t.max;t.x=x;t.y=y;t.ammo=t.st.am;t.burst=null;t.slowT=0;t.net=null;t.ai=null;t.jumpT=0;t.dashT=0;t.z=0;if(t.view){t.view.body.angle=0;t.view.body.y=0;t.view.body.alpha=1;t.view.root.alpha=1}}
  function sendMS(){if(NET&&HOST)NET.send({t:'ms',sc:score.slice(),w:wave,cs:chScore})}
  function placeAll(){F.forEach(f=>{if(f.kind==='hero'&&!f.gone){const p=spawnPos(f.team,f.idx||0);respawn(f,p.x,p.y);f.face=f.team===0?1:-1}
    else if(f.kind==='boss'){const p=spawnPos(1,0);f.x=p.x-64;f.y=p.y;f.dead=false;f.hp=f.max}})}
  function countdown(label,cb){msg('<small>'+label+'</small><b>3</b>','count');sfx(440,.08,.05,'square');
    [[700,'2'],[1400,'1']].forEach(([ms,n])=>setTimeout(()=>{if(!ended){msg('<small>'+label+'</small><b>'+n+'</b>','count');sfx(440,.08,.05,'square')}},ms));
    setTimeout(()=>{if(ended)return;msg('<b>GO!</b>','go',600);sfx(880,.15,.06,'square');state='fight';cb&&cb()},2100)}
  function begin(n){round=n||round+1;placeAll();clearShots();timeLeft=MODE.time||0;state='intro';hudTop();timerShow();
    if(NET&&HOST)NET.send({t:'r',n:round,sc:score.slice()});
    const label=MODE.rounds?(round===1?'ラウンド 1':(score[0]===1&&score[1]===1?'最終ラウンド':'ラウンド '+round)):MODE.n+(RULE&&MK==='challenge'?'・'+RULE.n:'');
    countdown(label,()=>{if(MK==='challenge'&&HOST)nextWave()})}
  function nextWave(){wave++;const n=Math.min(1+Math.floor((wave-1)/2),3),diffs=['easy','normal','hard'],dk=diffs[Math.min(2,Math.floor((wave-1)/3))];
    if(wave>1){self.hp=Math.min(self.max,self.hp+self.max*.3);chScore+=300}
    F.filter(o=>o.team===1).forEach(o=>{o.gone=true;o.dead=true});
    const pool=window.BRAWL_ORDER;for(let i=0;i<n;i++){const ch=pool[(wave*3+i)%pool.length],p=spawnPos(1,i);const f=addF(mkHero({id:'w'+wave+'_'+i,name:'CPU・'+CH[ch].n,ch,team:1,cpu:true,pers:CPU.PERS_KEYS[(wave+i)%4],diff:dk},i));f.x=p.x;f.y=p.y}
    msg('<b>ウェーブ '+wave+'</b>','go',1100);hudTop()}
  function endRound(wTeam){if(state!=='fight')return;state='over';if(wTeam!=null){score[wTeam]++;F.filter(f=>f.team===wTeam).forEach(f=>f.happyT=3)}hudTop();
    if(NET&&HOST)NET.send({t:'e',w:wTeam,sc:score.slice()});
    roundMsg(wTeam);if(!HOST)return;
    setTimeout(()=>{if(ended)return;if(score[0]>=2||score[1]>=2||round>=5)finish(score[0]>score[1]?0:score[1]>score[0]?1:null);else begin()},1900)}
  function roundMsg(w){msg(w==null?'<b>引き分け</b>':w===self.team?'<b>ラウンド勝利！</b>':'<b>ラウンド負け…</b>',w==null?'':w===self.team?'win':'lose',1600)}
  function timeUp(){if(!HOST||state!=='fight')return;
    if(MODE.rounds){const ra=F.filter(f=>f.team===0).reduce((s,f)=>s+f.hp/f.max,0),rb=F.filter(f=>f.team===1).reduce((s,f)=>s+f.hp/f.max,0);endRound(Math.abs(ra-rb)<.005?null:ra>rb?0:1)}
    else if(MK==='team')finish(score[0]>score[1]?0:score[1]>score[0]?1:null);
    else if(MK==='boss'){msg('<b>時間切れ…</b>','lose',1600);finish(1)}}
  function finish(winTeam,quit,why){if(ended)return;ended=true;state='done';
    if(NET&&HOST&&!quit)NET.send({t:'end',w:winTeam,sc:score.slice(),cs:chScore,wv:wave});
    const boss=F.find(f=>f.kind==='boss');
    const r={mode:MK,map:opt.map,win:why==='left'?true:(!quit&&winTeam!=null&&winTeam===self.team),draw:!quit&&winTeam==null&&!why,quit:!!quit,why:why||null,online:!!NET,
      score:[score[self.team],score[1-self.team]],kills:self.kills,dmg:self.dmg,rounds:round,wave,chScore,bossHp:boss?boss.hp/boss.max:null,bossKind:boss?boss.bk:null,timeLeft};
    setTimeout(()=>{destroy();opt.onEnd&&opt.onEnd(r)},quit?0:900)}
  function clearShots(){if(!scene)return;scene.shots.forEach(s=>s.spr.destroy());scene.shots=[];scene.lobs.forEach(s=>s.spr.destroy());scene.lobs=[];zones.forEach(z=>z.g.destroy());zones=[]}

  // ---- ボス ----
  function bossAI(f,dt){const bt=f.bt;for(const k in bt)bt[k]-=dt;const tg=B.target(f)||F.find(o=>o.team===0&&!o.dead&&!o.gone);if(!tg){f.vx=f.vy=0;return}
    const dx=tg.x-f.x,dy=tg.y-f.y,dist=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx);
    if(f.chargeT>0){f.chargeT-=dt;f.vx=Math.cos(f.chA)*330;f.vy=Math.sin(f.chA)*330;move(f,dt,false);F.forEach(o=>{if(o.team===0&&!o.dead&&!f.chHit[o.id]&&Math.hypot(o.x-f.x,o.y-f.y)<f.rad+14){f.chHit[o.id]=1;hurt(o,900,f)}});return}
    if(f.diveT>0){f.diveT-=dt;if(f.diveT<=.35){const k=Math.min(1,dt/Math.max(.01,f.diveT));f.x+=(f.dvx-f.x)*k;f.y+=(f.dvy-f.y)*k}if(f.diveT<=0){area(f.x,f.y,92,1000,f);sendBoss('land',0,0);scene.boom(f.x,f.y,92)}f.vx=f.vy=0;return}
    if(f.bk==='ant'){
      if(bt.charge<=0&&dist<360&&B.onScreen(f,tg)){bt.charge=7;f.chargeT=.75;f.chA=a;f.chHit={};sendBoss('charge',a,0);bossFx(f,'charge',a);return}
      if(bt.summon<=0){bt.summon=12;if(F.filter(o=>o.kind==='minion'&&!o.gone).length<6){for(let i=0;i<3;i++){const id='m'+Math.random().toString(36).slice(2,7),p=clampWalk(f.x+Math.cos(i*2.1)*50,f.y+Math.sin(i*2.1)*50,f.x,f.y);spawnMinion(id,p.x,p.y);if(NET)NET.send({t:'sp',id,x:Math.round(p.x),y:Math.round(p.y)})}msg('<small>アリがあらわれた！</small>','count',900)}}
      if(dist<f.rad+26&&bt.bite<=0){bt.bite=1.2;area(f.x+Math.cos(a)*20,f.y+Math.sin(a)*20,f.rad+10,650,f);sendBoss('bite',a,0);bossFx(f,'bite',a)}
      const s=CPU.steer(B,f,tg.x,tg.y);f.vx=s.mx*f.st.sp;f.vy=s.my*f.st.sp;move(f,dt,false)}
    else{
      if(bt.dive<=0&&dist<420&&B.onScreen(f,tg)){bt.dive=8;f.diveT=1.15;f.dvx=tg.x;f.dvy=tg.y;sendBoss('dive',tg.x,tg.y);bossFx(f,'dive',tg.x,tg.y);return}
      if(bt.feather<=0&&dist<400&&B.onScreen(f,tg)){bt.feather=2.4;sendBoss('feather',a,0);bossFx(f,'feather',a)}
      if(f.hp<f.max*.5&&bt.ring<=0){bt.ring=10;sendBoss('ring',0,0);bossFx(f,'ring',0)}
      const want=200,m=dist>want?1:-.5;f.vx=dx/dist*m*f.st.sp;f.vy=dy/dist*m*f.st.sp;move(f,dt,true)}}
  function sendBoss(k,a,d){if(NET&&HOST)NET.send({t:'f',id:'boss',k,a:+(+a).toFixed(3),d})}
  function bossFx(f,k,a,d){if(k==='feather'){for(let i=0;i<9;i++)shoot(f,a-.45+.9*i/8,340,380,430,{tex:'bx_feather'})}
    else if(k==='ring'){for(let i=0;i<16;i++)shoot(f,i/16*Math.PI*2,300,340,380,{tex:'bx_feather'})}
    else if(k==='dive'){const g=scene.zoneG(a,d,92,0xff4040,.25);scene.time.delayedCall(1150,()=>g.destroy());if(!HOST){f.diveT=1.15}}
    else if(k==='land'){scene.boom(f.x,f.y,92)}
    else if(k==='charge'){scene.cameras.main.shake(200,.004);if(!HOST)f.chargeT=.75}
    else if(k==='bite'){scene.spark(f.x+Math.cos(a)*24,f.y+Math.sin(a)*24-10,0xffffff,8)}}
  function spawnMinion(id,x,y){const f=addF(base({id,name:'アリ',kind:'minion',team:1,cpu:true,st:{hp:MIN.hp,sp:MIN.sp,am:0,rl:1,superNeed:1e9,su:{}},hp:MIN.hp,max:MIN.hp,rad:MIN.rad,bite:0,x,y}));if(f.view)f.view.root.setPosition(x,y);return f}
  function minionAI(f,dt){f.bite-=dt;const tg=B.target(f);if(!tg){f.vx=f.vy=0;return}const s=CPU.steer(B,f,tg.x,tg.y);f.vx=s.mx*f.st.sp;f.vy=s.my*f.st.sp;move(f,dt,false);
    if(Math.hypot(tg.x-f.x,tg.y-f.y)<f.rad+16&&f.bite<=0){f.bite=.8;hurt(tg,MIN.dm,f)}}
  function turretAI(f,dt){f.life-=dt;if(f.life<=0){f.gone=true;f.dead=true;if(NET)NET.send({t:'k',tg:f.id,by:null});return}f.tcd-=dt;if(f.tcd>0)return;const tg=B.target(f);if(!tg||Math.hypot(tg.x-f.x,tg.y-f.y)>f.trg||!B.onScreen(f,tg))return;f.tcd=.6;doFire(f,'attack',Math.atan2(tg.y-f.y,tg.x-f.x),null)}

  // ---- 移動 ----
  function move(f,dt,fly){const r=f.kind==='boss'?f.rad*.6:10;const ok=(nx,ny)=>{if(nx<r||ny<r||nx>WW-r||ny>WH-r)return false;if(fly)return true;for(const [ox,oy] of [[-r,-r*.6],[r,-r*.6],[-r,r*.6],[r,r*.6]])if(!B.walkAt(nx+ox,ny+oy))return false;return true};
    const nx=f.x+f.vx*dt,ny=f.y+f.vy*dt;if(ok(nx,f.y))f.x=nx;else f.vx=0;if(ok(f.x,ny))f.y=ny;else f.vy=0}
  function heroStep(f,dt){const st=f.st;
    if(f.jumpT>0){f.jumpT-=dt;const k=1-Math.max(0,f.jumpT)/f.jumpD;f.x=f.jumpFrom.x+(f.jumpTo.x-f.jumpFrom.x)*k;f.y=f.jumpFrom.y+(f.jumpTo.y-f.jumpFrom.y)*k;f.z=Math.sin(k*Math.PI)*40;f.vx=f.vy=0;
      if(f.jumpT<=0){f.z=0;if(f.leap){if(HOST)area(f.x,f.y,st.su.aoe,st.su.dm,f);scene.boom(f.x,f.y,st.su.aoe)}}return}
    if(f.dashT>0){f.dashT-=dt;f.vx=Math.cos(f.dashA)*520;f.vy=Math.sin(f.dashA)*520;move(f,dt,false);if(HOST)F.forEach(o=>{if(o.team!==f.team&&!o.dead&&!o.gone&&!f.dashHit[o.id]&&Math.hypot(o.x-f.x,o.y-f.y)<o.rad+16){f.dashHit[o.id]=1;hurt(o,st.su.dm,f)}});return}
    let mx=0,my=0;if(state==='fight'){if(f===self){mx=ctl.move.x;my=ctl.move.y;if(mx||my)lastAng=Math.atan2(my,mx)}else if(f.cpu){const o=CPU.think(f,B,dt);mx=o.mx;my=o.my}}
    const sp=st.sp*(f.slowT>0?.6:1)*(f.stealthT>0?1.25:1);f.vx=mx*sp;f.vy=my*sp;move(f,dt,false)}

  // ---- 通信 ----
  const startAt=Date.now();
  function netTick(dt){sendT-=dt;if(sendT>0)return;sendT=.1;
    NET.send({t:'s',id:self.id,x:Math.round(self.x),y:Math.round(self.y),vx:Math.round(self.vx),vy:Math.round(self.vy),a:self.aimT>0?+self.aimAng.toFixed(2):null});
    if(HOST){const sim=F.filter(f=>f!==self&&f.cpu&&!f.gone&&f.kind!=='turret').map(f=>[f.id,Math.round(f.x),Math.round(f.y),Math.round(f.vx),Math.round(f.vy),f.aimT>0?+f.aimAng.toFixed(2):null]);
      NET.send({t:'S',f:sim,hp:F.filter(f=>!f.gone).map(f=>[f.id,Math.round(f.hp)]),tm:+timeLeft.toFixed(1)})}
    const now=Date.now();F.forEach(f=>{if(f.kind!=='hero'||f.cpu||f===self)return;const last=lastMsgFrom[f.id]||startAt;if(now-last>9000&&!ended)playerLeft(f)})}
  function playerLeft(f){if(f.cpu)return;const humans=F.filter(o=>o.kind==='hero'&&!o.cpu);
    if(MODE.rounds||humans.length<=2&&!HOST&&f.id===hostId()){msg('<b>相手がいなくなりました</b>','win',2000);finish(self.team,false,'left');return}
    f.cpu=true;f.pers='bal';f.diff='normal';f.name='CPU・'+f.name;if(f.view&&f.view.nm)f.view.nm.setText(f.name)}
  function hostId(){const h=(opt.players||[]).find(p=>p.host);return h?h.id:null}
  if(NET)NET.onmsg=m=>{if(ended||!m)return;if(m.id)lastMsgFrom[m.id]=Date.now();
    const f=m.id?FI[m.id]:null;
    switch(m.t){
      case 's':if(f&&f!==self)f.net={x:m.x,y:m.y,vx:m.vx,vy:m.vy,a:m.a};break;
      case 'S':if(HOST)break;{const hid=hostId();if(hid)lastMsgFrom[hid]=Date.now()}(m.f||[]).forEach(r=>{const o=FI[r[0]];if(o&&o!==self)o.net={x:r[1],y:r[2],vx:r[3],vy:r[4],a:r[5]}});
        (m.hp||[]).forEach(r=>{const o=FI[r[0]];if(o)o.hp=r[1]});if(m.tm!=null&&state==='fight')timeLeft=m.tm;break;
      case 'f':if(f&&f!==self&&scene){if(f.net&&f.kind==='hero'){f.x=f.net.x;f.y=f.net.y}applyFire(f,m.k,m.a,m.d,true)}break;
      case 'h':if(!HOST&&scene){const t=FI[m.tg],o=FI[m.so];if(t){t.hp=m.hp;if(m.sl)t.slowT=1.5;scene.hitFx(t,m.dm)}if(o){o.sc=m.sc;if(o===self)self.dmg+=m.dm}}break;
      case 'k':if(!HOST&&scene){const t=FI[m.tg],o=FI[m.by];if(t){if(t.kind==='turret'||t.kind==='minion')t.gone=true;scene.koFx(t);feed(t,o);if(o===self)onMyKo(t)}if(o)o.kills++}break;
      case 'em':if(scene){const f=FI[m.id];if(f&&f!==self)scene.emote(f,m.e|0)}break;
      case 'rs':if(!HOST){const t=FI[m.id];if(t)respawn(t,m.x,m.y)}break;
      case 'sp':if(!HOST&&!FI[m.id])spawnMinion(m.id,m.x,m.y);break;
      case 'ms':if(!HOST){score[0]=m.sc[0];score[1]=m.sc[1];wave=m.w;chScore=m.cs;hudTop()}break;
      case 'r':if(!HOST){score[0]=m.sc[0];score[1]=m.sc[1];begin(m.n)}break;
      case 'e':if(!HOST){score[0]=m.sc[0];score[1]=m.sc[1];if(m.w!=null)F.filter(o=>o.team===m.w).forEach(o=>o.happyT=3);state='over';hudTop();roundMsg(m.w)}break;
      case 'end':if(!HOST){score[0]=m.sc[0];score[1]=m.sc[1];chScore=m.cs||0;wave=m.wv||0;finish(m.w)}break;
      case 'quit':if(f)playerLeft(f);break;
    }};

  // ---- Phaser シーン ----
  class Battle extends Phaser.Scene{
    constructor(){super('battle')}
    preload(){ART.preload(this,[...new Set(window.BRAWL_ORDER)])}
    create(){scene=this;ART.tiles(this,MAP);ART.extras(this);const pre=ART.theme(this,MAP);
      this.add.tileSprite(0,0,WW,WH,ART.ground(this,MAP)).setOrigin(0).setDepth(-1000);
      this.add.graphics().setDepth(-999).lineStyle(4,0x2e5a22,1).strokeRect(2,2,WW-4,WH-4);
      this.bushes=[];this.shots=[];this.lobs=[];
      for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){const c=rows[y][x],cx=x*T+16,cy=y*T+16;
        const put=(k,yy,d)=>{const im=this.add.image(cx,yy,k);im.setScale(im.width>=24?1:2).setDepth(d);return im};
        const hh=((x*2654435761)^(y*40503))>>>0;
        if(c==='#'){put(pre+'stone',cy,cy+16);if(hh%6===0&&this.textures.exists(pre+'mushroom'))this.add.image(cx+(hh%5)-2,cy-15,pre+'mushroom').setScale(.7).setDepth(cy+17)}
        else if(c==='o')put(pre+'pebble',cy-1,cy+16);else if(c==='m'){put(pre+'match',cy+1,cy+16);if(hh%3===0&&this.textures.exists(pre+'cap'))this.add.image(cx+3,cy-11,pre+'cap').setScale(.75).setDepth(cy+17)}
        else if(c==='w')put(pre+'water',cy,-900);else if(c==='b')this.bushes.push(put(pre+'bush',cy-5,cy+18));
        else if(c==='.'&&this.textures.exists(pre+'leaf')){const h=((x*73856093)^(y*19349663))>>>0;if(h%23===0)this.add.image(cx+(h%9)-4,cy+((h>>4)%9)-4,[pre+'leaf',pre+'cap',pre+'leaf'].at(h%3)).setDepth(-850)}}
      // マップの外：小物を積み上げた「壁」で囲む（見た目だけ）
      {const M=12;this.add.tileSprite(-M*T,-M*T,WW+2*M*T,WH+2*M*T,ART.ground(this,MAP)).setOrigin(0).setDepth(-1001).setTint(0x6c7c66);
       const ks=['bush','stone','pebble','bush','match','stone'].map(k=>pre+k).filter(k=>this.textures.exists(k)),tops=['mushroom','cap','leaf'].map(k=>pre+k).filter(k=>this.textures.exists(k));
       for(let y=-M;y<ROWS+M;y++)for(let x=-M;x<COLS+M;x++){if(x>=0&&x<COLS&&y>=0&&y<ROWS)continue;
         const d=Math.max(x<0?-x:x>=COLS?x-COLS+1:0,y<0?-y:y>=ROWS?y-ROWS+1:0),h=((x*73856093)^(y*19349663)^7777)>>>0;
         if(!(d<=2||h%(d<=4?3:6)===0))continue;const cx=x*T+16+(h%7)-3,cy=y*T+16+((h>>3)%7)-3,k=ks[h%ks.length];
         const im=this.add.image(cx,cy,k);im.setScale((im.width>=24?1:2)*(1+((h>>5)%3)*.12)).setDepth(cy+16);if(k.endsWith('bush'))im.y-=5;
         if(tops.length&&(h>>7)%5===0&&!k.endsWith('bush'))this.add.image(cx+((h>>9)%5)-2,cy-15,tops[(h>>11)%tops.length]).setScale(.8).setDepth(cy+17)}}
      if(MAP.night)this.add.rectangle(-12*T,-12*T,WW+24*T,WH+24*T,0x0a1030,.18).setOrigin(0).setDepth(8000);
      F.forEach(f=>{if(!f.view)f.view=this.mkView(f)});
      this.aimG=this.add.graphics().setDepth(5000);
      const cam=this.cameras.main;cam.startFollow(self.view.root,true,.12,.12);this.fit();cam.setRoundPixels(true);this.follow=self;
      this.scale.on('resize',()=>this.fit());
      if(HOST)begin();else if(!round)msg('<small>みんなを待っています…</small>','count')}
    fit(){const cam=this.cameras.main,w=this.scale.width,h=this.scale.height,land=w>h*1.15;cam.setZoom(land?Math.min(3,Math.max(h/(11*T),w/(21*T))):Math.min(3,Math.max(w/(10*T),h/(17*T))));cam.setFollowOffset(0,land?0:-70);const z=cam.zoom,vw=w/z,vh=h/z;if(land){const bw=Math.max(WW+32,vw),bh=Math.max(WH+60,vh);cam.setBounds(WW/2-bw/2,WH/2-bh/2-10,bw,bh)}else cam.setBounds(-16,-70,WW+32,WH+220)}
    mkView(f){const root=this.add.container(f.x,f.y);const ally=f.team===self.team,R0=f.rad||16;
      const ring=this.add.ellipse(0,0,R0*2+4,(R0*2+4)*.36,f===self?0x7cff6a:ally?0x4aa8ff:0xff4a4a,.35);const shadow=this.add.ellipse(0,0,R0*1.8,R0*.62,0x000000,.25);root.add([ring,shadow]);
      const body=this.add.container(0,0);root.add(body);const v={root,body,shadow,ring};
      if(f.kind==='hero'){const variant=ally?(f.skin||'me'):'foe';const pre=ART.register(this,f.ch,variant),R=ART.rig(f.ch);f.rig=R;f.pre=pre;
        const mk=(key,p)=>this.add.image(p[0],p[1],pre+key).setOrigin(p[2],p[3]);
        const legB=mk('leg',R.legB).setTint(0xb8b8b8),legF=mk('leg',R.legF),armB=mk('arm',R.armB).setTint(0xb8b8b8),torso=mk('body',R.body),head=mk('head',R.head),armF=mk('arm',R.armF);
        const wpn=this.add.image(0,0,pre+'wpn').setOrigin(R.wpnH?.3:.5,R.wpnH?.6:R.wpnHang?.1:.85);const list=[armB,legB,legF];let scarf=null,fore=null;
        if(R.scarf){scarf=mk('scarf',R.scarf);if(!R.accTop)list.push(scarf)}list.push(torso,head);if(scarf&&R.accTop)list.push(scarf);list.push(armF);if(R.fore){fore=this.add.image(R.armF[0],R.armF[1],pre+'fore').setOrigin(R.fore[0],R.fore[1]).setVisible(false);list.push(fore)}list.push(wpn);
        body.add(list);body.setScale(R.scale);Object.assign(v,{legB,legF,armB,armF,torso,head,wpn,scarf,fore,parts:list})}
      else{const key=f.kind==='boss'?'bx_'+f.bk:f.kind==='minion'?'bx_minion':'bx_turret';const im=this.add.image(0,f.kind==='boss'?-30:-10,key).setScale(f.kind==='boss'?2.4:2).setOrigin(.5,.6);body.add(im);v.parts=[im];v.img=im}
      const barW=f.kind==='boss'?0:f.kind==='hero'?44:28;const bar=this.add.container(0,0).setDepth(4000);
      if(barW){const bg=this.add.rectangle(0,0,barW,7,0x1b1b1b,.85).setStrokeStyle(1,0x000000);const fill=this.add.rectangle(-barW/2+1,0,barW-2,5,f===self?0x5ee05a:ally?0x4aa8ff:0xff4d4d).setOrigin(0,.5);bar.add([bg,fill]);v.fill=fill;v.barW=barW-2}
      if(f.kind==='hero'){const nm=this.add.text(0,-11,f===self?'あなた':f.name,{fontFamily:'system-ui,sans-serif',fontSize:'11px',fontStyle:'bold',color:f===self?'#c9ffb9':ally?'#cfe6ff':'#ffd0d0',stroke:'#000',strokeThickness:3}).setOrigin(.5,1).setResolution(2);bar.add(nm);v.nm=nm}
      if(f===self){const am=this.add.graphics();bar.add(am);f.ammoG=am}
      v.bar=bar;return v}
    hitFx(t,dm){t.lastHurt=B.time;t.flash=.08;t.reveal=Math.max(t.reveal,.6);this.pop(t.x,t.y-(t.kind==='boss'?70:30),String(dm),t===self?'#ff8080':t.team===self.team?'#9fd0ff':'#ffffff');this.spark(t.x,t.y-26,0xffe08a);
      if(t===self){HAP(12);this.cameras.main.shake(80,.003)}sfx(t===self?160:300,.05,.04,'triangle')}
    emote(f,i){if(!f.view||f.gone)return;const t=EMO[i]||EMO[0];if(f.emoT)f.emoT.destroy();
      const tx=this.add.text(0,0,t,{fontFamily:'sans-serif',fontSize:'13px',fontStyle:'900',color:'#222',backgroundColor:'#ffffff',padding:{x:6,y:3}}).setOrigin(.5,1).setResolution(2);
      const by=(f.rig?f.rig.bar:-56)-10;tx.setPosition(f.x,f.y+by).setDepth(9500);f.emoT=tx;f.emoBy=by;tx.setScale(.2);this.tweens.add({targets:tx,scale:1,duration:180,ease:'Back.out'});
      this.time.delayedCall(2200,()=>{if(f.emoT===tx){this.tweens.add({targets:tx,alpha:0,duration:250,onComplete:()=>tx.destroy()});f.emoT=null}})}
    koFx(t){if(t.dead&&t.kind!=='turret')return;t.dead=true;if(t===self&&MODE.respawn&&!MODE.rounds)rspAt=Date.now()+MODE.respawn*1000;sfx(120,.3,.07,'sawtooth');this.spark(t.x,t.y-18,0xffffff,14);
      if(t.kind==='hero')this.tweens.add({targets:t.view.body,angle:t.face>0?-80:80,y:4,alpha:.25,duration:500,ease:'Quad.out'});else this.tweens.add({targets:t.view.root,alpha:0,duration:400})}
    pop(x,y,txt,col){const tx=this.add.text(x,y,txt,{fontFamily:'system-ui,sans-serif',fontSize:'14px',fontStyle:'bold',color:col,stroke:'#000',strokeThickness:4}).setOrigin(.5).setDepth(9500).setResolution(2);this.tweens.add({targets:tx,y:y-22,alpha:0,duration:650,ease:'Quad.out',onComplete:()=>tx.destroy()})}
    spark(x,y,col,n){n=n||6;for(let i=0;i<n;i++){const r=this.add.rectangle(x,y,3,3,col).setDepth(9000);const a=Math.random()*Math.PI*2,v=20+Math.random()*40;this.tweens.add({targets:r,x:x+Math.cos(a)*v,y:y+Math.sin(a)*v,alpha:0,duration:300+Math.random()*200,onComplete:()=>r.destroy()})}}
    ring(x,y,r,col){const g=this.add.circle(x,y,r,col,0).setStrokeStyle(4,col,.9).setDepth(8500);this.tweens.add({targets:g,scale:{from:.3,to:1},alpha:{from:1,to:0},duration:600,onComplete:()=>g.destroy()})}
    boom(x,y,r){const g=this.add.circle(x,y,r,0xffc04a,.55).setDepth(8500);this.tweens.add({targets:g,scale:{from:.3,to:1.05},alpha:{from:.8,to:0},duration:380,onComplete:()=>g.destroy()});this.spark(x,y-8,0xffe08a,12);sfx(90,.25,.08,'sawtooth');if(Math.hypot(self.x-x,self.y-y)<r*2)this.cameras.main.shake(140,.005)}
    zoneG(x,y,r,col,al){return this.add.circle(x,y,r,col,al||.22).setStrokeStyle(2,col,.7).setDepth(-700)}
    update(_,ms){const dt=Math.min(.05,ms/1000);B.time+=dt;
      if(state==='fight'&&MODE.time){timeLeft-=dt;if(timeLeft<=0)timeUp()}timerShow();
      for(const f of F){if(f.gone){if(f.view&&f.view.root.visible){f.view.root.setVisible(false);f.view.bar.setVisible(false)}continue}
        if(!f.dead){
          if(isSim(f)){if(f.kind==='hero')heroStep(f,dt);else if(state==='fight'){if(f.kind==='boss')bossAI(f,dt);else if(f.kind==='minion')minionAI(f,dt);else if(f.kind==='turret')turretAI(f,dt)}}
          else{const n=f.net;if(n){const k=Math.min(1,dt*14);f.x+=(n.x-f.x)*k;f.y+=(n.y-f.y)*k;f.vx=n.vx;f.vy=n.vy;if(n.a!=null){f.aimT=Math.max(f.aimT,.12);f.aimAng=n.a}}else{f.vx=f.vy=0}
            if(f.kind==='boss'){if(f.diveT>0)f.diveT-=dt;if(f.chargeT>0)f.chargeT-=dt}if(f.kind==='turret')f.life-=dt}}
        else{f.vx=f.vy=0}
        const st=f.st;if(f.kind==='hero'){if(f.ammo<st.am&&!f.burst)f.ammo=Math.min(st.am,f.ammo+dt/st.rl);if(f.burst)burstTick(f,dt);
          if(HOST&&!f.dead&&!st.noheal&&state==='fight'&&B.time-f.lastHurt>3&&B.time-f.lastAtk>3&&f.hp<f.max)f.hp=Math.min(f.max,f.hp+f.max*.13*dt)}
        f.reveal=Math.max(0,f.reveal-dt);f.aimT=Math.max(0,f.aimT-dt);f.flash=Math.max(0,f.flash-dt);f.slowT=Math.max(0,f.slowT-dt);f.stealthT=Math.max(0,f.stealthT-dt);
        this.animate(f,dt)}
      // 弾
      this.shots=this.shots.filter(s=>{const ox=s.x,oy=s.y,step=Math.hypot(s.vx,s.vy)*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.left-=step;
        if(B.solidAt(s.x,s.y)&&s.bounce>0){s.bounce--;const hx=B.solidAt(s.x,oy),hy=B.solidAt(ox,s.y);if(hx||!hy)s.vx=-s.vx;if(hy||!hx)s.vy=-s.vy;s.x=ox;s.y=oy}
        s.spr.setPosition(s.x,s.y-SHOT_H).setDepth(s.y+1);s.spr.angle+=s.spin;
        if(s.left<=0||B.solidAt(s.x,s.y)||s.x<0||s.y<0||s.x>WW||s.y>WH){if(B.solidAt(s.x,s.y))this.spark(s.x,s.y-SHOT_H,0xd9d2c0,4);s.spr.destroy();return false}
        for(const t of F){if(t.team===s.team||t.dead||t.gone||t.jumpT>0)continue;if(Math.hypot(t.x-s.x,(t.y-(t.kind==='boss'?20:0))-s.y)<t.rad+s.hitR*.4){if(HOST)hurt(t,s.dm,s.own,{slow:s.slow});else this.spark(s.x,s.y-SHOT_H,0xffe08a,3);s.spr.destroy();return false}}return true});
      this.lobs=this.lobs.filter(l=>{l.t+=dt;const k=Math.min(1,l.t/l.T);const x=l.x0+(l.tx-l.x0)*k,y=l.y0+(l.ty-l.y0)*k,z=Math.sin(k*Math.PI)*(60+l.T*40);l.spr.setPosition(x,y-SHOT_H-z);l.spr.angle+=10;
        if(k>=1){l.spr.destroy();this.boom(l.tx,l.ty,l.aoe);if(HOST)area(l.tx,l.ty,l.aoe,l.dm,l.own);return false}return true});
      zones=zones.filter(z=>{z.t-=dt;z.tick-=dt;if(HOST&&z.tick<=0){z.tick=.5;F.forEach(o=>{if(o.team!==z.team&&!o.dead&&Math.hypot(o.x-z.x,o.y-z.y)<z.r){o.slowT=Math.max(o.slowT,.7);hurt(o,z.dm,z.own)}})}if(z.t<=0){z.g.destroy();return false}return true});
      if(NET)netTick(dt);
      // 狙いの線
      this.aimG.clear();if(!aimPreview&&!self.dead&&state==='fight'){const au=autoAim('attack');if(au.t){const t=au.t,r=(t.rad||16)+6,ph=B.time*4%1;this.aimG.lineStyle(2,0xff4a4a,.8).strokeEllipse(t.x,t.y+2,r*2,r*.8);this.aimG.lineStyle(2,0xff4a4a,.35*(1-ph)).strokeEllipse(t.x,t.y+2,r*2*(1+ph*.4),r*.8*(1+ph*.4))}}
      if(aimPreview&&!self.dead&&state==='fight'){let a=aimPreview.a;const su=aimPreview.k==='super';let fr=aimPreview.fr||1;if(a==null){const au=autoAim(aimPreview.k);a=au.a;const s0=self.st,rg0=su?(s0.su.rg||s0.rg):s0.rg;fr=au.d?au.d/rg0:1}
        if(a!=null){const s=self.st,rg=su?(s.su.rg||s.rg):s.rg,col=su?0xffd23a:0xffffff;this.aimG.fillStyle(col,.22);
          if(su&&s.su.kind==='fan')this.aimG.slice(self.x,self.y,rg,a-s.su.arc/2,a+s.su.arc/2,false).fillPath();
          else if(su&&(s.su.kind==='heal'||s.su.kind==='ring'||s.su.kind==='stealth'||s.su.kind==='turret'))this.aimG.fillCircle(self.x,self.y,s.su.aoe||60);
          else if(s.lob&&!su||su&&(s.su.kind==='bigLob'||s.su.kind==='blizzard'||s.su.kind==='leap'||s.su.kind==='jump')){this.aimG.fillCircle(self.x+Math.cos(a)*rg*fr,self.y+Math.sin(a)*rg*fr,(su?s.su.aoe:s.aoe)||30);this.aimG.lineStyle(2,col,.5).lineBetween(self.x,self.y,self.x+Math.cos(a)*rg*fr,self.y+Math.sin(a)*rg*fr)}
          else{const px=-Math.sin(a)*7,py=Math.cos(a)*7,ex=self.x+Math.cos(a)*rg,ey=self.y+Math.sin(a)*rg;this.aimG.fillPoints([{x:self.x+px,y:self.y+py},{x:ex+px,y:ey+py},{x:ex-px,y:ey-py},{x:self.x-px,y:self.y-py}],true)}}}
      // 見え方
      for(const f of F){if(f.gone||!f.view)continue;const vis=f.dead||B.sees(self,f);f.view.root.setVisible(vis);f.view.bar.setVisible(vis&&!f.dead);
        if(f.team===self.team&&f.kind==='hero'&&!f.dead)f.view.body.alpha=(B.bushAt(f.x,f.y)||f.stealthT>0)?.55:1}
      for(const im of this.bushes)im.alpha=Math.hypot(im.x-self.x,im.y+4-self.y)<40?.55:1;
      const boss=F.find(f=>f.kind==='boss');if(boss){bossBar.classList.add('on');bossBar.querySelector('b').textContent=boss.name;bossBar.querySelector('span').style.width=(100*Math.max(0,boss.hp/boss.max))+'%'}
      ctl.setAmmo(Math.floor(self.ammo),self.st.am,self.ammo%1);ctl.setSuper(self.sc/self.st.superNeed);
      for(const f of F)if(f.emoT){f.emoT.setPosition(Math.round(f.x),Math.round(f.y)+f.emoBy);f.emoT.setVisible(f.view.root.visible)}
      const supNow=self.sc>=self.st.superNeed&&!self.dead;if(supNow&&!supWas){supEl.classList.remove('on');void supEl.offsetWidth;supEl.classList.add('on');HAP([15,40,15]);sfx(880,.12,.05,'triangle')}supWas=supNow;
      vigEl.classList.toggle('on',!self.dead&&self.hp<self.max*.3&&state==='fight');
      if(rspAt&&self.dead){const r=Math.ceil((rspAt-Date.now())/1000);rspEl.innerHTML=r>0?'<small>復活まで</small><b>'+r+'</b>':'';rspEl.classList.toggle('on',r>0)}else{if(!self.dead)rspAt=0;rspEl.classList.remove('on')}
      if((miniT-=dt)<=0){miniT=.15;drawMini()}
      const fol=self.dead?(F.find(o=>o.team===self.team&&!o.dead&&!o.gone&&o.kind==='hero')||self):self;if(this.follow!==fol){this.follow=fol;this.cameras.main.startFollow(fol.view.root,true,.12,.12)}}
    animate(f,dt){const v=f.view;if(!v)return;v.root.setPosition(Math.round(f.x),Math.round(f.y)).setDepth(f.y);
      const barY=f.kind==='hero'?(f.rig?f.rig.bar:-56):f.kind==='minion'?-30:-36;v.bar.setPosition(Math.round(f.x),Math.round(f.y)+barY-(f.z||0));if(v.fill)v.fill.width=v.barW*Math.max(0,f.hp/f.max);
      if(f.kind!=='hero'){if(!f.dead){if(Math.abs(f.vx)>5)f.face=f.vx>0?1:-1;v.body.scaleX=f.face;v.body.y=f.kind==='boss'&&f.fly?-12-Math.sin(B.time*3)*4:(Math.hypot(f.vx,f.vy)>5?-Math.abs(Math.sin(B.time*10))*2:0);
          const fl=f.flash>0;v.parts.forEach(p=>fl?p.setTintFill(0xffffff):p.clearTint());if(f.kind==='boss'&&(f.chargeT>0||f.diveT>0))v.img.setTint(0xff9090)}return}
      const R=f.rig,spd=Math.hypot(f.vx,f.vy),moving=spd>5;f.anim+=dt*(moving?Math.max(7,spd*.085):3);
      if(f.aimT>0)f.face=Math.cos(f.aimAng)>=0?1:-1;else if(Math.abs(f.vx)>5)f.face=f.vx>0?1:-1;
      if(f.dead)return;v.body.y=-(f.z||0);v.body.scaleX=R.scale*f.face;v.body.scaleY=R.scale;
      const sw=moving?Math.sin(f.anim):0,bob=moving?Math.round(Math.abs(Math.sin(f.anim))):(Math.sin(f.anim)>.6?1:0);
      v.legF.rotation=sw*R.legSwing;v.legB.rotation=-sw*R.legSwing;v.torso.y=R.body[1]-bob;v.head.y=R.head[1]-bob;v.armB.y=R.armB[1]-bob;v.armF.y=R.armF[1]-bob;v.armB.rotation=sw*.5;
      if(v.scarf){v.scarf.y=R.scarf[1]-bob-(R.accTop?0:0);v.scarf.rotation=Math.sin(B.time*(moving?14:4))*(moving?.25:.08)+(moving?.15:0)}
      const aiming=f.aimT>0;let la=0;if(aiming){la=f.aimAng;if(f.face<0)la=Math.PI-la;la=Math.atan2(Math.sin(la),Math.cos(la));la=Math.max(-1.4,Math.min(1.4,la))}
      if(aiming&&v.fore){v.armF.setVisible(false);v.fore.setVisible(true).setPosition(v.armF.x,v.armF.y).setRotation(la);v.wpn.setPosition(v.armF.x+Math.cos(la)*R.foreLen,v.armF.y+Math.sin(la)*R.foreLen);v.wpn.rotation=R.wpnHang?0:R.wpnH?la:la+Math.PI/2}
      else{if(v.fore){v.fore.setVisible(false);v.armF.setVisible(true)}const ar=aiming?la-Math.PI/2:-sw*.5;v.armF.rotation=ar;v.wpn.setPosition(v.armF.x-Math.sin(ar)*R.armLen,v.armF.y+Math.cos(ar)*R.armLen);v.wpn.rotation=R.wpnHang?0:R.wpnH?(aiming?la:ar*.3):(R.real&&!aiming?ar*.5:ar+Math.PI)}
      if(R.real){f.blink-=dt;f.happyT=Math.max(0,f.happyT-dt);let k='head';if(B.time-f.lastHurt<.35)k='hurt';else if(f.happyT>0)k='happy';else if(f.blink<0){k='blink';if(f.blink<-.12)f.blink=2+Math.random()*2.5}if(v.head.texture.key!==f.pre+k)v.head.setTexture(f.pre+k)}
      const fl=f.flash>0;v.parts.forEach(p=>{if(fl)p.setTintFill(0xffffff);else p.clearTint()});if(!fl){v.legB.setTint(0xb8b8b8);v.armB.setTint(0xb8b8b8);if(f.slowT>0)v.parts.forEach(p=>p.setTint(0xa8d8ff))}
      if(f.ammoG){f.ammoG.clear();const n=f.st.am;for(let i=0;i<n;i++){const w=13,x=-21+i*(w+1.5);f.ammoG.fillStyle(0x222222,.9).fillRect(x,5,w,3);const p=Math.max(0,Math.min(1,f.ammo-i));f.ammoG.fillStyle(p>=1?0xffb43a:0x8a6a3a,1).fillRect(x,5,w*p,3)}}}
  }
  const game=new Phaser.Game({type:Phaser.AUTO,parent:wrap,backgroundColor:'#2f5a2a',pixelArt:true,roundPixels:true,
    scale:{mode:Phaser.Scale.RESIZE,width:wrap.clientWidth||390,height:wrap.clientHeight||700},input:{activePointers:4},banner:false,audio:{noAudio:true},fps:{target:60},scene:[Battle]});
  let destroyed=false;function destroy(){if(destroyed)return;destroyed=true;if(window.__BW&&window.__BW.F===F)window.__BW=null;ended=true;clearTimeout(msgT);try{ctl.destroy()}catch(e){}try{game.destroy(true)}catch(e){}wrap.remove()}
  window.__BW={F,B,self,get scene(){return scene},hurt,ko,finish}; // テスト用
  return {destroy}}
window.BRAWL_BATTLE={start};
})();
