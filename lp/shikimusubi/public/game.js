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
let data={};
try{data=JSON.parse(localStorage.getItem('atm-shiki-v1'))||{}}catch{}
let stage=levels[data.stage]?Number(data.stage):0,done=new Set(Array.isArray(data.done)?data.done:[]),sound=!!data.sound;
let level,path=[],audio,drag=null,won=false,timer,finishTimer,usedHint=false;
let resume=data.resume;
function save(){
 try{localStorage.setItem('atm-shiki-v1',JSON.stringify({stage,done:[...done],sound,resume}))}catch{}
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
let sky=-1;
function scene(s){
 if(sky===s)return;
 sky=s;$('app').dataset.sky=s;
 [...$('views').children].forEach((el,i)=>el.classList.toggle('show',i===s));
 [...$('preview').children].forEach((el,i)=>{
  el.classList.toggle('active',i===s);el.setAttribute('aria-pressed',String(i===s));
 });
 $('app').style.setProperty('--season',['#ffb1be','#a0f7ca','#ff982e','#e9faff'][s]);
}
[...seasons].forEach((s,i)=>{
 const el=document.createElement('button');el.textContent=s;
 el.setAttribute('aria-label',s+'の景色');el.onclick=()=>{scene(i);note(i)};$('preview').append(el);
});
let touchX;
$('home').addEventListener('touchstart',e=>touchX=e.touches[0].clientX,{passive:true});
$('home').addEventListener('touchend',e=>{
 const dx=e.changedTouches[0].clientX-touchX;
 if(Math.abs(dx)>55)scene((sky+4-Math.sign(dx))%4);
},{passive:true});
function screen(mode){
 $('app').dataset.mode=mode;
 $('app').classList.remove('day');
 if(window.scrollY>0)window.scrollTo(0,0);
 for(const id of ['home','play','result','postcard'])$(id).hidden=id!==mode;
 $('back').setAttribute('aria-label',mode==='home'?'遊び場へ':'タイトルへ');
}
function home(){
 clearTimeout(finishTimer);clearTimeout(timer);$('panel').close();drag=null;
 screen('home');
 if(done.has(stage)&&done.size<24)stage=levels.findIndex((_,i)=>!done.has(i));
 $('start').textContent=done.size===24?'もう一度遊ぶ':resume?.path?.length>1||stage||done.size?'続きから　'+(stage+1):'はじめる';
 scene(Math.floor(stage/6));
}
$('back').onclick=()=>{if(!$('home').hidden)location.href=hub;else home()};
$('start').onclick=()=>begin(done.size===24?0:stage);
function legend(n=0){
 return labels.map((s,i)=>(i?'<i class="join '+(i<n?'lit':'')+'"></i>':'')+'<span class="em '+(i<n?'met':'')+'">'+icons[i]+seasons[i]+'</span>').join('');
}
function modal(title,top,html){
 $('panel').innerHTML='<button id="close" class="round" aria-label="閉じる">'+symbol('close')+'</button><div class="eyebrow">'+top+'</div><h2 id="panelTitle">'+title+'</h2>'+html;
 $('close').onclick=()=>$('panel').close();
 if(!$('panel').open)$('panel').showModal();
}
$('rules').onclick=()=>{
 modal('遊び方','ひと筆の旅','<div class="legend">'+legend()+'</div><p>桜から上下左右になぞって、<br>若葉、紅葉、雪の順に結ぼう。<br><b>すべてのマスを一度ずつ</b>通れば完成！</p><p>指を離しても、続きから遊べるよ。<br>隣のマスをタップしてもOK。<br>線を逆になぞると戻れるよ。</p><button class="primary" id="ok">わかった</button>');
 $('ok').onclick=()=>$('panel').close();
};
function choose(album=false){
 let html='<div id="pick">';
 levels.forEach((_,i)=>{
  if(i%6===0)html+='<label>'+icons[i/6]+seasons[i/6]+'の章<span>'+[...done].filter(x=>x>=i&&x<i+6).length+' / 6</span></label>';
  html+='<button class="'+(done.has(i)?'done ':'')+(i===stage&&!album?'current':'')+'" data-id="'+i+'" aria-label="'+(i+1)+' '+titles[i]+(done.has(i)?' 完成':'')+'" '+(album&&!done.has(i)?'disabled':'')+'>'+(i+1)+'</button>';
 });
 modal(album?'絵はがき':'問題一覧',done.size+' / 24　完成',html+'</div>'+(album?'<p>解いた問題の絵はがきを開けます。</p>':''));
 $('pick').onclick=e=>{
  if(e.target.dataset.id==null)return;
  const i=+e.target.dataset.id;
  if(!album)begin(i);
  else if(done.has(i))postcard(i,true);
 };
}
$('choose').onclick=()=>choose();$('album').onclick=()=>choose(true);
const tile=i=>$('t'+i);
function begin(i,fresh=false){
 clearTimeout(finishTimer);$('panel').close();stage=i;level=levels[i];won=false;usedHint=false;drag=null;
 screen('play');
 $('chapter').textContent=seasons[Math.floor(i/6)]+'の章　・　第'+(i+1)+'問';
 $('number').textContent=titles[i];
 const {w,h,marks}=level;
 $('board').style.setProperty('--ratio',w/h);$('board').style.setProperty('--w',w);$('board').style.setProperty('--h',h);
 $('thread').setAttribute('viewBox','0 0 '+100*w+' '+100*h);
 $('cells').innerHTML=Array.from({length:w*h},(_,j)=>{
  const k=marks.indexOf(j);
  return level.path.includes(j)?'<button class="tile" id="t'+j+'" data-cell="'+j+'" aria-label="'+(Math.floor(j/w)+1)+'行'+(j%w+1)+'列 '+(labels[k]||'')+'">'+(icons[k]||'')+'</button>':'<div></div>';
 }).join('');
 path=[marks[0]];
 if(!fresh&&resume?.stage===i&&Array.isArray(resume.path)&&resume.path.length<level.path.length){
  for(const j of resume.path.slice(1)){
   if(!level.path.includes(j)||path.includes(j)||j===marks[3]||(marks.includes(j)&&j!==marks[passed()]))break;
   const [x,y]=xy(j),[a,b]=xy(path.at(-1));
   if(Math.abs(x-a)+Math.abs(y-b)!==1)break;
   path.push(j);
  }
  usedHint=!!resume.hint;
 }
 draw();note(0);
}
function message(t){
 clearTimeout(timer);$('message').textContent=t;timer=setTimeout(promptMove,1800);
}
function promptMove(){
 const left=level.path.length-path.length;
 $('message').textContent=won?'四季がつながった！':path.length===1?'桜からなぞって、全マスを一度ずつ':left===1?'最後は雪へ！':'次は'+labels[passed()]+'へ　あと'+left+'マス';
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
 clearTimeout(saveTimer);
 if(drag&&!won)saveTimer=setTimeout(flush,160);else save();
}
// Round the thread at each bend without cutting across a tile.
function silk(){
 const pts=path.map(i=>xy(i).map(v=>v*100+50));
 const point=(p,q)=>p.map((v,k)=>v+(q[k]-v)*.27);
 let line='M'+pts[0];
 for(let i=1;i<pts.length-1;i++){
  const p=pts[i];line+='L'+point(p,pts[i-1])+'Q'+p+' '+point(p,pts[i+1]);
 }
 const [x,y]=pts.at(-1);
 if(pts.length>1)line+='L'+[x,y];
 const tip=level.marks.includes(path.at(-1))?'':'<circle cx="'+x+'" cy="'+y+'" r="10" fill="#fff8dc" stroke="#eea337" stroke-width="3"/>';
 return '<g class="aura" fill="none" stroke-linecap="round"><path d="'+line+'" stroke="#e59531" stroke-width="8"/><path d="'+line+'" stroke="#fff3ae" stroke-width="4"/>'+tip+'</g>';
}
function draw(){
 checkpoint();
 const n=passed(),tip=path.at(-1);
 $('frame').classList.toggle('complete',won);
 scene(n-1);
 if($('sequence').dataset.n!==String(n)){
  $('sequence').dataset.n=n;$('sequence').innerHTML=legend(n);
 }
 $('count').textContent=path.length+' / '+level.path.length+' マス';
 for(const j of level.path){
  const c='tile'+(level.marks.includes(j)?' crest':'')+(path.includes(j)?' used':'')+(j===tip?' tip':'');
  if(tile(j).className!==c)tile(j).className=c;
 }
 $('thread').innerHTML=silk();
 $('undo').disabled=path.length===1||won;$('hint').disabled=$('reset').disabled=won;
 clearTimeout(timer);promptMove();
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
 const [x,y]=xy(j),[a,b]=xy(path.at(-1));
 if(Math.abs(x-a)+Math.abs(y-b)!==1)return message('線の先から、上下左右に進もう');
 if(j===path.at(-2))return undo();
 if(path.includes(j))return message('同じマスは一度だけ。線を戻してみよう');
 const mark=level.marks.indexOf(j);
 if(mark>=0&&mark!==passed())return message('先に'+labels[passed()]+'を通ろう');
 if(mark===3&&path.length+1!==level.path.length)return message('雪は最後。他のマスを先に通ろう');
 path.push(j);note((path.length-1)%8);
 if(mark>0){note(7,.13);bloom(j)}
 won=path.length===level.path.length;draw();
 if(won){
  done.add(stage);save();drag=null;
  [0,2,3,5,7].forEach((v,i)=>note(v,.18+i*.11));
  finishTimer=setTimeout(result,950);
 }
}
function postcard(i,album=false){
 $('panel').close();screen('postcard');
 $('verse').textContent=nightVerses[i];scene(Math.floor(i/6));
 $('light').textContent='昼の景色';
 $('light').onclick=()=>{
  const day=$('app').classList.toggle('day');
  $('verse').textContent=(day?verses:nightVerses)[i];
  $('light').textContent=day?'夜の景色':'昼の景色';
 };
 $('return').textContent=album?'一覧に戻る':'結果に戻る';
 $('return').onclick=()=>{if(album){home();choose(true)}else result()};
}
function result(){
 const next=done.size===24?-1:stage===23?levels.findIndex((_,i)=>!done.has(i)):stage+1;
 const ch=Math.floor(stage/6);
 screen('result');scene(ch);
 $('resultChapter').textContent=seasons[ch]+'の章　・　第'+(stage+1)+'問　完成';
 $('seal').innerHTML=icons[ch];
 $('resultTitle').textContent=done.size===24?'全24問 完成':titles[stage];
 $('record').textContent=(usedHint?'四季を結びました':'ヒントなし')+'　／　'+done.size+' 問クリア';
 $('next').textContent=next<0?'タイトルへ':'次の問題へ';
 $('next').onclick=()=>next<0?home():begin(next);
 $('view').onclick=()=>postcard(stage);
 $('again').onclick=()=>begin(stage,true);$('list').onclick=()=>choose();
}
function undo(){if(!won&&path.length>1){path.pop();draw();note(0)}}
$('undo').onclick=undo;
$('reset').onclick=()=>{path.length=1;draw()};
$('hint').onclick=()=>{
 usedHint=true;checkpoint();
 const wrong=path.findIndex((id,i)=>id!==level.path[i]);
 if(wrong!==-1){tile(path[wrong-1]).classList.add('hinted');message('緑のマスまで線を戻してみよう')}
 else{tile(level.path[path.length]).classList.add('hinted');message('次は緑のマスへ')}
};
const board=$('board');
function cell(e){
 const r=board.getBoundingClientRect(),x=(e.clientX-r.left)*level.w/r.width,y=(e.clientY-r.top)*level.h/r.height;
 if(x<0||x>=level.w||y<0||y>=level.h)return -1;
 return Math.floor(x)+level.w*Math.floor(y);
}
board.onpointerdown=e=>{
 if(won||drag||e.button!==0)return;
 const j=cell(e);if(!level.path.includes(j))return;
 board.setPointerCapture(e.pointerId);drag={id:e.pointerId,last:j};step(j);
};
board.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 const j=cell(e);if(j<0||j===drag.last)return;
 drag.last=j;
 const [x,y]=xy(path.at(-1)),[a,b]=xy(j);
 if(a!==x&&b!==y)return;
 const d=Math.sign(a-x)+level.w*Math.sign(b-y);
 while(d&&!won&&path.at(-1)!==j){
  const old=path.at(-1);step(old+d);if(old===path.at(-1))break;
 }
};
board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{if(drag?.id===e.pointerId){drag=null;flush()}};
board.onclick=e=>{if(e.detail===0&&e.target.dataset.cell!=null)step(+e.target.dataset.cell)};
document.addEventListener('keydown',e=>{
 if($('play').hidden||$('panel').open||won)return;
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-level.w,ArrowDown:level.w}[e.key];
 if(d){e.preventDefault();step(path.at(-1)+d)}
});
home();
