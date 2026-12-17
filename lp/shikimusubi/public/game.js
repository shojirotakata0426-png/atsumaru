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
function audioLabel(){$('sound').textContent='音 '+(sound?'オン':'オフ')}
$('sound').onclick=()=>{sound=!sound;audioLabel();note(4);save()};
audioLabel();
for(let i=0;i<16;i++){
 const e=document.createElement('i');
 e.style.cssText='left:'+Math.random()*100+'%;animation-delay:-'+Math.random()*16+'s;animation-duration:'+(9+Math.random()*8)+'s;opacity:'+(0.42+Math.random()*.5);
 $('drift').append(e);
}
function scene(s){
 [...$('views').children].forEach((el,i)=>el.classList.toggle('show',i===s));
 [...$('preview').querySelectorAll('button')].forEach((el,i)=>el.classList.toggle('active',i===s));
 $('drift').style.setProperty('--petal',['#ffe6e8','#deff99','#ffb535','#fff'][s]);
 $('drift').style.filter=s===3?'blur(2px)':'none';
}
[...seasons].forEach((s,i)=>{
 const el=document.createElement('button');el.textContent=s;
 el.setAttribute('aria-label',s+'の景色');el.onclick=()=>{scene(i);note(i)};$('preview').append(el);
});
function home(){
 clearTimeout(finishTimer);$('panel').close();drag=null;$('postcard').hidden=true;
 $('home').hidden=false;$('play').hidden=true;$('back').textContent='‹　遊び場';
 if(done.has(stage)&&done.size<24)stage=levels.findIndex((_,i)=>!done.has(i));
 $('start').textContent=done.size===24?'もう一度遊ぶ':resume?.path?.length>1||stage||done.size?'続きから　'+(stage+1):'はじめる';
 scene(Math.floor(stage/6));
}
$('back').onclick=()=>{if(!$('home').hidden)location.href=hub;else home()};
$('start').onclick=()=>begin(done.size===24?0:stage);
function legend(n=0){
 return labels.map((s,i)=>'<span class="em '+(i<n?'met':'')+'">'+icons[i]+seasons[i]+'</span>').join('›');
}
function modal(html){
 $('panel').innerHTML=html;
 if(!$('panel').open)$('panel').showModal();
}
$('rules').onclick=()=>{
 modal('<h2>遊び方</h2><div class="legend">'+legend()+'</div><p>桜から上下左右になぞって、<br>若葉、紅葉、雪の順に結ぼう。<br><b>すべてのマスを一度ずつ</b>通れば完成！</p><p>指を離しても、続きから遊べるよ。<br>隣のマスをタップしてもOK。<br>線を逆になぞると戻れるよ。</p><button class="red" id="ok">わかった</button>');
 $('ok').onclick=()=>$('panel').close();
};
function choose(){
 let html='<h2>問題を選ぶ</h2>クリア　'+done.size+' / 24<div id="pick">';
 levels.forEach((_,i)=>{
  if(i%6===0)html+='<label>'+seasons[i/6]+'の章</label>';
  html+='<button class="'+(done.has(i)?'done ':'')+(i===stage?'current':'')+'" data-id="'+i+'">'+(i+1)+'</button>';
 });
 modal(html+'</div><button id="close">タイトルへ</button>');
 $('pick').onclick=e=>{if(e.target.dataset.id!=null)begin(+e.target.dataset.id)};
 $('close').onclick=home;
}
$('choose').onclick=choose;
const tile=i=>$('t'+i);
function begin(i,fresh=false){
 clearTimeout(finishTimer);$('panel').close();stage=i;level=levels[i];won=false;usedHint=false;drag=null;
 $('home').hidden=true;$('play').hidden=false;$('back').textContent='‹　もどる';
 $('number').textContent=String(i+1).padStart(2,'0')+'　'+titles[i];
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
 $('message').textContent=won?'四季がつながった！':path.length===1?'桜からなぞろう。全マスを一度ずつ':left===1?'最後は雪へ！':'次は'+labels[passed()]+'へ　あと'+left+'マス';
}
function passed(){return level.marks.filter(x=>path.includes(x)).length}
const xy=i=>[i%level.w,Math.floor(i/level.w)];
function checkpoint(){
 resume=won?null:{stage,path:[...path],hint:usedHint};
 save();
}
function draw(){
 checkpoint();
 const n=passed(),tip=path.at(-1);
 scene(n-1);$('sequence').innerHTML=legend(n);
 $('count').textContent=path.length+' / '+level.path.length+' マス';
 for(const j of level.path)tile(j).className='tile'+(path.includes(j)?' used':'')+(j===tip?' tip':'');
 const points=path.map(i=>xy(i).map(v=>v*100+50).join(',')).join(' ');
 const [cx,cy]=xy(tip).map(v=>v*100+50);
 $('thread').innerHTML='<polyline points="'+points+'" fill="none" stroke="#b6272a" stroke-linecap="round" stroke-linejoin="round" stroke-width="11"/><circle cx="'+cx+'" cy="'+cy+'" r="13" fill="#b6272a" stroke="white" stroke-width="4"/>';
 $('undo').disabled=path.length===1||won;$('hint').disabled=$('reset').disabled=won;
 clearTimeout(timer);promptMove();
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
 if(mark>0)note(7,.13);
 won=path.length===level.path.length;draw();
 if(won){
  done.add(stage);save();drag=null;
  [0,2,3,5,7].forEach((v,i)=>note(v,.18+i*.11));
  finishTimer=setTimeout(result,950);
 }
}
function postcard(){
 $('panel').close();$('play').hidden=true;$('postcard').hidden=false;
 $('verse').textContent=verses[stage];scene(Math.floor(stage/6));
 $('back').textContent='‹　タイトル';
 $('return').onclick=()=>{
  $('postcard').hidden=true;$('play').hidden=false;$('back').textContent='‹　もどる';scene(3);result();
 };
}
function result(){
 const next=stage===23?levels.findIndex((_,i)=>!done.has(i)):stage+1;
 modal('<h2>'+(done.size===24?'全24問、完成！':titles[stage]+'　完成')+'</h2><div class="legend">'+legend(4)+'</div><p>'+(usedHint?'四季をひと筆で結んだよ':'ヒントなしで結んだよ！')+'<br>クリア　'+done.size+' / 24</p><button id="view">'+seasons[Math.floor(stage/6)]+'の絵はがきを見る</button><button class="red" id="next">'+(next<0?'タイトルへ':'次の問題へ')+'</button><div class="pair"><button id="again">もう一度</button><button id="list">問題を選ぶ</button></div>');
 $('next').onclick=()=>next<0?home():begin(next);
 $('view').onclick=postcard;$('again').onclick=()=>begin(stage,true);$('list').onclick=choose;
}
$('panel').oncancel=e=>{if(won&&!$('play').hidden){e.preventDefault();home()}};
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
board.onlostpointercapture=board.onpointercancel=board.onpointerup=e=>{if(drag?.id===e.pointerId)drag=null};
board.onclick=e=>{if(!e.detail&&e.target.dataset.cell!=null)step(+e.target.dataset.cell)};
document.addEventListener('keydown',e=>{
 if($('play').hidden||$('panel').open||won)return;
 const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-level.w,ArrowDown:level.w}[e.key];
 if(d){e.preventDefault();step(path.at(-1)+d)}
});
home();
