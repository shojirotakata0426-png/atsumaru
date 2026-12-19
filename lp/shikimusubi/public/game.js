'use strict';
const $=id=>document.getElementById(id);
const seasons='春夏秋冬', labels=['桜','若葉','紅葉','雪'],hub='https://matome-2f7.pages.dev/';
const titles='花の便り 初桜 春風 花いかだ 霞の道 花吹雪 青葉 水の音 梅雨晴れ 蝉しぐれ 夕立 星涼し 秋風 月あかり 赤とんぼ 錦の山 落ち葉 霜の朝 初雪 雪あかり 冬の星 白銀 風花 春を待つ'.split(' ');
const verses=[
 '風がほどいた、桜のつぼみ。','一輪だけ、空に先がけて。','花びらが、橋を追い越す。','水の上にも、桜の小道。','かすむ山まで、桃色の朝。','春の最後の、ひとひらを追う。',
 '光をすかして、葉が笑う。','橋の下、涼しさが走る。','雨の名残が、葉先にひとつ。','鳴き声で、山の形がわかる。','濡れた欄干に、空が戻る。','日が暮れるまで、雲を数えた。',
 '風が一枚、赤を連れてきた。','月を待つ間、夕日がふたつ。','とんぼの影が、橋にとまる。','山の赤を、水がまねる。','足音ひとつ、秋が鳴る。','朝を待つ葉の、ふちが光る。',
 '音もなく、屋根が白くなる。','雪の向こうに、窓のぬくもり。','星をひとつ、水に預ける。','白い山に、青い静けさ。','晴れた夜にも、雪は舞う。','雪の下で、もう春が動く。'
];
const nightVerses=[
 '春の手紙を、舟に乗せて。','月の先にも、桜がひとつ。','風がめくった、花の舟。','水にほどける、灯りと桜。','遠い灯りが、春ににじむ。','夜空がそっと、花をこぼした。',
 '青葉の影に、夏の月。','一艘ごとに、水が歌う。','雨の名残が、月を映す。','鳴きやんだあと、花火の音。','雨あがり、光の花が咲く。','蛍がひとつ、星にまじる。',
 '秋風が、舟を押してゆく。','月がふたつ、空と湖に。','とんぼが眠る、紅い枝。','山の錦に、灯りをひとつ。','ひらりと舟に、秋が乗る。','朝を待つ葉の、ふちが光る。',
 '初雪が、灯りに染まる。','白い岸辺に、舟を待つ。','星をひとつ、水に預ける。','白い山に、青い静けさ。','晴れた夜にも、雪は舞う。','雪の下で、もう春が動く。'
];
titles.push(...trickTitle);
verses.push(...byDay);
nightVerses.push(...byNight);
let data={};
try{data=JSON.parse(localStorage.getItem('atm-shiki-v1'))||{}}catch{}
let stage=levels[data.stage]?Number(data.stage):0,done=new Set(Array.isArray(data.done)?data.done:[]),sound=!!data.sound;
let level,path=[],audio,drag=null,won=false,timer,finishTimer,usedHint=false;
const saves={...data.saves};
const seen=new Set(Array.isArray(data.seen)?data.seen:[]);
if(data.resume&&levels[data.resume.stage])saves[data.resume.stage]=data.resume;
let resume=saves[stage];
function save(){
 try{localStorage.setItem('atm-shiki-v1',JSON.stringify({stage,done:[...done],sound,resume:saves[stage],saves,seen:[...seen]}))}catch{}
}
function note(n,delay=0){
 if(!sound)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume();
  const osc=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+delay;
  osc.frequency.value=[293.66,329.63,370,440,493.88,587.33,659.25,740][n%8];
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.11,t+.012);
  g.gain.exponentialRampToValueAtTime(.0001,t+.65);
  osc.connect(g).connect(audio.destination);osc.start(t);osc.stop(t+.68);
 }catch{}
}
const art={
 challenge:'M12 2 15 8 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 8ZM12 9v4m0 2v.2',
 back:'M20 12H4m7-7-7 7 7 7',
 mute:'M4 9H2v6h4l6 5V4L6 9H4m12 1 5 5m0-5-5 5',
 sound:'M4 9H2v6h4l6 5V4L6 9H4m12-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 card:'M2 5h20v14H2zM2 16l5-5 5 5 3-3 7 6M17 9.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
 book:'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14',
 undo:'M8 4 2 10l6 6M2 10h12a7 7 0 0 1 7 7v2',
 reset:'M3 11a9 9 0 1 0 3-6L3 8m0-6v6h6',
 bulb:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zm1 4h4M12 17v-6l-2-2m2 2 2-2',
 close:'M5 5l14 14M19 5 5 19'
};
const symbol=k=>'<svg aria-hidden="true" class="glyph" viewBox="0 0 24 24"><path d="'+art[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',symbol(el.dataset.icon)));
function audioLabel(){
 $('sound').innerHTML=symbol(sound?'sound':'mute');
 $('sound').setAttribute('aria-label',sound?'音をオフ':'音をオン');
}
$('sound').onclick=()=>{sound=!sound;audioLabel();note(4);save()};
audioLabel();
for(let i=0;i<20;i++){
 const e=document.createElement('i');
 e.style.cssText='left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*19+'s;animation-duration:'+(11+Math.random()*10)+'s;opacity:'+(0.35+Math.random()*.5);
 $('drift').append(e);
}
const quietLake=matchMedia('(prefers-reduced-motion: reduce)');
for(let j=0;j<28;j++){
 const chip=document.createElement('b');
 chip.style.cssText='left:'+(4+(j*43)%88)+'%;top:'+(j*17%99)+'%;width:'+(2+(j%6))+'%;--lag:-'+(j*.77)+'s;--time:'+(1.55+(j%8)*.24)+'s';
 $('water').append(chip);
}
function wakeAt(x,y){
 if(quietLake.matches||$('home').hidden)return;
 const el=document.createElement('i');
 el.className='ripple';el.ariaHidden='true';
 el.style.left=x+'%';el.style.top=y+'%';
 $('home').append(el);setTimeout(()=>el.remove(),1150);
}
$('home').addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||e.target.closest('button,nav,#menu'))return;
 const b=$('home').getBoundingClientRect();
 const x=(e.clientX-b.left)*100/b.width,y=(e.clientY-b.top)*100/b.height;
 if(y>=50&&y<=76){wakeAt(x,y);note(Math.round(x*.06));}
 else if(y<50&&!quietLake.matches){
  seasonalBloom(x,y);note(sky+2);
 }
});
// Tap the night sky for a seasonal response. Never cover the puzzle.
function seasonalBloom(x,y){
 if(quietLake.matches||$('home').hidden||$('home').querySelectorAll('.seasonalBloom').length>=3)return;
 const el=document.createElement('span');el.className='seasonalBloom';el.ariaHidden='true';
 el.style.left=x+'%';el.style.top=y+'%';
 const summer=sky===1;
 for(let j=0;j<(summer?24:10);j++){
  const part=document.createElement('span');
  const a=Math.PI*2*j/(summer?24:10);
  const radius=(j%2===0?52:38)*(summer?1.23:1);
  part.style.cssText='--dx:'+Math.round(Math.cos(a)*radius)+'px;--dy:'+Math.round(Math.sin(a)*radius)+'px;--tilt:'+Math.round(a*180/Math.PI+90)+'deg;--delay:'+(j%3)*21+'ms';
  if(summer)part.className='ember';
  else part.innerHTML=icons[sky];
  el.append(part);
 }
 $('home').append(el);setTimeout(()=>el.remove(),1400);
}
let sky=-1,seasonChosen=false;
let visibleTitle=true,showcaseTimer,beat=0,pressedTitle=false;
function canShowcase(){
 return visibleTitle&&!document.hidden&&!quietLake.matches&&!$('home').hidden&&!$('panel').open&&!pressedTitle;
}
function cueTitle(wait=950){
 clearTimeout(showcaseTimer);
 if(!canShowcase())return;
 showcaseTimer=setTimeout(()=>{
  if(!canShowcase())return;
  if(beat===0){
   seasonalBloom([22,74,24,74][sky],[31,33,23,32][sky]);
   wakeAt([32,58,43,64][sky],66);
  }else if(beat===1){
   wakeAt([74,29,67,33][sky],56);
  }else if(!seasonChosen){
   scene((sky+1)%4);
  }else{
   seasonalBloom(24,32);
  }
  beat=(beat+1)%3;
  cueTitle([1720,2200,2100][beat]);
 },wait);
}
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
 visibleTitle=entries[0].intersectionRatio>=.35;cueTitle();
},{threshold:[0,.35]}).observe($('home'));
document.addEventListener('visibilitychange',()=>{pressedTitle=false;cueTitle()});
quietLake.addEventListener?.('change',()=>cueTitle());
document.addEventListener('pointerdown',()=>{pressedTitle=true;clearTimeout(showcaseTimer)},true);
for(const event of ['pointerup','pointercancel','keydown'])document.addEventListener(event,()=>{
 pressedTitle=false;cueTitle(4700);
},true);
$('panel').addEventListener('close',()=>cueTitle(2200));
function scene(s){
 if(sky===s)return;
 if(sky!==-1&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  wakeAt([33,54,70,41][s],63);
  const spray=document.createElement('div');
  spray.className='spray';spray.ariaHidden='true';
  for(let i=0;i<8;i++){
   const petal=document.createElement('i');
   petal.style.cssText='left:'+(5+i*12)+'%;top:'+(9+(i*13)%23)+'%;animation-delay:'+i*16+'ms';
   petal.innerHTML=icons[s];
   spray.append(petal);
  }
  $('drift').append(spray);setTimeout(()=>spray.remove(),820);
 }
 sky=s;$('app').dataset.sky=s;
 if(s===1&&!$('home').hidden)seasonalBloom(78,29);
 [...$('views').children].forEach((el,i)=>el.classList.toggle('show',i===s));
 [...$('preview').children].forEach((el,i)=>{
  el.classList.toggle('active',i===s);el.setAttribute('aria-pressed',String(i===s));
 });
 $('app').style.setProperty('--season',['#ffb1be','#a0f7ca','#ff982e','#e9faff'][s]);
}
[...seasons].forEach((s,i)=>{
 const el=document.createElement('button');el.textContent=s;
 el.setAttribute('aria-label',s+'の景色');el.onclick=()=>{seasonChosen=true;scene(i);note(i)};$('preview').append(el);
});
let touchX;
$('home').addEventListener('touchstart',e=>touchX=e.touches[0].clientX,{passive:true});
$('home').addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-touchX;
 if(Math.abs(dx)>55){seasonChosen=true;scene((sky+4-Math.sign(dx))%4)}
},{passive:true});
function screen(mode){
 clearTimeout(showcaseTimer);
 $('app').dataset.mode=mode;
 $('app').classList.remove('day');
 if(window.scrollY>0)window.scrollTo(0,0);
 for(const id of ['home','play','result','postcard'])$(id).hidden=id!==mode;
 $('back').setAttribute('aria-label',mode==='home'?'遊び場へ':'タイトルへ');
}
function unfinished(i){
 const start=i>=standardCount?standardCount:0;
 for(let k=1;k<=standardCount;k++){
  const j=start+(i+k)%standardCount;
  if(!done.has(j))return j;
 }
 return levels.findIndex((_,j)=>!done.has(j));
}
function home(){
 window.Asobi?.cancel?.();
 clearTimeout(finishTimer);clearTimeout(timer);$('panel').close();drag=null;
 screen('home');
 if(done.has(stage)&&!saves[stage]&&done.size<levels.length)stage=unfinished(stage);
 resume=saves[stage];
 $('start').textContent=done.size===levels.length&&!resume?'もう一度遊ぶ':resume?.path?.length>1||stage||done.size?'続きから　'+(stage+1):'はじめる';
 scene(chapterOf(stage));
 beat=0;seasonChosen=false;cueTitle();
}
$('back').onclick=()=>{if(!$('home').hidden)location.href=hub;else home()};
$('start').onclick=()=>begin(done.size===levels.length&&!resume?0:stage);
function legend(n=0){
 return labels.map((s,i)=>(i?'<i class="join '+(i<n?'lit':'')+'"></i>':'')+'<span class="em '+(i<n?'met':'')+'">'+icons[i]+seasons[i]+'</span>').join('');
}
function modal(title,top,html){
 $('panel').innerHTML='<button id="close" class="round" aria-label="閉じる">'+symbol('close')+'</button><div class="eyebrow">'+top+'</div><h2 id="panelTitle">'+title+'</h2>'+html;
 $('close').onclick=()=>$('panel').close();
 if(!$('panel').open)$('panel').showModal();
}
$('rules').onclick=()=>{
 modal('遊び方','ひと筆の旅','<div class="legend">'+legend()+'</div><p>桜から光の道をなぞって、<br>若葉、紅葉、雪の順に結ぼう。<br><b>舟も季節の印も一度ずつ</b>通れば完成！</p><p>指を離しても、続きから遊べるよ。<br>光の道の先をタップしてもOK。<br>線を逆になぞると戻れるよ。</p><button class="primary" id="ok">わかった</button>');
 $('ok').onclick=()=>$('panel').close();
};
function choose(album=false,hard=stage>=standardCount){
 const offset=hard?standardCount:0;
 let html='<div class="books"><button id="normalTab" aria-pressed="'+!hard+'">通常編</button><button id="hardTab" aria-pressed="'+hard+'">難問編</button></div><div id="pick">';
 for(let i=offset;i<offset+standardCount;i++){
  const ch=chapterOf(i);
  if(i%6===0)html+='<label>'+icons[ch]+(hard?['鍵と風','双子の渦','曲がり角','氷と五つの仕掛け'][ch]:seasons[ch]+'の章')+'<span>'+[...done].filter(x=>x>=i&&x<i+6).length+' / 6</span></label>';
  html+='<button class="'+(done.has(i)?'done ':'')+(i===stage&&!album?'current':'')+'" data-id="'+i+'" aria-label="'+(i+1)+' '+titles[i]+(done.has(i)?' 完成':'')+'" '+(album&&!done.has(i)?'disabled':'')+'>'+(i+1)+'</button>';
 }
 modal(album?'絵はがき':'問題一覧',done.size+' / '+levels.length+'　完成',html+'</div>'+(album?'<p>解いた問題の絵はがきを開けます。</p>':hard?'<small class="private">難問編は端末に記録。ランキング対象外</small>':''));
 $('normalTab').onclick=()=>choose(album,false);
 $('hardTab').onclick=()=>choose(album,true);
 $('pick').onclick=e=>{
  if(e.target.dataset.id==null)return;
  const i=+e.target.dataset.id;
  if(!album)begin(i);
  else if(done.has(i))postcard(i,true);
 };
}
$('choose').onclick=()=>choose();$('album').onclick=()=>choose(true);
$('challenge').onclick=()=>choose(false,true);
function explain(){
 const kinds=Object.keys(trickInfo).filter(key=>level[key]);
 const rows=kinds.map(kind=>{
  const [name,desc]=trickInfo[kind];
  return '<li><span>'+charm(kind)+(kind==='key'?charm('lock'):'')+'</span><div><b>'+name+'</b><br>'+desc+'</div></li>';
 }).join('');
 modal('この湖の仕掛け','難問編　・　第'+(stage+1)+'問','<ul class="guide">'+rows+'</ul><p>桜 → 若葉 → 紅葉 → 雪の順に、<br>すべての灯りを一度ずつ通ろう。</p><button class="primary" id="go">湖に戻る</button>');
 const dismiss=()=>{kinds.forEach(k=>seen.add(k));save();$('panel').close()};
 $('go').onclick=$('close').onclick=dismiss;
}
$('guide').onclick=explain;
const tile=i=>$('t'+i);
function begin(i,fresh=false){
 clearTimeout(finishTimer);$('panel').close();stage=i;level=levels[i];won=false;usedHint=false;drag=null;
 screen('play');
 $('asobiResult').replaceChildren();
 if(stage<standardCount)window.Asobi?.start('shiki',{stage});
 $('guide').hidden=stage<standardCount;
 $('progress').classList.toggle('advanced',stage>=standardCount);
 $('chapter').textContent=(i>=standardCount?'難問編':seasons[chapterOf(i)]+'の章')+'　・　第'+(i+1)+'問';
 $('number').textContent=titles[i];
 const {marks}=level;
 layLake();
 resume=fresh?null:saves[i];
 path=resume&&Array.isArray(resume.path)?recover(level,resume.path):[marks[0]];
 usedHint=!!resume?.hint;
 draw();note(0);
 if(i>=standardCount&&!done.has(i)&&path.length===1){
  const kinds=Object.keys(trickInfo).filter(k=>level[k]);
  if(kinds.some(k=>!seen.has(k)))explain();
 }
}
function message(t){
 clearTimeout(timer);$('message').textContent=t;timer=setTimeout(promptMove,1800);
}
function promptMove(hasExit=false){
 const left=level.path.length-path.length;
 if(!hasExit&&!won&&!level.path.some(id=>action(level,path,id).add)){
  $('message').textContent='行き止まり。金の糸を戻してみよう';return;
 }
 const type=trickAt(level,path.at(-1));
 if(!won&&trickInfo[type]&&type!=='key'){
  $('message').textContent={portal:'光る渦から、もう一度なぞろう',ice:'氷の上はまっすぐ進もう',turn:'この印では必ず曲がろう',wind:'矢印が指す先へ進もう'}[type];return;
 }
 $('message').textContent=won?'四季がつながった！':path.length===1?'桜から、すべての灯りを一度ずつ':left===1?'最後は雪へ！':'次は'+labels[passed()]+'へ　あと'+left+'つ';
}
function passed(){return level.marks.filter(x=>path.includes(x)).length}
const xy=i=>[i%level.w,Math.floor(i/level.w)];
let saveTimer;
function flush(){
 clearTimeout(saveTimer);save();
}
window.addEventListener('pagehide',()=>{if(drag)flush()});
document.addEventListener('visibilitychange',()=>{if(drag&&document.hidden)flush()});
function checkpoint(){
 resume=won?null:{stage,path:[...path],hint:usedHint};
 if(resume)saves[stage]=resume;else delete saves[stage];
 clearTimeout(saveTimer);
 if(drag&&!won)saveTimer=setTimeout(flush,160);else save();
}
// The map is a graph. Grid indices stay stable for old saves and keyboard navigation.
let places=[],links=[];
const boat=`<svg viewBox="0 0 100 80" aria-hidden="true" stroke-linejoin="round">
 <path fill="#94b6dc" d="M5 25L32 36 49 8 69 35 96 23 73 69 29 69Z"/>
 <path fill="#fffbe5" d="M26 47L49 8 49 53Z"/>
 <path fill="#bbd9ff" d="M49 8L75 46 49 53Z"/>
 <path fill="#779bce" d="M5 25L49 51 96 23 73 69 29 69Z"/>
 <path fill="#d4ebff" d="M5 25L49 51 29 69Z"/>
 <path fill="#fff7e0" d="M49 51L96 23 73 69Z"/>
 <path fill="#a2c4e9" d="M29 69L49 51 73 69Z"/>
 <path stroke="#fffadd" stroke-width="2.5" fill="none" d="M5 25L49 51 96 23M29 69L49 51 73 69"/>
 <path fill="#fff" d="M49 25l2 7 6 2-6 2-2 7-2-7-6-2 6-2Z"/>
</svg>`;
function layLake(){
 const {w,h,marks}=level;
 const vb='0 0 '+100*w+' '+100*h;
 for(const id of ['thread','channels'])$(id).setAttribute('viewBox',vb);
 board.style.setProperty('--w',w);board.style.setProperty('--h',h);
 board.style.setProperty('--ratio',w/h);
 places=Array.from({length:w*h},(_,i)=>{
  if(stage===0)return [[51,69],[137,32],[243,54],[80,164],[172,131],[264,155],[36,249],[126,226],[228,262]][i];
  const [x,y]=xy(i),t=stage*2.26;
  const dx=Math.sin(t+y*1.69)*13+Math.cos(t*.63+x*2.8+y)*6;
  const dy=Math.sin(t*.82+x*1.77)*14+Math.cos(x+y*2.93+t)*6;
  return [Math.round(x*100+50+dx),Math.round(y*100+50+dy)];
 });
 links=[];
 const nodes=[];
 for(let i=0;i<w*h;i++){
  if(!level.path.includes(i))continue;
  const k=marks.indexOf(i),[x,y]=places[i];
  const kind=trickAt(level,i);
  const target=level.wind?.find(pair=>pair[0]===i)?.[1];
  const angle=target==null?0:Math.atan2(places[target][1]-y,places[target][0]-x)*180/Math.PI;
  const name=kind==='lock'?'錠':trickInfo[kind]?.[0];
  nodes.push('<button id="t'+i+'" class="float" data-cell="'+i+'" style="left:'+x/w+'%;top:'+y/h+'%;--phase:-'+(i%9)*.36+'s" aria-label="'+(Math.floor(i/w)+1)+'行'+(i%w+1)+'列 '+(labels[k]||name||'舟')+'"><span class="wake"></span><span class="object">'+(icons[k]||(kind?charm(kind,angle):boat))+'</span></button>');
  for(const j of [i+1,i+w]){
   if(!level.path.includes(j)||(j===i+1&&j%w===0))continue;
   const [u,v]=places[j],bend=.10*Math.sin(i*1.73+j*2.47+stage)+.035;
   const curve=' Q'+[(x+u)*.5-(v-y)*bend,(y+v)*.5+(u-x)*bend]+' ';
   links.push({i,j,curve});
  }
 }
 $('cells').innerHTML=nodes.join('');
 $('channels').innerHTML=links.map(({i,j,curve})=>'<path d="M'+places[i]+curve+places[j]+'"/>').join('')+'<path id="trailing"/>';
}
function silk(){
 const tip=path.at(-1);
 let d='M'+places[path[0]];
 for(let n=1;n<path.length;n++){
  const a=path[n-1],b=path[n];
  const edge=links.find(o=>o.i===Math.min(a,b)&&o.j===Math.max(a,b));
  d+=isJump(level,a,b)?' M'+places[b]:edge.curve+places[b];
 }

 $('trailing').removeAttribute('d');
 const available=[];
 links.forEach(({i,j},k)=>{
  const other=i===tip?j:j===tip?i:-1;
  const enabled=other>=0&&!action(level,path,other).reason;
  if(enabled)available.push(other);
  const line=$('channels').children[k];
  line.setAttribute('class',enabled?(i===tip?'open':'open reverse'):path.includes(i)||path.includes(j)?'closed':'');
 });
 $('thread').innerHTML=path.length===1?'':'<g class="aura" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'" stroke="#f49d4d" stroke-width="5"/><path d="'+d+'" stroke="#ffe6a2" stroke-width="2.4"/><path class="silkLight" d="'+d+'" stroke="#fffef3" stroke-width="2" pathLength="100"/></g>';
 return available;
}
function draw(){
 checkpoint();
 const n=passed(),tip=path.at(-1);
 $('frame').classList.toggle('complete',won);
 scene(n-1);
 if($('sequence').dataset.n!==String(n)){
  $('sequence').dataset.n=n;$('sequence').innerHTML=legend(n);
 }
 $('count').textContent='灯り　'+path.length+' / '+level.path.length;
 const available=silk();
 if(!won&&!available.length){clearTimeout(timer);$('message').textContent='行き止まり。金の糸を戻してみよう'}
 for(const j of level.path){
  const kind=trickAt(level,j);
  if(kind==='turn'){
   const dir=j===tip?path.at(-1)-path.at(-2):-level.w;
   const angle=dir===1?90:dir===-1?-90:dir===level.w?180:0;
   tile(j).querySelector('.object').style.transform='rotate('+angle+'deg)';
  }
  if(kind==='lock'){
   const el=tile(j),open=path.includes(level.key[0]);
   if(el.dataset.open!==String(open)){
    el.querySelector('.object').innerHTML=charm(open?'open':'lock');
    el.dataset.open=String(open);
    el.setAttribute('aria-label',open?'開いた錠':'閉じた錠');
   }
  }
  const c='float'+(kind?' special crest '+kind:'')+(available.includes(j)?' near':'')+(level.marks.includes(j)?' crest':'')+(path.includes(j)?' used':'')+(j===tip?' tip':'');
  if(tile(j).className!==c)tile(j).className=c;
 }

 $('undo').disabled=path.length===1||won;$('hint').disabled=$('reset').disabled=won;
 if(won||available.length){clearTimeout(timer);promptMove(true)}
}
function bloom(j){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const el=tile(j);
 const burst=document.createElement('span');burst.className='burst';
 burst.innerHTML=Array.from({length:10},(_,n)=>'<i style="--angle:'+n*36+'deg"></i>').join('');
 el.append(burst);setTimeout(()=>burst.remove(),740);
}
function step(j){
 if(won||!level.path.includes(j)||j===path.at(-1))return;
 const tip=path.at(-1);
 if(j===path.at(-2)||isJump(level,tip,path.at(-2))&&j===path.at(-3))return undo();
 const {add,reason}=action(level,path,j);
 if(!add)return message(reason);
 path.push(...add);note((path.length-1)%8);
 const mark=level.marks.indexOf(j);
 if(mark>0||trickAt(level,j)){note(7,.13);bloom(j)}
 if(add.length===2){
  // End this stroke so a finger at the entrance cannot move the exit by accident.
  drag=null;bloom(add[1]);note(3,.24);
 }
 won=path.length===level.path.length;draw();
 if(add.length===2)message('光る渦から、もう一度なぞろう');
 if(level.key?.[0]===j){bloom(level.key[1]);message('鍵を入手。緑の錠が開いたよ')}
 if(won){
  done.add(stage);save();drag=null;
  [0,2,3,5,7].forEach((v,i)=>note(v,.18+i*.11));
  finishTimer=setTimeout(result,matchMedia('(prefers-reduced-motion: reduce)').matches?0:950);
  if(stage<standardCount){
   const slot=document.createElement('div');
   $('asobiResult').replaceChildren(slot);
   window.Asobi?.finish({path:[...path],hint:usedHint},slot);
  }
 }
}
function postcard(i,album=false){
 $('panel').close();screen('postcard');
 $('verse').textContent=nightVerses[i];scene(chapterOf(i));
 $('light').textContent='昼の景色';
 $('light').onclick=()=>{
  const day=$('app').classList.toggle('day');
  $('verse').textContent=(day?verses:nightVerses)[i];
  $('light').textContent=day?'夜の景色':'昼の景色';
 };
 $('return').textContent=album?'一覧に戻る':'結果に戻る';
 $('return').onclick=()=>{if(album){home();choose(true,i>=standardCount)}else result()};
}
function result(){
 const next=done.size===levels.length?-1:stage===levels.length-1?unfinished(stage):stage+1;
 const ch=chapterOf(stage);
 screen('result');scene(ch);
 $('resultChapter').textContent=(stage>=standardCount?'難問編':seasons[ch]+'の章')+'　・　第'+(stage+1)+'問　完成';
 $('seal').innerHTML=icons[ch];
 $('resultTitle').textContent=done.size===levels.length?'全48問 完成':titles[stage];
 $('record').textContent=(usedHint?'四季を結びました':'ヒントなし')+'　／　'+done.size+' 問クリア';
 $('next').textContent=next<0?'タイトルへ':stage===standardCount-1?'難問編へ':stage===levels.length-1?'未クリアの第'+(next+1)+'問へ':'次の問題へ';
 $('next').onclick=()=>next<0?home():begin(next);
 $('view').onclick=()=>postcard(stage);
 $('again').onclick=()=>begin(stage,true);$('list').onclick=()=>choose();
}
function undo(){if(!won&&path.length>1){const b=path.pop();if(isJump(level,b,path.at(-1)))path.pop();draw();note(0)}}
$('undo').onclick=undo;
$('reset').onclick=()=>{path.length=1;draw()};
$('hint').onclick=()=>{
 usedHint=true;checkpoint();
 const wrong=path.findIndex((id,i)=>id!==level.path[i]);
 if(wrong!==-1){tile(path[wrong-1]).classList.add('hinted');message('緑の光まで線を戻してみよう')}
 else{tile(level.path[path.length]).classList.add('hinted');message('次は緑の光へ')}
};
const board=$('board');
function cell(e,r=board.getBoundingClientRect()){
 const x=(e.clientX-r.left)*100*level.w/r.width,y=(e.clientY-r.top)*100*level.h/r.height;
 let best=-1,dist=e.type==='pointerdown'?53:40;
 for(const id of level.path){
  const [a,b]=places[id],d=Math.hypot(x-a,y-b);
  if(d<dist){best=id;dist=d}
 }
 return best;
}
board.onpointerdown=e=>{
 if(won||drag||e.button!==0)return;
 const j=cell(e);if(!level.path.includes(j))return;
 board.setPointerCapture(e.pointerId);drag={id:e.pointerId,last:j};step(j);
};
board.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 const r=board.getBoundingClientRect();
 const x0=(e.clientX-r.left)*100*level.w/r.width,y0=(e.clientY-r.top)*100*level.h/r.height;
 const [tx,ty]=places[path.at(-1)];
 const length=Math.hypot(x0-tx,y0-ty);
 const ratio=Math.min(1,70/Math.max(1,length));
 $('trailing').setAttribute('d',length>18&&length<122?'M'+[tx,ty]+'L'+[tx+ratio*(x0-tx),ty+ratio*(y0-ty)]:'');
 const j=cell(e,r);if(j<0||j===drag.last)return;
 drag.last=j;
 const [x,y]=xy(path.at(-1)),[a,b]=xy(j);
 if(a!==x&&b!==y)return;
 const d=Math.sign(a-x)+level.w*Math.sign(b-y);
 while(d&&drag&&!won&&path.at(-1)!==j){
  const old=path.at(-1);step(old+d);if(path.at(-1)!==old+d)break;
 }
};
board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{if(drag?.id===e.pointerId){drag=null;$('trailing').removeAttribute('d');flush()}};
board.onclick=e=>{if(e.detail===0&&e.target.dataset.cell!=null)step(+e.target.dataset.cell)};
document.addEventListener('keydown',e=>{
 if($('play').hidden||$('panel').open||won)return;
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-level.w,ArrowDown:level.w}[e.key];
 if(d){e.preventDefault();step(path.at(-1)+d)}
});
home();
