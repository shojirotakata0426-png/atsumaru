/* =====================================================================
   v140：開幕演出・エンドロール／アツマルLIVE／ホームランダービー／ありがとうの塔／即フレンド
   ===================================================================== */
(function(){
const $=id=>document.getElementById(id);const E=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yen=n=>{n=Math.round(+n||0);return n>=1e8?(n/1e8).toFixed(n>=1e10?0:1).replace(/\.0$/,'')+'億円':n>=1e4?Math.round(n/1e4).toLocaleString()+'万円':n+'円'};
async function R(fn,a){try{const{data,error}=await sb.rpc(fn,a||{});return error?null:data}catch(e){return null}}
const st=document.createElement('style');st.textContent=`
#v14In{position:fixed;inset:0;z-index:9800;background:#02040c;color:#fff;overflow:hidden;display:flex;align-items:center;justify-content:center;text-align:center;font-family:inherit}
#v14In canvas{position:absolute;inset:0;width:100%;height:100%}
#v14In .sl{position:relative;z-index:2;padding:0 26px;opacity:0;transition:opacity .9s,transform 1.2s cubic-bezier(.2,.9,.25,1);transform:translateY(16px)}#v14In .sl.on{opacity:1;transform:none}
#v14In .k{font-size:11px;letter-spacing:.5em;opacity:.7}#v14In h1{font-size:34px;font-weight:900;letter-spacing:.08em;margin:10px 0;text-shadow:0 0 30px rgba(120,190,255,.7)}#v14In p{font-size:14px;line-height:1.9;opacity:.9;margin:0}
#v14In .cards{display:flex;flex-direction:column;gap:10px;max-width:340px;margin:0 auto;text-align:left}#v14In .cd{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:12px 14px;opacity:0;transform:translateX(-20px);transition:all .6s}#v14In .cd.on{opacity:1;transform:none}#v14In .cd b{display:block;font-size:15px}#v14In .cd small{font-size:12px;opacity:.75}
#v14In .roll{position:absolute;left:0;right:0;top:100%;z-index:2;text-align:center;will-change:transform}#v14In .roll h4{font-size:12px;letter-spacing:.4em;opacity:.65;margin:40px 0 14px;font-weight:700}#v14In .roll div{font-size:16px;line-height:2.1;font-weight:700}
#v14In .btns{position:absolute;left:0;right:0;bottom:calc(30px + var(--safe-b,0px));z-index:3;display:flex;gap:10px;justify-content:center;opacity:0;transition:opacity .8s}#v14In .btns.on{opacity:1}
#v14In .btns button{border:0;border-radius:999px;padding:13px 22px;font-weight:800;font-size:14px;color:#fff;background:rgba(255,255,255,.12)}#v14In .btns button.p{background:linear-gradient(135deg,#2e7bff,#7b3fe4)}
#v14In .skip{position:absolute;right:14px;top:calc(14px + var(--safe-t,0px));z-index:4;border:0;background:rgba(255,255,255,.1);color:#fff;border-radius:999px;padding:7px 12px;font-size:12px}
.v14-voice{display:inline-block;margin:5px;padding:8px 12px;border-radius:14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);font-size:13px;max-width:280px}.v14-voice small{display:block;font-size:10.5px;opacity:.6}
#hrUI{position:fixed;inset:0;z-index:9700;background:#071a10;touch-action:none;-webkit-user-select:none;user-select:none}#hrUI canvas{position:absolute;inset:0;width:100%;height:100%}
#hrUI .hd{position:absolute;left:0;right:0;top:0;padding:calc(10px + var(--safe-t,0px)) 12px 8px;display:flex;align-items:center;gap:8px;color:#fff;z-index:2}
#hrUI .hd button{border:0;background:rgba(0,0,0,.45);color:#fff;border-radius:12px;height:36px;padding:0 12px;font-weight:800}#hrUI .hd b{flex:1;font-size:15px}
#hrUI .ov{position:absolute;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:12px;background:rgba(0,0,0,.55);color:#fff;text-align:center;padding:20px}
#hrUI .ov button{border:0;border-radius:999px;padding:13px 26px;font-weight:800;font-size:15px;color:#fff;background:linear-gradient(135deg,#ff7a2e,#e63946)}#hrUI .ov .g{background:rgba(255,255,255,.15)}
.hr-rk{width:100%;max-width:320px;text-align:left;font-size:13px}.hr-rk div{display:flex;justify-content:space-between;padding:5px 2px;border-bottom:1px solid rgba(255,255,255,.12)}
.th-tower{display:flex;flex-direction:column-reverse;align-items:center;gap:2px;padding:10px 0 4px;max-height:46vh;overflow:auto}.th-b{width:min(78%,280px);border-radius:6px;padding:6px 10px;font-size:12px;color:#1a1a2e;text-align:left;box-shadow:inset 0 -3px 0 rgba(0,0,0,.15)}.th-b small{display:block;font-size:10px;opacity:.7}
.th-base{width:min(90%,320px);height:14px;border-radius:4px;background:linear-gradient(#8a7a5a,#5a4a32)}
#liveFab{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(86px + var(--safe-b,0px));z-index:60;border:0;border-radius:999px;padding:10px 18px;font-weight:900;color:#fff;background:linear-gradient(135deg,#ff3d6e,#7b3fe4);box-shadow:0 8px 24px rgba(255,61,110,.45);display:none;animation:lvPulse 1.6s infinite}#liveFab.on{display:block}
@keyframes lvPulse{50%{box-shadow:0 8px 34px rgba(255,61,110,.75)}}
#liveUI{position:fixed;inset:0;z-index:9750;background:radial-gradient(circle at 50% 0,#3a1c6e,#0a0618 70%);color:#fff;display:flex;flex-direction:column;padding:calc(12px + var(--safe-t,0px)) 16px calc(16px + var(--safe-b,0px))}
#liveUI .lh{display:flex;align-items:center;gap:8px}#liveUI .lh b{flex:1;font-size:16px;letter-spacing:.06em}#liveUI .lh button{border:0;background:rgba(255,255,255,.12);color:#fff;border-radius:12px;height:36px;padding:0 12px;font-weight:800}
#liveUI .lb{flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px;text-align:center}#liveUI .q{font-size:19px;font-weight:800;line-height:1.5}#liveUI .ch{display:flex;flex-direction:column;gap:9px}
#liveUI .ch button{border:2px solid rgba(255,255,255,.25);background:rgba(255,255,255,.08);color:#fff;border-radius:16px;padding:14px;font-size:16px;font-weight:800;position:relative;overflow:hidden}
#liveUI .ch button.me{border-color:#ffd23f}#liveUI .ch button.ok{background:rgba(61,220,151,.35);border-color:#3ddc97}#liveUI .ch button.ng{opacity:.55}#liveUI .ch button i{position:absolute;left:0;top:0;bottom:0;background:rgba(255,255,255,.12);font-style:normal}
#liveUI .tm{height:8px;border-radius:8px;background:rgba(255,255,255,.15);overflow:hidden}#liveUI .tm u{display:block;height:100%;background:linear-gradient(90deg,#ffd23f,#ff3d6e)}
#liveUI .big{font-size:44px;font-weight:900;letter-spacing:.05em}#liveUI .sub{font-size:13px;opacity:.8}
`;document.head.appendChild(st);

/* ---------- 開幕演出（1回だけ）＋エンドロール ---------- */
function stars(cv){const g=cv.getContext('2d');const W=cv.width=innerWidth*Math.min(2,devicePixelRatio||1),H=cv.height=innerHeight*Math.min(2,devicePixelRatio||1);const S=[...Array(260)].map(()=>({x:Math.random()*W,y:Math.random()*H,z:Math.random()*2+.3,t:Math.random()*6}));let on=true,warp=0;
  (function f(){if(!on)return;g.fillStyle='rgba(2,4,12,'+(warp?0.25:1)+')';g.fillRect(0,0,W,H);S.forEach(s=>{s.t+=.03;const a=.4+.6*Math.abs(Math.sin(s.t));if(warp){const dx=s.x-W/2,dy=s.y-H/2;s.x+=dx*.04*warp;s.y+=dy*.04*warp;if(Math.abs(dx)>W/2||Math.abs(dy)>H/2){s.x=W/2+(Math.random()-.5)*40;s.y=H/2+(Math.random()-.5)*40}}g.fillStyle='rgba(220,230,255,'+a+')';g.fillRect(s.x,s.y,s.z*(warp?2.5:1),s.z*(warp?2.5:1))});requestAnimationFrame(f)})();
  return {stop:()=>on=false,warp:v=>{warp=v;if(!v)S.forEach(s=>{s.x=Math.random()*W;s.y=Math.random()*H})}}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function intro(force){
  const inEarth=()=>!force&&typeof view!=='undefined'&&(view==='earth'||(view==='warp'&&warpDest==='earth'));
  if(!me||inEarth()||$('v14In'))return;
  try{if(!force&&localStorage.getItem('am_v140_intro'))return}catch(e){}
  const cr=await R('am_credits')||{};
  if(!me||inEarth()||$('v14In'))return;
  try{localStorage.setItem('am_v140_intro','1')}catch(e){}
  const el=document.createElement('div');el.id='v14In';el.innerHTML='<canvas></canvas><button class="skip">スキップ</button>';document.body.appendChild(el);const sky=stars(el.querySelector('canvas'));
  let skip=false;el.querySelector('.skip').onclick=()=>{skip=true;done()};
  const show=async(html,ms)=>{if(skip)return;const s=document.createElement('div');s.className='sl';s.innerHTML=html;el.appendChild(s);await wait(60);s.classList.add('on');await wait(ms);if(skip)return;s.classList.remove('on');await wait(900);s.remove()};
  try{bgm&&0}catch(e){}
  await show('<div class="k">ATSUMARU UPDATE</div><h1>史上最大の<br>アップデート</h1>',2600);
  if(!skip){sky.warp(1);await wait(1400);sky.warp(0)}
  await show('<div class="k">NEW WORLD</div><h1>地球が、<br>生まれた。</h1><p>実在の世界地図で、自分の国をつくろう。</p>',3200);
  if(!skip){const s=document.createElement('div');s.className='sl';s.innerHTML='<div class="cards">'+[['アツマル・アース','約2760の実在の州。人口・GDP・地形・資源は本物のデータ。建国・経済・戦争・貿易・同盟'],['アツマルLIVE','毎晩21時、全員で10問クイズ。賞金はみんなで山分け'],['ホームランダービー','10球勝負。タイミングよく離して、かっとばせ'],['ありがとうの塔','1日1回、ひとことを積み上げよう'],['申請なしでフレンドOK','設定ひとつで、すぐ友だちに']].map(c=>'<div class="cd"><b>'+c[0]+'</b><small>'+c[1]+'</small></div>').join('')+'</div>';el.appendChild(s);await wait(60);s.classList.add('on');const cs=s.querySelectorAll('.cd');for(const c of cs){await wait(420);c.classList.add('on')}await wait(2600);s.classList.remove('on');await wait(900);s.remove()}
  if(!skip&&cr.admin){const t=cr.stats||{};await show('<div class="k">TO THE CREATOR</div><h1 style="font-size:26px">翔次郎さんへ</h1><p>アツマルには '+(t.users||0)+' 人が集まりました。<br>ログイン '+(t.days||0).toLocaleString()+' 回・フレンドのつながり '+(t.friends||0)+' 本<br>メッセージ '+(t.msgs||0).toLocaleString()+' 通・走ったレース '+(t.races||0).toLocaleString()+' 回<br>遊ばれたゲーム '+(t.plays||0).toLocaleString()+' 回</p>',5200);
    const v=(cr.voices||[]).filter(x=>x.msg).slice(0,12);if(v.length)await show('<div class="k">VOICES</div><p style="margin-bottom:10px">みんなから届いた声</p><div>'+v.map(x=>'<span class="v14-voice">'+E(x.msg)+'<small>'+E(x.who||'')+'</small></span>').join('')+'</div>',5600)}
  if(!skip){const names=(cr.names||[]);const roll=document.createElement('div');roll.className='roll';roll.innerHTML='<h4>最初の市民たち</h4><div>'+(names.length?names.map(E).join('<br>'):'アツマルのみんな')+'</div><h4>つくった人</h4><div>翔次郎</div><h4>このアップデートを手伝った人</h4><div>Claude</div><h4 style="margin-top:60px">THANK YOU FOR PLAYING</h4>';el.appendChild(roll);
    const H=roll.offsetHeight+innerHeight;const dur=Math.min(26000,Math.max(9000,names.length*260+8000));const t0=performance.now();
    await new Promise(res=>{(function f(){if(skip)return res();const k=(performance.now()-t0)/dur;roll.style.transform='translateY('+(-k*H)+'px)';if(k<1)requestAnimationFrame(f);else res()})()})}
  done();
  function done(){if(!el.isConnected||el.querySelector('.btns'))return;el.querySelector('.skip').hidden=true;sky.stop();const b=document.createElement('div');b.className='btns on';b.innerHTML='<button class="p" id="v14Go">地球へ行く</button><button id="v14No">あとで</button>';el.appendChild(b);
    $('v14Go').onclick=()=>{el.remove();if(typeof goEarth==='function')goEarth()};$('v14No').onclick=()=>el.remove()}}
window.v140Intro=intro;

/* ---------- ホームランダービー（カットバセ！） ---------- */
const HR={fx:[],trail:[]};let hrBg=null;
function hrCss(){if($('hrCss'))return;const s=document.createElement('style');s.id='hrCss';s.textContent=`
#hrUI{position:fixed;inset:0;z-index:60;background:#050b1e;color:#fff;touch-action:none;-webkit-user-select:none;user-select:none;font-family:inherit}
#hrUI canvas{position:absolute;inset:0;width:100%;height:100%}
#hrUI .hd{position:absolute;left:0;right:0;top:0;padding:calc(10px + var(--safe-t,0px)) 12px 8px;display:flex;align-items:center;gap:10px;z-index:2;pointer-events:none}
#hrUI .hd button{pointer-events:auto;width:40px;height:40px;border-radius:13px;border:1px solid rgba(255,255,255,.2);background:rgba(10,16,36,.6);color:#fff;font-size:18px;font-family:inherit}
#hrUI .sc{margin-left:auto;text-align:right;text-shadow:0 2px 8px rgba(0,0,0,.6)}#hrUI .sc b{display:block;font-size:26px;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:.02em}#hrUI .sc small{font-size:11px;opacity:.8}
#hrUI .balls{display:flex;gap:4px;margin-top:4px;justify-content:flex-end}#hrUI .balls i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.22)}#hrUI .balls i.used{background:#9fb4c8}#hrUI .balls i.hr{background:#ffcf4a;box-shadow:0 0 6px #ffcf4a}#hrUI .balls i.cur{background:#fff;box-shadow:0 0 0 2px rgba(255,255,255,.4)}
#hrUI .ov{position:absolute;inset:0;z-index:3;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:24px;text-align:center;background:radial-gradient(circle at 50% 35%,rgba(10,20,50,.35),rgba(3,6,16,.86))}
#hrUI .ttl{font-size:38px;font-weight:900;letter-spacing:.06em;line-height:1;background:linear-gradient(180deg,#fff6c8,#ffcf4a 55%,#ff8a2a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 4px 14px rgba(255,170,40,.45));animation:hrIn .7s cubic-bezier(.2,.9,.25,1.2)}
#hrUI .sub{font-size:13px;letter-spacing:.4em;opacity:.85}
@keyframes hrIn{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
#hrUI .how{display:flex;gap:8px;justify-content:center;font-size:12px}#hrUI .how div{background:rgba(6,12,32,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:9px 6px 10px;width:100px;line-height:1.45;display:flex;flex-direction:column;align-items:center;gap:1px;white-space:nowrap;box-shadow:0 8px 20px rgba(0,0,0,.35)}#hrUI .how b{display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;font-size:14px;font-weight:900;margin-bottom:4px;color:#3a2600;background:linear-gradient(180deg,#ffe58a,#ffb833);box-shadow:0 0 12px rgba(255,190,60,.55)}
#hrUI .go{border:0;border-radius:18px;padding:15px 46px;font-size:18px;font-weight:900;color:#2a1600;background:linear-gradient(135deg,#fff3b0,#ffcf4a 45%,#ff8a2a);box-shadow:0 10px 30px rgba(255,160,40,.45);font-family:inherit;letter-spacing:.1em}
#hrUI .go2{border:1px solid rgba(255,255,255,.25);border-radius:14px;padding:11px 24px;font-size:14px;font-weight:800;color:#fff;background:rgba(255,255,255,.08);font-family:inherit}
#hrUI .hr-rank{width:min(320px,100%);background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:8px 12px;font-size:12.5px}#hrUI .hr-rank div{display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.06)}#hrUI .hr-rank div:last-child{border:0}#hrUI .hr-rank b{color:#ffcf4a}
#hrUI .big{font-size:58px;font-weight:900;letter-spacing:.02em;background:linear-gradient(180deg,#fff,#ffd36a);-webkit-background-clip:text;background-clip:text;color:transparent}
`;document.head.appendChild(s)}
function hrOpen(){hap&&hap(10);hrCss();if($('hrUI'))return;const u=document.createElement('div');u.id='hrUI';
  u.innerHTML='<canvas id="hrCv"></canvas><div class="hd"><button id="hrX" aria-label="もどる">←</button><div class="sc"><small>カットバセ！ ホームランダービー</small><b id="hrSc">0m</b><div class="balls" id="hrBalls"></div></div></div><div class="ov" id="hrOv"></div>';document.body.appendChild(u);
  $('hrX').onclick=()=>{HR.on=false;u.remove()};const cv=$('hrCv');const dpr=Math.min(2,devicePixelRatio||1);cv.width=innerWidth*dpr;cv.height=innerHeight*dpr;HR.g=cv.getContext('2d');HR.g.scale(dpr,dpr);HR.W=innerWidth;HR.H=innerHeight;HR.on=true;HR.fx=[];HR.trail=[];
  if(!hrBg){const im=new Image();im.onload=()=>{hrBg=im};im.src='img/hr_bg.webp'}
  HR.crowd=[...Array(260)].map((_,i)=>({x:Math.random(),y:Math.random(),c:['#e63946','#ffd23f','#2ec4ff','#ffffff','#ff9f1c','#9b5de5'][i%6],p:Math.random()*6}));
  HR.stars=[...Array(70)].map(()=>({x:Math.random(),y:Math.random()*.2,a:Math.random()}));
  cv.addEventListener('pointerdown',e=>{e.preventDefault();if(HR.state==='pitch'||HR.state==='wait'){HR.hold=performance.now();try{blip&&blip(300,.03,.02)}catch(_){}}});
  cv.addEventListener('pointerup',e=>{e.preventDefault();if(HR.hold&&(HR.state==='pitch'||HR.state==='wait'))swing();HR.hold=0});
  hrMenu();(function loop(){if(!HR.on)return;hrDraw();requestAnimationFrame(loop)})()}
function balls(){const b=$('hrBalls');if(!b)return;b.innerHTML=[...Array(10)].map((_,i)=>'<i class="'+(i<HR.log.length?(HR.log[i]==='hr'?'hr':'used'):i===HR.n-1&&HR.state!=='end'?'cur':'')+'"></i>').join('');const s=$('hrSc');if(s)s.textContent=Math.round(HR.score)+'m'}
async function hrMenu(){HR.state='menu';HR.log=[];HR.n=0;HR.score=0;balls();const best=+(localStorage.getItem('hr_best')||0);const ov=$('hrOv');ov.style.display='flex';
  ov.innerHTML='<div class="sub">カットバセ！</div><div class="ttl">HOME RUN<br>DERBY</div><div class="how"><div><b>1</b><span>おして</span><span>かまえる</span></div><div><b>2</b><span>来たら</span><span>はなす</span></div><div><b>3</b><span>10球の</span><span>合計きょり</span></div></div><div style="font-size:12px;opacity:.85">ジャストで打つほど遠くへ飛ぶ！ 3連続ホームランで2倍</div><div style="font-size:13px">自己ベスト <b style="color:#ffcf4a">'+best+'m</b></div><button class="go" id="hrGo">プレイボール</button><div class="hr-rank" id="hrRk"><div><span>ランキング読みこみ中…</span></div></div>';
  $('hrGo').onclick=()=>{hap&&hap(12);hrStart()};
  const rk=await R('game_ranking',{g:'hr'})||[];const el=$('hrRk');if(el)el.innerHTML=Array.isArray(rk)&&rk.length?rk.slice(0,8).map((r,i)=>'<div><span>'+(['🥇','🥈','🥉'][i]||(i+1)+'.')+' '+E(r.name||'')+'</span><b>'+(r.best||r.score||0)+'m</b></div>').join(''):'<div><span>まだ記録がないよ。一番乗りしよう</span></div>'}
function hrStart(){HR.n=0;HR.score=0;HR.hr=0;HR.combo=0;HR.log=[];HR.fx=[];$('hrOv').style.display='none';nextPitch()}
function nextPitch(){if(!HR.on||!$('hrUI'))return;if(HR.n>=10)return hrEnd();HR.n++;const r=Math.random();HR.type=r<.5?'fast':r<.78?'change':'curve';
  HR.T=HR.type==='fast'?560+Math.random()*120:HR.type==='change'?980+Math.random()*120:760+Math.random()*120;HR.kmh=Math.round(HR.type==='fast'?145+Math.random()*15:HR.type==='change'?118+Math.random()*12:128+Math.random()*12);
  HR.state='wait';HR.t0=performance.now()+1100+Math.random()*700;HR.res=null;HR.fly=null;HR.trail=[];balls()}
function swing(){const now=performance.now();HR.sw=now;if(HR.state!=='pitch'){HR.res={k:'miss',txt:'まだ早い！',sub:'ボールを見てから'};HR.combo=0;HR.log.push('miss');balls();setTimeout(nextPitch,1000);HR.state='after';return}
  const arrive=HR.t0+HR.T;const dt=now-arrive;const a=Math.abs(dt);const charge=Math.min(1,(now-(HR.hold||now))/600);let dist=0,k='foul',tag='';
  if(a<30){dist=125+Math.random()*25+charge*10;k='hr';tag='PERFECT'}else if(a<60){dist=104+Math.random()*24+charge*8;k='hr';tag='GREAT'}else if(a<100){dist=65+Math.random()*45+charge*8;k=dist>=100?'hr':'hit';tag='GOOD'}else if(a<150){dist=20+Math.random()*30;k='foul'}else{k='miss'}
  const late=dt>0;
  if(k==='hr'){HR.hr++;HR.combo++;let pts=dist;if(HR.combo>=3)pts*=2;HR.score+=pts;HR.res={k,txt:'HOME RUN!',tag,d:Math.round(dist),x:HR.combo>=3?'3連続 ×2':HR.combo===2?'2連続！':''};crack(true);hap&&hap([15,30,15])}
  else if(k==='hit'){HR.combo=0;HR.score+=dist*.5;HR.res={k,txt:'ヒット',tag,d:Math.round(dist),sub:late?'少し遅い':'少し早い'};crack(false);hap&&hap(10)}
  else{HR.combo=0;HR.res={k,txt:k==='foul'?'ファウル':'空振り',sub:late?'振り遅れ！ もう少し早く':'早すぎ！ もう少し待って'};if(k==='foul')crack(false)}
  HR.log.push(k);balls();
  HR.fly=k==='miss'?null:{t0:now,dist,dir:(late?1:-1)*Math.min(1,a/110)*0.55+(Math.random()-.5)*.25,slow:tag==='PERFECT'};
  if(k==='hr')HR.shake=now;HR.state='after';setTimeout(nextPitch,k==='hr'?(tag==='PERFECT'?3000:2500):1300)}
function crack(big){try{const A=window.AC||(window.AC=new(window.AudioContext||window.webkitAudioContext)());if(settings&&settings.sound===false)return;const t=A.currentTime;
  const o=A.createOscillator(),g=A.createGain();o.type='triangle';o.frequency.setValueAtTime(big?1900:1300,t);o.frequency.exponentialRampToValueAtTime(220,t+.06);g.gain.setValueAtTime(.35,t);g.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(g).connect(A.destination);o.start(t);o.stop(t+.14);
  const n=A.createBufferSource(),len=big?2.6:1,b=A.createBuffer(1,A.sampleRate*len,A.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++){const k=i/d.length;d[i]=(Math.random()*2-1)*(big?Math.min(1,k*6)*Math.pow(1-k,1.2):Math.pow(1-k,2))*.5}
  n.buffer=b;const f=A.createBiquadFilter();f.type='bandpass';f.frequency.value=big?900:1600;f.Q.value=.6;const g2=A.createGain();g2.gain.value=big?.22:.08;n.connect(f).connect(g2).connect(A.destination);n.start(t+.04)}catch(e){}}
function pop(){try{const A=window.AC;if(!A||(settings&&settings.sound===false))return;const t=A.currentTime;const o=A.createOscillator(),g=A.createGain();o.type='sine';o.frequency.setValueAtTime(120+Math.random()*60,t);o.frequency.exponentialRampToValueAtTime(40,t+.25);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(A.destination);o.start(t);o.stop(t+.32)}catch(e){}}
function firework(x,y){const cols=['#ffcf4a','#ff5a7a','#4ad8ff','#a8ff6a','#ffffff','#c48aff'];const c=cols[Math.floor(Math.random()*cols.length)];for(let i=0;i<46;i++){const a=i/46*6.283,s=1.6+Math.random()*2.4;HR.fx.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,c,life:1})}pop()}
async function hrEnd(){if(!HR.on)return;HR.state='end';balls();const sc=Math.round(HR.score);const best=+(localStorage.getItem('hr_best')||0);if(sc>best)localStorage.setItem('hr_best',sc);
  if(typeof subScore==='function')await subScore('hr',sc);else await R('submit_score',{g:'hr',score:sc});
  const ov=$('hrOv');ov.style.display='flex';ov.innerHTML='<div class="sub">GAME SET</div><div class="big">'+sc+'m</div><div style="font-size:15px">ホームラン <b style="color:#ffcf4a">'+HR.hr+'本</b>'+(sc>best?' ・ <b style="color:#7fffb0">自己ベスト更新！</b>':' ・ 自己ベスト '+best+'m')+'</div><div style="display:flex;gap:4px">'+HR.log.map(k=>'<i style="width:14px;height:14px;border-radius:50%;background:'+(k==='hr'?'#ffcf4a':k==='hit'?'#7fd4ff':'rgba(255,255,255,.2)')+'"></i>').join('')+'</div><button class="go" id="hrAg">もう一回</button><button class="go2" id="hrRk2">ランキングを見る</button>';
  $('hrAg').onclick=hrStart;$('hrRk2').onclick=hrMenu;if(sc>best&&window.confetti)confetti(140)}
function hrDraw(){const g=HR.g,W=HR.W,H=HR.H;if(!g)return;const now=performance.now();
  let sx=0,sy=0;if(HR.shake&&now-HR.shake<500){const k=1-(now-HR.shake)/500;sx=(Math.random()-.5)*14*k;sy=(Math.random()-.5)*10*k}g.save();g.translate(sx,sy);
  const hz=H*.36,plate={x:W/2,y:H*.80},mound={x:W/2,y:H*.565};
  if(hrBg){const r=Math.max(W/hrBg.width,H/hrBg.height);const iw=hrBg.width*r,ih=hrBg.height*r,oy=(H-ih)/2;g.drawImage(hrBg,(W-iw)/2,oy,iw,ih);mound.y=oy+ih*.563;HR.fl=HR.fl||[];if(Math.random()<.35)HR.fl.push({x:(W-iw)/2+Math.random()*iw,y:oy+ih*(.29+Math.random()*.18),t:now,s:2+Math.random()*3});HR.fl=HR.fl.filter(f=>now-f.t<180);g.globalCompositeOperation='lighter';HR.fl.forEach(f=>{const k=1-(now-f.t)/180,rg=g.createRadialGradient(f.x,f.y,0,f.x,f.y,f.s*4);rg.addColorStop(0,'rgba(255,255,255,'+(.9*k)+')');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(f.x-f.s*4,f.y-f.s*4,f.s*8,f.s*8)});g.globalCompositeOperation='source-over';const vg=g.createLinearGradient(0,0,0,H*.22);vg.addColorStop(0,'rgba(2,6,20,.55)');vg.addColorStop(1,'rgba(2,6,20,0)');g.fillStyle=vg;g.fillRect(0,0,W,H*.22)}
  else{// 夜空と星
    const sky=g.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#030818');sky.addColorStop(1,'#16295a');g.fillStyle=sky;g.fillRect(-20,-20,W+40,hz+20);
    HR.stars.forEach(s=>{g.fillStyle='rgba(255,255,255,'+(.3+.5*Math.abs(Math.sin(now/900+s.a*9)))+')';g.fillRect(s.x*W,s.y*H,1.4,1.4)});
    // 観客席
    const st=g.createLinearGradient(0,H*.18,0,hz);st.addColorStop(0,'#141b33');st.addColorStop(1,'#232c4c');g.fillStyle=st;g.beginPath();g.moveTo(-20,H*.24);g.quadraticCurveTo(W/2,H*.13,W+20,H*.24);g.lineTo(W+20,hz);g.lineTo(-20,hz);g.fill();
    HR.crowd.forEach(c=>{const x=c.x*W,yb=H*.24-(Math.sin(c.x*Math.PI))*H*.1;const y=yb+c.y*(hz-yb-6);const fl=Math.sin(now/120+c.p*30)>.985;g.fillStyle=fl?'#fff':c.c;g.globalAlpha=fl?1:.5;g.fillRect(x,y,fl?3:2.4,fl?3:2.4)});g.globalAlpha=1;
    // 照明
    [[.1,.06],[.9,.06]].forEach(([x])=>{const cx=W*x,cy=H*.07;g.fillStyle='#2a3350';g.fillRect(cx-1.5,cy,3,H*.12);for(let i=0;i<3;i++)for(let j=0;j<4;j++){g.fillStyle='rgba(255,255,235,.95)';g.fillRect(cx-14+j*7,cy-10+i*6,5,4)}
      const gr=g.createRadialGradient(cx,cy,0,cx,cy,W*.35);gr.addColorStop(0,'rgba(255,255,225,.45)');gr.addColorStop(.25,'rgba(255,255,225,.12)');gr.addColorStop(1,'rgba(255,255,225,0)');g.fillStyle=gr;g.fillRect(cx-W*.35,cy-W*.35,W*.7,W*.7)});
    // 外野フェンス
    g.fillStyle='#0d3b26';g.fillRect(-20,hz-6,W+40,10);g.fillStyle='#ffd23f';g.fillRect(-20,hz-6,W+40,1.6);g.font='800 9px sans-serif';g.textAlign='center';g.fillStyle='#ffe9a8';[['100',.12],['122',.5],['100',.88]].forEach(([t,x])=>g.fillText(t,W*x,hz+1));
    // 芝生（刈り目は消失点から広がる）
    const gr2=g.createLinearGradient(0,hz,0,H);gr2.addColorStop(0,'#1f6b33');gr2.addColorStop(1,'#2f9a45');g.fillStyle=gr2;g.fillRect(-20,hz+4,W+40,H-hz);
    for(let i=-6;i<7;i++){g.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.05)';g.beginPath();g.moveTo(W/2+i*W*.03,hz+4);g.lineTo(W/2+(i+1)*W*.03,hz+4);g.lineTo(W/2+(i+1)*W*.42,H);g.lineTo(W/2+i*W*.42,H);g.fill()}
    // 内野
    g.fillStyle='#b98a55';g.beginPath();g.moveTo(plate.x,H*.86);g.lineTo(W*.86,H*.63);g.quadraticCurveTo(W/2,H*.40,W*.14,H*.63);g.closePath();g.fill();
    g.fillStyle='#2b8a3e';g.beginPath();g.moveTo(plate.x,H*.80);g.lineTo(W*.72,H*.64);g.lineTo(W/2,H*.53);g.lineTo(W*.28,H*.64);g.closePath();g.fill();
    g.fillStyle='#c4935e';g.beginPath();g.ellipse(mound.x,mound.y,W*.07,H*.014,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(mound.x-5,mound.y-1,10,2);
    [[W*.72,H*.64],[W/2,H*.53],[W*.28,H*.64]].forEach(([x,y])=>{g.fillStyle='#fff';g.fillRect(x-4,y-2,8,4)});
    g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=1.4;g.beginPath();g.moveTo(plate.x,H*.86);g.lineTo(W*1.05,H*.55);g.moveTo(plate.x,H*.86);g.lineTo(-W*.05,H*.55);g.stroke();
    g.fillStyle='#c4935e';g.beginPath();g.ellipse(plate.x,H*.87,W*.25,H*.06,0,0,7);g.fill();
    g.fillStyle='#fff';g.beginPath();g.moveTo(plate.x-13,H*.855);g.lineTo(plate.x+13,H*.855);g.lineTo(plate.x+13,H*.865);g.lineTo(plate.x,H*.878);g.lineTo(plate.x-13,H*.865);g.fill();
    g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=1.5;g.strokeRect(plate.x-W*.2,H*.835,W*.13,H*.06);g.strokeRect(plate.x+W*.07,H*.835,W*.13,H*.06)}
  // ピッチャー（投げる前にふりかぶる）
  let wind=0;if(HR.state==='wait'){const k=1-(HR.t0-now)/700;wind=Math.max(0,Math.min(1,k))}
  const px=mound.x,py=mound.y;g.fillStyle='#e8edf5';g.beginPath();g.arc(px,py-24,5.5,0,7);g.fill();g.fillStyle='#1d3557';g.beginPath();g.arc(px,py-25.5,5.8,Math.PI,0);g.fill();g.fillStyle='#e8edf5';g.fillRect(px-5,py-18,10,13);g.fillStyle='#1d3557';g.fillRect(px-5,py-5,4,8);g.fillRect(px+1,py-5,4,8);
  g.strokeStyle='#e8edf5';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(px+4,py-15);const aa=-1.2-wind*2.2;g.lineTo(px+4+Math.cos(aa)*11,py-15+Math.sin(aa)*11);g.stroke();
  // ストライクゾーンと、タイミングの輪
  const zx=plate.x,zy=H*.715,zw=W*.15,zh=H*.085;
  if(HR.state==='pitch'||HR.state==='wait'){g.strokeStyle='rgba(255,255,255,.28)';g.lineWidth=1.5;g.setLineDash([4,4]);g.strokeRect(zx-zw/2,zy-zh/2,zw,zh);g.setLineDash([])}
  if(HR.state==='wait'&&now>=HR.t0)HR.state='pitch';
  if(HR.state==='pitch'){const k=Math.max(0,(now-HR.t0)/HR.T);
    if(HR.n<=3){const rr=zw*.55+(1-Math.min(1,k))*zw*1.4;g.strokeStyle='rgba(255,207,74,'+(k<1?.85:.2)+')';g.lineWidth=2.5;g.beginPath();g.arc(zx,zy,rr,0,7);g.stroke()}
    if(k>1.25){HR.state='after';HR.res={k:'miss',txt:'見のがし',sub:'ボールがゾーンに来たらスイング'};HR.combo=0;HR.log.push('miss');balls();setTimeout(nextPitch,1000)}
    const e=Math.pow(k,1.85);const cx=mound.x+(HR.type==='curve'?Math.sin(k*Math.PI)*W*.09:HR.type==='change'?Math.sin(k*Math.PI*.5)*W*.015:0)+(zx-mound.x)*e;const y=py-16+(zy-py+16)*e;const r=1.8+e*12;
    HR.trail.push({x:cx,y,r});if(HR.trail.length>7)HR.trail.shift();HR.trail.forEach((t,i)=>{g.fillStyle='rgba(255,255,255,'+(i/HR.trail.length*.18)+')';g.beginPath();g.arc(t.x,t.y,t.r*.9,0,7);g.fill()});
    g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(cx,py+(H*.86-py)*e+3,r,r*.32,0,0,7);g.fill();
    g.fillStyle='#fff';g.beginPath();g.arc(cx,y,r,0,7);g.fill();g.strokeStyle='#e63946';g.lineWidth=Math.max(.5,r*.13);g.beginPath();g.arc(cx-r*.42,y,r*.72,-.95+k*8,.95+k*8);g.stroke();
    if(k<.45){g.font='800 13px sans-serif';g.textAlign='center';g.fillStyle='rgba(255,255,255,.92)';g.fillText({fast:'ストレート',change:'チェンジアップ',curve:'カーブ'}[HR.type]+' '+HR.kmh+'km/h',W/2,H*.47)}}
  // バッター（キャッチャー側から見た背中）
  const bx=plate.x-W*.2,by=H*.9;const sw=HR.sw&&now-HR.sw<240?(now-HR.sw)/240:null;
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(bx+6,by+4,28,7,0,0,7);g.fill();
  g.fillStyle='#1d3557';g.fillRect(bx-12,by-34,10,36);g.fillRect(bx+3,by-34,10,36);g.fillStyle='#f0f3f8';g.beginPath();g.moveTo(bx-16,by-80);g.lineTo(bx+17,by-80);g.lineTo(bx+15,by-34);g.lineTo(bx-14,by-34);g.fill();
  g.fillStyle='#1d3557';g.font='900 16px sans-serif';g.textAlign='center';g.fillText('1',bx,by-52);
  g.fillStyle='#14234a';g.beginPath();g.arc(bx,by-92,13,0,7);g.fill();g.fillRect(bx-13,by-93,26,7);g.fillStyle='#22366e';g.beginPath();g.ellipse(bx+12,by-88,7,3,0,0,7);g.fill();
  const ang=sw!=null?(-2.5+sw*3.9):(HR.hold?-2.75:-2.25);g.save();g.translate(bx+10,by-70);g.rotate(ang);
  if(sw!=null){g.fillStyle='rgba(255,230,180,.18)';g.beginPath();g.moveTo(0,0);g.arc(0,0,74,-0.4,0.4);g.fill()}
  const bt=g.createLinearGradient(0,0,70,0);bt.addColorStop(0,'#6b4220');bt.addColorStop(.25,'#c48a4a');bt.addColorStop(1,'#e2b37a');g.fillStyle=bt;g.beginPath();g.moveTo(0,-2.4);g.lineTo(70,-4.2);g.arc(70,0,4.2,-Math.PI/2,Math.PI/2);g.lineTo(0,2.4);g.fill();g.restore();
  g.strokeStyle='#f0f3f8';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(bx-10,by-74);g.lineTo(bx+8,by-70);g.moveTo(bx+12,by-76);g.lineTo(bx+10,by-70);g.stroke();
  // 打球（スローモーションあり）
  if(HR.fly){const dur=HR.fly.slow?2400:1700;const k=Math.min(1,(now-HR.fly.t0)/dur);const d=HR.fly.dist;const tgtY=plate.y-(plate.y-hz)*Math.min(1.3,d/112);const x=plate.x+HR.fly.dir*W*.5*k;const y=plate.y-(plate.y-tgtY)*k-Math.sin(k*Math.PI)*H*.24*Math.min(1,d/100);const r=Math.max(1.2,8*(1-k*.85));
    HR.trail.push({x,y,r});if(HR.trail.length>14)HR.trail.shift();HR.trail.forEach((t,i)=>{g.fillStyle='rgba(255,240,200,'+(i/HR.trail.length*.35)+')';g.beginPath();g.arc(t.x,t.y,t.r,0,7);g.fill()});
    g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill();
    if(k<1){g.font='900 24px sans-serif';g.textAlign='center';g.lineWidth=5;g.strokeStyle='rgba(0,0,0,.45)';const t=Math.round(d*k)+'m';g.strokeText(t,x,y-16);g.fillStyle='#fff';g.fillText(t,x,y-16)}
    if(HR.res&&HR.res.k==='hr'&&k>.55&&!HR.fly.fw){HR.fly.fw=true;for(let i=0;i<5;i++)setTimeout(()=>firework(W*(.15+Math.random()*.7),H*(.06+Math.random()*.16)),i*260)}}
  // 花火
  HR.fx=HR.fx.filter(p=>p.life>0);HR.fx.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.985;p.life-=.012;g.globalAlpha=Math.max(0,p.life);g.fillStyle=p.c;g.fillRect(p.x,p.y,2.4,2.4)});g.globalAlpha=1;
  // 結果の文字
  if(HR.res&&HR.state==='after'){const age=Math.min(1,(now-(HR.sw||now))/260);const sc=HR.res.k==='hr'?.6+.4*Math.min(1,age*1.3)+.06*Math.sin(now/90):1;g.save();g.translate(W/2,H*.3);g.scale(sc,sc);g.textAlign='center';
    if(HR.res.tag){g.font='900 15px sans-serif';g.fillStyle=HR.res.tag==='PERFECT'?'#7fffb0':HR.res.tag==='GREAT'?'#7fd4ff':'#fff';g.fillText(HR.res.tag,0,-34)}
    g.font='900 '+(HR.res.k==='hr'?46:28)+'px sans-serif';g.lineWidth=7;g.strokeStyle='rgba(0,0,0,.55)';g.strokeText(HR.res.txt,0,0);
    if(HR.res.k==='hr'){const tg=g.createLinearGradient(0,-36,0,8);tg.addColorStop(0,'#fff6c8');tg.addColorStop(.6,'#ffcf4a');tg.addColorStop(1,'#ff8a2a');g.fillStyle=tg}else g.fillStyle='#fff';g.fillText(HR.res.txt,0,0);
    g.font='800 17px sans-serif';g.fillStyle='#fff';if(HR.res.d)g.fillText(HR.res.d+'m'+(HR.res.x?'  '+HR.res.x:''),0,30);if(HR.res.sub){g.font='700 13px sans-serif';g.fillStyle='rgba(255,255,255,.85)';g.fillText(HR.res.sub,0,HR.res.d?52:28)}g.restore()}
  if(HR.combo>=2&&HR.state!=='menu'&&HR.state!=='end'){g.font='900 13px sans-serif';g.textAlign='left';g.fillStyle='#ff9f4a';g.fillText(HR.combo+'連続ホームラン中'+(HR.combo===2?'・次も打てば×2':HR.combo>=3?'・×2':''),12,H*.97-18)}
  g.restore()}
window.hrOpen=hrOpen;

/* ---------- ありがとうの塔 ---------- */
const TCOL=['#ffd6e0','#ffe9a8','#c8f7c5','#c5e4ff','#e3d1ff','#ffd8b5','#d4f1f4','#fff3c4','#f8c8dc','#d0f0c0'];let towerImg=null;
function thCss(){if($('thCss'))return;const s=document.createElement('style');s.id='thCss';s.textContent=`
.th-hero{position:relative;height:190px;border-radius:20px;overflow:hidden;margin:2px 0 10px;background:linear-gradient(180deg,#1b1240,#3a2466 55%,#f2a0a8);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}
.th-hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 30%}
.th-hero .tw{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:54px;display:flex;flex-direction:column-reverse;align-items:center;gap:2px}
.th-hero .tw i{display:block;height:7px;border-radius:3px;background:linear-gradient(90deg,rgba(255,240,200,.5),rgba(255,214,140,.95),rgba(255,240,200,.5));box-shadow:0 0 10px rgba(255,200,120,.7);animation:thGlow 2.4s ease-in-out infinite alternate}
@keyframes thGlow{from{opacity:.7}to{opacity:1;filter:brightness(1.25)}}
.th-hero .info{position:absolute;left:12px;right:12px;bottom:10px;color:#fff;text-shadow:0 2px 8px rgba(0,0,0,.6)}.th-hero .info b{font-size:22px;font-weight:900}.th-hero .info small{display:block;font-size:11.5px;opacity:.92}
.th-prog{height:7px;border-radius:7px;background:rgba(255,255,255,.25);overflow:hidden;margin-top:6px}.th-prog u{display:block;height:100%;background:linear-gradient(90deg,#ffcf4a,#ff8ab0)}
.th-st{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:16px;background:linear-gradient(135deg,rgba(255,207,74,.16),rgba(255,138,176,.12));border:1px solid rgba(255,207,74,.35);margin-bottom:10px}
.th-st .n{font-size:26px;font-weight:900;color:#ffb84a;line-height:1;text-align:center;min-width:46px}.th-st .n small{display:block;font-size:10px;color:inherit;opacity:.8;font-weight:800}
.th-to{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}.th-to::-webkit-scrollbar{display:none}
.th-to button{flex:none;display:flex;align-items:center;gap:5px;padding:6px 10px 6px 6px;border-radius:999px;border:1px solid rgba(127,127,127,.3);background:transparent;color:inherit;font-size:12px;font-weight:700;font-family:inherit}.th-to button.on{background:#ff8a3d;border-color:#ff8a3d;color:#fff}
.th-to img,.th-to .av{width:22px;height:22px;border-radius:50%;object-fit:cover;background:rgba(127,127,127,.25);display:inline-flex;align-items:center;justify-content:center;font-size:12px}
.th-b2{position:relative;margin:0 auto;padding:9px 12px 9px 12px;border-radius:12px;color:#3a2a10;font-size:13px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.12);animation:thIn .35s both}
.th-b2 small{display:block;font-size:10.5px;opacity:.7;font-weight:600;margin-top:2px}.th-b2 .lk{position:absolute;right:6px;top:50%;transform:translateY(-50%);border:0;background:rgba(255,255,255,.65);border-radius:999px;padding:4px 8px;font-size:11.5px;font-weight:900;color:#e0446a;font-family:inherit}.th-b2 .lk.on{background:#ff6a8a;color:#fff}
.th-b2.gold{box-shadow:0 0 0 2px #ffcf4a,0 0 18px rgba(255,200,80,.6)}
@keyframes thIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
`;document.head.appendChild(s)}
async function thanksOpen(){hap&&hap();thCss();openSheet('thanks',{icon:'star',title:'ありがとうの塔',sub:'ありがとうを届けて、塔を光らせよう',color:'rgba(255,214,120,.15)'});$('shBody').innerHTML='<p class="muted" style="text-align:center;padding:24px">読みこみ中…</p>';
  if(!towerImg){const im=new Image();im.onload=()=>{towerImg=im.src;const h=document.querySelector('.th-hero');if(h&&!h.querySelector('img'))h.insertAdjacentHTML('afterbegin','<img src="'+im.src+'" alt="">')};im.src='img/tower.webp'}
  const d=await R('thanks_list');if(!d){$('shBody').innerHTML='<p class="muted" style="text-align:center;padding:24px">まだ準備中だよ</p>';return}let col=Math.floor(Math.random()*10),amt=0,to=null;
  const friends=(typeof FR!=='undefined'&&Array.isArray(FR)?FR:[]).filter(f=>f.status==='accepted').slice(0,20);
  const av=a=>a&&/^https?:|^data:/.test(a)?'<img src="'+E(a)+'" alt="">':'<span class="av">'+(a&&!/^av:/.test(a)?E(a):'🙂')+'</span>';
  const draw=()=>{const B=d.blocks||[];const next=Math.ceil((d.n+1)/50)*50;const left=next-d.n;const st=d.streak||0;const s2=Math.min(7,(d.today?st:st+1)||1);
    const floors=Math.min(26,Math.max(3,Math.round(d.n/6)));
    let h='<div class="th-hero">'+(towerImg?'<img src="'+towerImg+'" alt="">':'')+(towerImg?'':'<div class="tw">'+[...Array(floors)].map((_,i)=>'<i style="width:'+(54-i*1.3)+'px;animation-delay:'+(i*.08)+'s"></i>').join('')+'</div>')+
      '<div class="info"><b>'+d.n.toLocaleString()+'個の「ありがとう」</b><small>'+d.people+'人 ・ 寄付 '+yen(d.amt)+' ・ あと'+left+'個で塔が光る（光らせた人に1000万円）</small><div class="th-prog"><u style="width:'+((50-left)/50*100)+'%"></u></div></div></div>'+
      '<div class="th-st"><div class="n">'+st+'<small>日連続</small></div><div style="flex:1;font-size:12.5px;line-height:1.6">'+(d.today?'きょうはもう積んだよ。明日も積むと <b>'+yen(Math.min(7,st+1)*1e6)+'</b>':'きょう積むと <b>'+yen(s2*1e6)+'</b> もらえる（'+s2+'日連続・最大7日で700万円）')+'<br><span style="opacity:.8">地球に国があれば 勲章+2・安定度+3 ／ 届けた相手にも100万円</span></div></div>';
    if(!d.today){h+='<div class="card" style="margin-bottom:10px"><div style="font-size:12px;font-weight:800;opacity:.8;margin-bottom:6px">だれに届ける？</div><div class="th-to"><button data-to="" class="'+(to?'':'on')+'"><span class="av">🌍</span>みんなへ</button>'+friends.map(f=>'<button data-to="'+E(f.id)+'" class="'+(to===f.id?'on':'')+'">'+av(f.avatar)+E(f.name||'')+'</button>').join('')+'</div>'+
      '<input id="thMsg" maxlength="40" placeholder="'+(to?'ありがとうのひとこと':'ひとこと（例：アツマルありがとう！）')+'" style="width:100%;box-sizing:border-box;padding:11px;border-radius:12px;border:1px solid rgba(127,127,127,.3);background:rgba(127,127,127,.08);color:inherit;font-size:16px;margin-top:8px">'+
      '<div style="display:flex;gap:6px;margin:8px 0;flex-wrap:wrap">'+TCOL.map((c,i)=>'<button data-tc="'+i+'" style="width:26px;height:26px;border-radius:50%;border:2px solid '+(i===col?'#ff8a3d':'rgba(127,127,127,.3)')+';background:'+c+'"></button>').join('')+'</div>'+
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">'+[0,1e6,1e7,1e8].map(v=>'<button data-ta="'+v+'" style="padding:6px 10px;border-radius:999px;border:1px solid rgba(127,127,127,.3);background:'+(amt===v?'#ff8a3d':'transparent')+';color:'+(amt===v?'#fff':'inherit')+';font-family:inherit">'+(v?yen(v)+'寄付':'寄付なし')+'</button>').join('')+'</div><button class="cta" id="thGo" style="width:100%">塔に積む（'+yen(s2*1e6)+'もらえる）</button></div>'}
    h+='<div style="display:flex;flex-direction:column;gap:6px;align-items:center;padding:4px 0 10px">'+B.slice(0,80).map(b=>'<div class="th-b2'+(b.n%50===0?' gold':'')+'" style="background:'+TCOL[b.color%10]+';width:min('+(84-((b.id*7)%14))+'%,320px)">'+E(b.msg)+'<small>'+E(b.name||'')+(b.to_name?' → '+E(b.to_name)+'へ':'')+(b.amt?' ・ '+yen(b.amt)+'寄付':'')+(b.n%50===0?' ・ 塔を光らせた！':'')+'</small><button class="lk'+(b.liked?' on':'')+'" data-lk="'+b.id+'">♥ '+(b.likes||0)+'</button></div>').join('')+'</div>';
    if((d.donors||[]).length)h+='<div class="card"><div style="font-size:12px;font-weight:800;opacity:.8;margin-bottom:6px">塔をささえる人（寄付）</div>'+d.donors.map((x,i)=>'<div style="display:flex;justify-content:space-between;font-size:13px;padding:3px 0"><span>'+(i+1)+'. '+E(x.name||'')+'</span><b>'+yen(x.amt)+'</b></div>').join('')+'</div>';
    $('shBody').innerHTML=h;const sb2=$('shBody');const keep=()=>{const m=$('thMsg');return m?m.value:''};
    sb2.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{const m=keep();to=b.dataset.to||null;draw();if($('thMsg'))$('thMsg').value=m});
    sb2.querySelectorAll('[data-tc]').forEach(b=>b.onclick=()=>{const m=keep();col=+b.dataset.tc;draw();if($('thMsg'))$('thMsg').value=m});sb2.querySelectorAll('[data-ta]').forEach(b=>b.onclick=()=>{const m=keep();amt=+b.dataset.ta;draw();if($('thMsg'))$('thMsg').value=m});
    sb2.querySelectorAll('[data-lk]').forEach(b=>b.onclick=async()=>{const id=+b.dataset.lk;const bl=B.find(x=>x.id===id);if(!bl||bl.liked)return;hap&&hap(8);bl.liked=true;bl.likes=(bl.likes||0)+1;b.classList.add('on');b.textContent='♥ '+bl.likes;const r=await R('thanks_like',{p_id:id});if(!r||!r.ok){toast((r&&r.msg)||'押せなかった');bl.liked=false;bl.likes--;b.classList.remove('on');b.textContent='♥ '+bl.likes}});
    const go=$('thGo');if(go)go.onclick=async()=>{const m=$('thMsg').value.trim();if(!m){toast('ひとこと書いてね');return}go.disabled=true;const r=await R('thanks_add',{p_msg:m,p_amt:amt,p_color:col,p_to:to});
      if(r&&r.ok){toast('積んだ！ '+r.n+'個目 ・ '+yen((r.rw||0)+(r.bonus||0))+'もらった'+(r.bonus?'（塔を光らせた！）':''));window.confetti&&confetti(r.bonus?200:60);hap&&hap(12);Object.assign(d,await R('thanks_list')||{});draw()}else{toast((r&&r.msg)||'できなかった');go.disabled=false}}};draw()}
window.thanksOpen=thanksOpen;

/* ---------- アツマルLIVE ---------- */
const LV={};
function liveWin(){const n=new Date();const j=new Date(n.getTime()+(9*60+n.getTimezoneOffset())*60000);const m=j.getHours()*60+j.getMinutes();return m>=20*60+50&&m<21*60+6}
setInterval(()=>{const f=$('liveFab')||(()=>{const b=document.createElement('button');b.id='liveFab';b.onclick=liveOpen;document.body.appendChild(b);return b})();const on=!!me&&liveWin()&&!$('liveUI')&&typeof view!=='undefined'&&(view==='system'||view==='galaxy');
  f.classList.toggle('on',on);if(on){const n=new Date();const j=new Date(n.getTime()+(9*60+n.getTimezoneOffset())*60000);const left=(21*60-(j.getHours()*60+j.getMinutes()))*60-j.getSeconds();f.textContent=left>0?'アツマルLIVE あと'+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'アツマルLIVE 開催中！ 参加する'}},1000);
async function liveOpen(){hap&&hap(10);if($('liveUI'))return;const u=document.createElement('div');u.id='liveUI';u.innerHTML='<div class="lh"><b>アツマルLIVE</b><span id="lvP" style="font-size:12px;opacity:.8"></span><button id="lvX">とじる</button></div><div class="lb" id="lvB"><div class="sub">読みこみ中…</div></div>';document.body.appendChild(u);
  $('lvX').onclick=()=>{clearInterval(LV.t);u.remove()};LV.ans={};LV.off=0;await liveTick();LV.t=setInterval(liveTick,1000)}
async function liveTick(){const s=await R('live_state');if(!s||!$('liveUI'))return;LV.s=s;LV.off=new Date(s.now).getTime()-Date.now();(s.mine||[]).forEach(m=>LV.ans[m.qi]=m);liveDraw()}
function liveDraw(){const s=LV.s;const b=$('lvB');if(!b)return;const el=(Date.now()+LV.off-new Date(s.start).getTime())/1000;$('lvP').textContent=s.players+'人参加 ・ 賞金 '+yen(s.pool)+(s.gameday?'（月火は2倍）':'');
  if(el<0){const l=Math.ceil(-el);b.innerHTML='<div class="sub">今夜21:00スタート・10問・3択・10秒</div><div class="big">'+(l>3600?Math.floor(l/3600)+'時間'+Math.floor(l%3600/60)+'分':Math.floor(l/60)+':'+String(l%60).padStart(2,'0'))+'</div><div class="sub">正解数が多い人ほど賞金が多い。全員に参加賞あり</div>'+(s.rsv?'<div class="sub">参加予約ずみ（開始5分前に通知）</div>':'<button class="cta" id="lvR">参加予約（5分前に通知）</button>');const r=$('lvR');if(r)r.onclick=async()=>{await R('live_reserve');toast('予約した！');s.rsv=true;liveDraw()};return}
  if(el>=170){const res=s.result;b.innerHTML='<div class="big" style="font-size:30px">結果発表</div>'+(res&&res.top?(res.top.length?'<div class="hr-rk" style="margin:0 auto">'+res.top.map(r=>'<div><span>'+r.rank+'. '+E(r.name)+'（'+r.c+'問）</span><b>'+yen(r.pay)+'</b></div>').join('')+'</div>':'<div class="sub">正解者なし。賞金は次回に持ちこし！</div>'):'<div class="sub">集計中…（数分で通知がとどくよ）</div>')+'<div class="sub">また明日21時に！</div>';return}
  const qi=Math.min(9,Math.floor(el/16)),t=el-qi*16;const q=(s.qs||[]).find(x=>x.i===qi);if(!q){b.innerHTML='<div class="sub">つぎの問題…</div>';return}
  const my=LV.ans[qi];const open=t<10;const st=q.st;const tot=st?st.reduce((a,c)=>a+c,0)||1:1;
  b.innerHTML='<div class="sub">第'+(qi+1)+'問 / 10</div><div class="q">'+E(q.q)+'</div><div class="tm"><u style="width:'+(open?(1-t/10)*100:0)+'%"></u></div><div class="ch">'+q.c.map((c,i)=>{let cls='';if(my&&my.c===i)cls+=' me';if(q.a!=null){cls+=q.a===i?' ok':' ng'}return '<button data-c="'+i+'" class="'+cls+'"'+(open&&!my?'':' disabled')+'>'+(st?'<i style="width:'+Math.round(st[i]/tot*100)+'%"></i>':'')+'<span style="position:relative">'+E(c)+(st?'（'+st[i]+'人）':'')+'</span></button>'}).join('')+'</div>'+
    '<div class="sub">'+(open?(my?'回答した！ 結果を待とう':'のこり '+Math.ceil(10-t)+'秒'):(q.a!=null?(my?(my.c===q.a?'正解！':'ざんねん…'):'時間切れ'):''))+'</div>';
  b.querySelectorAll('[data-c]').forEach(x=>x.onclick=async()=>{const c=+x.dataset.c;LV.ans[qi]={qi,c};hap&&hap(8);liveDraw();const r=await R('live_answer',{p_qi:qi,p_c:c});if(!r||!r.ok){toast((r&&r.msg)||'まにあわなかった');delete LV.ans[qi];liveDraw()}})}
window.liveOpen=liveOpen;

/* ---------- ホームのカードに入口を足す・設定・起動時 ---------- */
const _gm=window.growMount;
if(typeof _gm==='function'){window.growMount=async function(where){await _gm(where);const el=where==='bz'?$('bzGrow'):$('growPlay');if(!el)return;const c=el.querySelector('.gw-card');if(!c||c.querySelector('.v14-row'))return;
  const rows=[['earth','アツマル・アース（地球）','本物の地球で自分の国をつくって、世界一をめざす','行く'],['live','アツマルLIVE（毎晩21時）','10問クイズで賞金を山分け','ひらく'],['th','ありがとうの塔','ありがとうを届けて毎日お礼（連続で最大700万円）','積む']];
  const box=document.createElement('div');box.className='v14-row';box.style.cssText='display:flex;flex-direction:column;gap:8px';box.innerHTML=rows.map(r=>'<button class="gw-row" data-v14="'+r[0]+'" style="'+(r[0]==='earth'?'border-color:rgba(120,190,255,.6);background:linear-gradient(135deg,rgba(46,123,255,.22),rgba(30,160,120,.12))':'')+'"><div><b>'+(r[0]==='earth'?'<em style="font-style:normal;font-size:9px;font-weight:900;background:linear-gradient(135deg,#2ec4ff,#7b3fe4);color:#fff;border-radius:6px;padding:2px 5px;margin-right:4px">NEW</em>':'')+r[1]+'</b><span>'+r[2]+'</span></div><em class="gw-go sm">'+r[3]+'</em></button>').join('');
  c.prepend(box);box.querySelectorAll('[data-v14]').forEach(b=>b.onclick=()=>{const k=b.dataset.v14;if(k==='earth'&&typeof goEarth==='function')goEarth();else if(k==='live')liveOpen();else if(k==='hr')hrOpen();else if(k==='th')thanksOpen()})}}
// 設定：申請なしでフレンドOK
document.addEventListener('click',()=>{},true);
setInterval(()=>{const mb=$('meBody');if(!mb||mb.querySelector('#v14Auto')||!me)return;const anchor=mb.querySelector('#rowPush');if(!anchor)return;const row=document.createElement('button');row.className='row';row.id='v14Auto';
  const on=!!(me.auto_friend);row.innerHTML='<span class="ri">申請なしでフレンドOK<small class="rs">オンにすると、申請がきたらすぐフレンドになる</small></span><span class="sw'+(on?' on':'')+'" id="v14AutoV" role="switch" aria-checked="'+on+'" style="flex:none;margin-left:10px"><i></i></span>';anchor.after(row);
  row.onclick=async()=>{const v=!(me.auto_friend);const r=await R('set_auto_friend',{p:v});if(r&&r.ok){me.auto_friend=v;{const sv=$('v14AutoV');if(sv){sv.classList.toggle('on',v);sv.setAttribute('aria-checked',v)}}toast(v?'申請なしでフレンドになれるようにした':'申請制にもどした')}else toast('いまは設定できないよ')}},1500);
// 起動時：開幕演出／?live=1
setTimeout(()=>{try{if(/[?&]live=1/.test(location.search)&&me)liveOpen();else intro(false)}catch(e){}},4500);
})();
