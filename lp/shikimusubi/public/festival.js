'use strict';
(()=>{
const $=id=>document.getElementById(id);
const stage=$('stage'),canvas=$('action'),ctx=canvas.getContext('2d');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const keys=['spring','summer','autumn','winter'], jp='春夏秋冬';
const entries=[
 ['こいのぼり飛行','タップで上昇、風に乗って門をくぐろう','提灯と竹の間を飛ぼう','門をくぐると10点、桜は5点。\n桜を3つ集めると、一度だけ守ってくれる。','タップで飛び立つ',[72,76,79,81]],
 ['宵の金魚すくい','金魚を輪に入れて、指を離そう','指を動かして、離してすくう','40秒、ポイは3枚。空振りと長押しに注意。\n金の魚は50点。まとめてすくうと得点倍増！','最初の金魚をタップしよう',[69,74,76,83]],
 ['もみじ一閃','舞い上がる紅葉を、ひと筆で斬ろう','指で紅葉を斬ろう','30秒、ひと筆で斬るほど高得点。\n金の葉は30点。×のイガ栗は20点減点。','画面をなぞってはじめる',[64,67,71,74]],
 ['雪玉まとあて','雪玉を引いて、動く雪だるまを狙おう','雪玉を下へ引き、離して投げる','40秒、引いた逆に飛ぶよ。強く引くと遠くへ。\n連続命中で加点。金うさぎは得点3倍！','狙う場所をタップしてもOK',[74,78,81,88]]
];
const goals=[50,240,300,300];
function hasSeal(i){return (saved[keys[i]]||0)>=goals[i]}
function stampSummary(){
 const total=keys.filter((k,i)=>hasSeal(i)).length;
 $('seals').innerHTML=icons.map((art,i)=>'<span class="'+(hasSeal(i)?'earned':'waiting')+'" aria-label="'+jp[i]+(hasSeal(i)?'の印を獲得':'の印は未獲得')+'">'+art+'</span>').join('');
 $('earned').textContent=total===4?'四季の印、すべてそろいました！':hasSeal(index)?'四季の印　'+total+' / 4':score>=goals[index]?'今回の目標に到達':jp[index]+'の印まであと'+fmt(goals[index]-Math.max(score,saved[keys[index]]||0))+'点';
}
const storeKey='shiki-festival-1';
let saved={};
try{saved=JSON.parse(localStorage.getItem(storeKey))||{}}catch{}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(saved))}catch{}}
let index=Math.max(0,keys.indexOf(saved.season)),game,mode='menu',pointer=null,touchStart,
    audio,mix,frame,previous=0,logicalH,rect,score=0,pausedFrom,resizeTimer;
const fmt=n=>n.toLocaleString('ja-JP');
function unlock(){
 if(!saved.sound)return;
 try{
  if(!audio){
   const AC=window.AudioContext||window.webkitAudioContext;
   audio=new AC();mix=audio.createGain();mix.gain.value=.78;mix.connect(audio.destination);
  }
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }catch{}
}
function tone(midi,duration=.12,vol=.05,wave='sine',delay=0){
 if(!audio||!mix||!saved.sound||document.hidden)return;
 const start=audio.currentTime+delay,osc=audio.createOscillator(),g=audio.createGain();
 osc.type=wave;osc.frequency.value=440*Math.pow(2,(midi-69)/12);
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol,start+.008);
 g.gain.exponentialRampToValueAtTime(.0001,start+duration+.02);
 osc.connect(g).connect(mix);osc.start(start);osc.stop(start+duration+.04);
}
function jingle(full=false){
 entries[index][5].slice(0,full?4:2).forEach((note,i)=>{
  tone(note,.61,.055,'sine',i*.1);tone(note-12,.23,.02,'triangle',i*.1);
 });
}
function soundLabel(){
 $('sound').setAttribute('aria-label',saved.sound?'音をオフ':'音をオン');
 $('sound').innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9h4l6-5v16l-6-5H2Z '+(saved.sound?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>';
}
$('sound').onclick=()=>{
 saved.sound=!saved.sound;save();soundLabel();unlock();
 if(mix)mix.gain.value=saved.sound ? .78 : 0;
 if(saved.sound)jingle(true);
};
// 鯉は初期状態で動かす。旧版のオン設定とは別に、明示的な停止だけを記録する。
const windOn=()=>!reduce||saved.stillKoi!==true;
function windControls(){
 const offer=reduce&&index===0;
 $('description').hidden=offer;
 for(const id of ['windMenu','wind']){
  const button=$(id);
  button.hidden=!offer||(id==='wind'?mode!=='ready':mode!=='menu');
  if(button.hidden)continue;
  button.setAttribute('aria-pressed',String(windOn()));
  button.innerHTML='<svg viewBox="0 0 28 22" aria-hidden="true"><path d="M2 7h12a3 3 0 1 0-3-3M1 11h21a3 3 0 1 0-3-3M4 15h12a3 3 0 1 1-3 3"/></svg>'+(windOn()?'鯉の動きを抑える':'鯉のぼりを動かす');
 }
}
$('windMenu').onclick=$('wind').onclick=()=>{
 if(index!==0||!reduce||!['menu','ready'].includes(mode))return;
 saved.stillKoi=windOn();save();windControls();spawn(mode==='menu');
};
function setMode(to){
 mode=stage.dataset.mode=to;windControls();
 document.body.classList.toggle('playing',mode!=='menu');
 $('menu').hidden=mode!=='menu';
 $('flow').hidden=true;
 $('other').hidden=mode!=='pause';
 $('journey').hidden=mode!=='passage';
 $('play').hidden=!['ready','run'].includes(to);
 $('guide').hidden=to!=='ready';
 $('seals').hidden=$('earned').hidden=to!=='result';
 $('overlay').hidden=to!=='pause'&&to!=='result';
}
function points(n){score=n;$('score').textContent=fmt(n)}
function cancelInput(){game?.cancel?.();pointer=null;touchStart=null}
let scenery;
function render(){
 ctx.clearRect(0,0,390,logicalH);
 scenery?.draw(ctx,mode==='menu');
 ctx.save();
 if(mode==='menu'&&index===0){
  const cy=logicalH*.425;
  ctx.translate(195,cy);ctx.scale(.94,.94);ctx.translate(-195,-cy);
 }
 game.draw(ctx);ctx.restore();
}
function live(){
 return !document.hidden&&(mode==='passage'||(mode==='result'&&route)||mode==='run'||(!reduce||(index===0&&windOn()))&&(mode==='menu'||mode==='ready'));
}
function schedule(){
 if(live()&&!frame)frame=requestAnimationFrame(tick);
}
function stop(){
 cancelAnimationFrame(frame);frame=0;previous=0;
}
function tick(now){
 frame=0;
 if(!live())return;
 let dt=previous?Math.min(.099,Math.max(0,(now-previous)/1000)):0;
 previous=now;
 if(mode==='passage'||mode==='result'){
  travel(dt);schedule();return;
 }
 // A separate pose clock keeps the ready screen alive without starting the game.
 while(dt>0&&mode!=='result'&&live()){
  const step=Math.min(.033,dt);
  scenery?.advance(step);
  if(mode==='ready')game.idle?.(step);else game.update(step);
  dt-=step;
 }
 render();schedule();
}
function refresh(){
 stop();if(mode==='passage')paintTime();else render();schedule();
}
function launch(){
 setMode('run');previous=performance.now();schedule();
}
function size(newGame){
 rect=canvas.getBoundingClientRect();
 const dpr=Math.min(devicePixelRatio||1,2.25);
 if(newGame)logicalH=Math.min(890,Math.max(600,Math.round(rect.height/rect.width*390)));
 canvas.width=Math.round(rect.width*dpr);canvas.height=Math.round(rect.height*dpr);
 ctx.setTransform(canvas.width/390,0,0,canvas.height/logicalH,0,0);
}
function spawn(preview){
 size(true);
 scenery=reduce?null:window.Festival.scenery(index,logicalH);
 game=window.Festival[keys[index]]({w:390,h:logicalH,reduce,preview,koiWind:windOn(),
  tone,score:points,status:s=>$('status').textContent=s,end:finish,
  vibrate:ms=>{if(!reduce&&saved.sound&&navigator.vibrate&&navigator.userActivation?.hasBeenActive)navigator.vibrate(ms)}
 });
 refresh();
}
function select(n,announce=true,enter=false){
 route=null;
 const direction=Math.sign(n-index);
 cancelInput();index=(n+4)%4;setMode('menu');
 const key=keys[index];stage.dataset.season=key;
 saved.season=key;if(announce)save();
 document.body.style.setProperty('--wide','url('+(index<2?'winds':'frost')+'.webp)');
 document.body.style.setProperty('--side',index%2?'right':'left');
 [...$('scene').children].forEach((el,i)=>el.classList.toggle('active',index===i));
 [...$('seasons').children].forEach((el,i)=>{el.setAttribute('aria-pressed',i===index);el.classList.toggle('earned',hasSeal(i));el.setAttribute('aria-label',jp[i]+'の'+entries[i][0]+'、'+(hasSeal(i)?'印を獲得済み':goals[i]+'点で印を獲得'))});
 $('name').textContent=entries[index][0];
 const record=saved[key]!=null?'最高 '+fmt(saved[key])+'点':'';
 $('record').textContent=record+(record?'　':'')+(hasSeal(index)?jp[index]+'の印 獲得済み':goals[index]+'点で'+jp[index]+'の印');
 $('description').textContent=entries[index][1];
 canvas.setAttribute('aria-label',entries[index][0]+'　左右にスワイプで季節を選択');
 if(announce){
  unlock();jingle();
  if(!reduce){
   canvas.getAnimations?.().forEach(a=>a.cancel());
   canvas.animate([{opacity:0,transform:'translate('+direction*28+'px, 6px)'},{opacity:1,transform:'none'}],{duration:390,easing:'cubic-bezier(.15,.64,.24,1)'});
   $('name').animate([{opacity:0},{opacity:1}],{duration:410});
  }
 }
 if(enter)ready();else spawn(true);
}
[...jp].forEach((s,i)=>{
 const button=document.createElement('button');
 button.innerHTML=icons[i]+s;button.setAttribute('aria-label',s+'　'+entries[i][0]);
 button.onclick=()=>select(i);$('seasons').append(button);
});

function ready(){
 route=null;
 unlock();cancelInput();canvas.getAnimations?.().forEach(a=>a.cancel());setMode('ready');points(0);
 const [,desc,task,hint,gesture]=entries[index];
 $('task').textContent=task;$('hint').textContent=hint;$('gesture').textContent=gesture;
 canvas.setAttribute('aria-label',desc);window.scrollTo(0,0);
 spawn(false);jingle(true);
}
$('start').onclick=ready;
function pause(){
 if(mode!=='run'&&mode!=='ready')return;
 stop();pausedFrom=mode;cancelInput();setMode('pause');
 $('badge').innerHTML=icons[index];$('outcome').textContent='一時停止';
 $('heading').textContent=entries[index][0];
 $('detail').textContent=entries[index][3];$('best').textContent=fmt(score)+' 点';stampSummary();
 $('continue').textContent='つづける';$('other').textContent='最初から';
}
function resume(){
 unlock();setMode(pausedFrom);refresh();
}
$('pause').onclick=pause;
// Advance on visible frames only. No timers survive a replay, a menu exit or a page hide.
let route=null;
const passage=$('passage'),film=passage.getContext('2d',{alpha:false});
function paintTime(){
 const dpr=Math.min(window.devicePixelRatio||1,2,550/rect.width);
 const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
 if(passage.width!==w||passage.height!==h){passage.width=w;passage.height=h}
 const p=reduce?1:Math.min(1,route.elapsed/3.5);
 film.setTransform(w/390,0,0,h/logicalH,0,0);
 film.save();route.draw(film,390,logicalH,p);film.restore();
}
function arrive(){
 if(mode!=='passage')return;
 const {to,manual,draw:routeArt}=route;
 if(!manual)saved.tour=(saved.tour||0)|(1<<index);
 const layer=$('journey');
 layer.getAnimations().forEach(a=>a.cancel());
 select(to,false,!manual);save();
 if(manual)jingle();
 if(!reduce&&routeArt){
  // Dissolve the last frame over the new scene without forwarding the skip tap.
  layer.hidden=false;layer.classList.add('leaving');
  const fade=layer.animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards'});
  fade.onfinish=()=>{if(mode!=='passage'){layer.hidden=true;layer.classList.remove('leaving')}fade.cancel()};
 }
}
function enterPassage(){
 stop();cancelInput();
 route.elapsed=0;route.note=0;
 const layer=$('journey');
 layer.getAnimations().forEach(a=>a.cancel());
 layer.classList.remove('leaving');
 setMode('passage');
 $('arrival').textContent=jp[route.to]+'　'+entries[route.to][0];
 if(!window.Festival.almanac){arrive();return}
 route.draw=window.Festival.almanac(index,route.to);
 if(!reduce)layer.animate([{opacity:0},{opacity:1}],{duration:300});
 paintTime();schedule();
}
function swipe(n){
 if(reduce){select(n);return}
 route={to:(n+4)%4,manual:true};
 enterPassage();
}
function travel(dt){
 if(!route)return;
 route.elapsed+=dt;
 if(mode==='result'){
  const q=Math.min(1,route.elapsed/3.6);
  if(!reduce)$('flow').style.setProperty('--progress',q);
  if(q<1)return;
  enterPassage();return;
 }
 const p=route.elapsed/(reduce?1.3:3.5);
 if(p>=1){arrive();return}
 const bells=[0,.21,.42,.54,.72];
 if(p>=bells[route.note]){
  const i=route.note++;
  const note=i===0?entries[index][5][0]-12:entries[route.to][5][i-1];
  tone(note,1.08,.042);tone(note+12,.36,.01);
 }
 if(!reduce)paintTime();
}
$('skip').onclick=arrive;
function finish(n,summary){
 if(mode!=='run')return;
 cancelInput();points(n);setMode('result');
 const key=keys[index],newBest=n>(saved[key]||0);
 const firstStamp=!hasSeal(index)&&n>=goals[index];
 saved[key]=Math.max(n,saved[key]||0);stampSummary();
 $('badge').innerHTML=icons[index];$('outcome').textContent=firstStamp?jp[index]+'の印を獲得！':newBest?'新記録':entries[index][0];
 $('heading').innerHTML='<em>'+fmt(n)+'</em> 点';
 $('detail').textContent=summary;
 $('best').textContent='自己ベスト　'+fmt(saved[key])+' 点';
 $('continue').textContent='もう一度';
 const next=(index+1)%4;
 const visited=(saved.tour||0)&15;

 // A replay keeps the first tour active until the player actually arrives.
 if(!(visited&(1<<index))&&!(visited&(1<<next))){
  route={to:next,elapsed:0};
  $('flow').hidden=false;
  $('destination').textContent='まもなく'+jp[next]+'へ ・ タップで今すぐ進む';
  $('flow').style.setProperty('--progress',0);
  schedule();
 }else saved.tour=visited|(1<<index);
 save();
 if(newBest)jingle(true);else tone(64,.52);
}
$('flow').onclick=()=>{
 if(mode==='result'&&route){if(reduce){saved.tour=(saved.tour||0)|(1<<index);select(route.to,true,true)}else enterPassage()}
};
$('continue').onclick=()=>mode==='pause'?resume():ready();
$('other').onclick=()=>{if(mode==='pause')ready()};
$('return').onclick=()=>select(index);
const position=e=>[(e.clientX-rect.left)*390/rect.width,(e.clientY-rect.top)*logicalH/rect.height];
canvas.onpointerdown=e=>{
 if(pointer!==null||e.button!==0||!$('journey').hidden)return;
 if(mode!=='menu'&&mode!=='ready'&&mode!=='run')return;
 rect=canvas.getBoundingClientRect();pointer=e.pointerId;
 canvas.setPointerCapture(pointer);unlock();
 if(mode==='menu'){touchStart=position(e);return}
 if(mode==='ready')launch();
 game.down(...position(e));
};
canvas.onpointermove=e=>{
 if(pointer===e.pointerId&&mode==='run')game.move(...position(e));
};
canvas.onpointerup=e=>{
 if(pointer!==e.pointerId)return;
 pointer=null;
 if(mode==='menu'&&touchStart){
  const [x,y]=position(e),dx=x-touchStart[0];
  if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(y-touchStart[1]))swipe(index-Math.sign(dx));
  else if(index===0&&Math.hypot(dx,y-touchStart[1])<15&&Math.abs(y-logicalH*.425)<logicalH*.21){
   if(windOn())game.gust?.();
  }
  touchStart=null;
 }else if(mode==='run')game.up(...position(e));
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(pointer===e.pointerId)cancelInput()};
canvas.oncontextmenu=e=>e.preventDefault();
document.addEventListener('keydown',e=>{
 if(mode!=='passage'&&!$('journey').hidden)return;
 if(e.key==='Escape'&&mode==='passage'){arrive();return}
 if(e.key==='Escape'){mode==='pause'?resume():mode==='result'?select(index):pause();return}
 if(mode==='menu'&&['ArrowLeft','ArrowRight'].includes(e.key))select(index+(e.key==='ArrowLeft'?-1:1));
 if(index===0&&(mode==='ready'||mode==='run')&&e.code==='Space'&&!e.repeat){
  e.preventDefault();unlock();
  if(mode==='ready')launch();
  game.down(195,logicalH/2);
 }
});
window.addEventListener('resize',()=>{
 clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{
  const now=canvas.getBoundingClientRect();
  if(Math.abs(now.width-rect.width)<1&&Math.abs(now.height-rect.height)<1)return;
  if(mode==='menu')spawn(true);
  else{if(mode==='run'&&Math.abs(now.width-rect.width)>20)pause();size(false);refresh()}
 },80);
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){if(mode==='run')pause();cancelInput();stop()}
 else refresh();
});
window.addEventListener('pagehide',()=>{if(mode==='run')pause();cancelInput();stop()});
window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
soundLabel();
if(new URLSearchParams(location.search).get('play')==='spring'){
 select(0,false,true);
 const here=new URL(location.href);here.searchParams.delete('play');
 try{history.replaceState(history.state,'',here.href)}catch{}
}else select(index,false);
})();
