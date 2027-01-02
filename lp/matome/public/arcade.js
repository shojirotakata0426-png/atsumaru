(()=>{
const posters=document.querySelector('.posters'), dots=[...document.querySelectorAll('.turn button')],reduce=matchMedia('(prefers-reduced-motion: reduce)')
const feature=posters.closest('.feature')
let advanceTimer,interacting=false,seen=false
const slide=i=>posters.scrollTo({left:i*posters.clientWidth,behavior:reduce.matches?'instant':'smooth'})
function rotateAfter(delay=6000){
 clearTimeout(advanceTimer)
 if(!seen||document.hidden||reduce.matches||interacting||feature.querySelector(':focus-visible'))return
 advanceTimer=setTimeout(()=>{
  const active=Math.round(posters.scrollLeft/posters.clientWidth)
  slide((active+1)%dots.length)
  rotateAfter()
 },delay)
}
dots.forEach((b,i)=>b.onclick=()=>{slide(i);rotateAfter(10000)})
feature.addEventListener('pointerdown',()=>{interacting=true;rotateAfter()})
for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,()=>{if(interacting){interacting=false;rotateAfter(10000)}})
feature.addEventListener('focusin',()=>rotateAfter())
feature.addEventListener('focusout',()=>requestAnimationFrame(()=>rotateAfter()))
new IntersectionObserver(([e])=>{seen=e.intersectionRatio>.45;rotateAfter()},{threshold:[0,.45,.5,1]}).observe(posters)
document.addEventListener('visibilitychange',()=>rotateAfter())
reduce.addEventListener('change',()=>{rotateAfter()})
posters.onscroll=()=>dots.forEach((b,i)=>b.setAttribute('aria-pressed',Math.round(posters.scrollLeft/posters.clientWidth)===i))
const canvas=document.querySelector('#snowfall'),c=canvas.getContext('2d')
canvas.width=920;canvas.height=460
let flakes=Array.from({length:68},()=>[Math.random()*920,Math.random()*460,Math.random()*2+.9,Math.random()*7])
let live=false,anim=0,t=0
function snow(now){
 if(now-t>38){
 const dt=Math.min(60,now-t);t=now;c.clearRect(0,0,920,460)
 for(const f of flakes){
  f[1]=(f[1]+dt*f[2]*.018)%460
  c.beginPath();c.fillStyle='rgba(255,249,230,'+(.23+.21*f[2])+')';c.arc(f[0]+14*Math.sin(now*.00085+f[3]),f[1],f[2],0,2*Math.PI);c.fill()
 }
 }
 anim=requestAnimationFrame(snow)
}
function sync(){cancelAnimationFrame(anim);if(live&&!document.hidden&&!reduce.matches)anim=requestAnimationFrame(snow)}
new IntersectionObserver(e=>{live=e[0].isIntersecting;sync()}).observe(canvas)
document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync)
const rank=document.getElementById('ranking')
function revealRank(){if(/^#(ranking$|claim=)/.test(location.hash))rank.open=true}
revealRank()
window.addEventListener('hashchange',revealRank)
const note=document.getElementById('ap-notice')
function showNote(){if(note.textContent.trim())rank.open=true}
new MutationObserver(showNote).observe(note,{childList:true,subtree:true,characterData:true})
showNote()
const cards=[...document.querySelectorAll('#list .site')]
const make='jishaku futae monkiri tsunagaru kodama karakuri machigai furudome posemosaic dotnenga post tree yose'.split(' ')
const quiz='kokoiro omikuji ichiji kentei koi santa mado atama'.split(' ')
const short={
 scrapbeast:'ゴミを食べてロボが進化',
 post:'質問を入れて返事をひらく',furudome:'雪の町をガラスに閉じ込めて',shikimusubi:'四季の遊びとひと筆48問',lunafelt:'カードを読む3Dポーカー',orrivaeq:'夕焼けの海岸を駆け抜ける',hoshidome:'星が隠れたら、勘でストップ',posemosaic:'ポーズをつないで一枚の絵に',karakuri:'動くしかけで手紙をつくる',tsuriai:'ぴたりと釣り合う場所を探す',machigai:'絵の中にちがいを仕込む',yukikoro:'雪玉を育てて陣取り勝負',yukimichi:'ひと筆で町じゅうに配達',passbomb:'答えたら次の人にパス！',mikanhockey:'湯のみでみかんを打ち合う',seenostop:'目標ぴったりで時計を止める',yomiai:'1が5に勝つ、5枚の心理戦',dotnenga:'ひと粒ずつ描く年賀状',santa:'今年は何の賞がもらえる？',omikuji:'筒をふって運だめし',ichiji:'今年の自分を漢字で表すと？',kokoiro:'100色から見つける心の色',kentei:'自分が主役のクイズを作る',koi:'恋のタイプとふたりの相性',atama:'名前でのぞく頭の中',mado:'生まれ変わったら何になる？',yose:'ひとことを集めて贈ろう',hayami:'光った瞬間にタップ！',tree:'思いを込めてツリーを飾る'
}
const trial=document.querySelector('.mast details')
Object.assign(short,{nagi:'波を重ねて舟をしずめる',jishaku:'磁石で砂鉄の模様をつくる',magari:'曲がった線の長さを見ぬく',futae:'左右で景色が変わる屏風',kohaku:'札をかえして紋をつくる',watashibune:'流れを変えて荷物を運ぶ',iromizu:'水路で色水をまぜるパズル',fukuwarai:'目かくしで顔をつくる',monkiri:'折って切ると光る紋の年賀状',fusumawari:'屋敷を分ける間取りパズル',kasahiraki:'骨をのばして和傘をひらく',tsunagaru:'写真や診断をシェア',kodama:'光の玉で鈴を鳴らそう',hitomezukan:'ふしぎな生きものを覚える',yukutoshi:'電飾をつないで窓をともす'})
const input=document.getElementById('lookup'),reset=document.getElementById('show-all')
const fold=s=>s.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,k=>String.fromCharCode(k.charCodeAt(0)-96))
const keywords=new Map()
const needs=[new Set('hoshidome mikanhockey passbomb lunafelt watashibune yukikoro yomiai hitomezukan fukuwarai kasahiraki'.split(' ')),new Set('orrivaeq mikanhockey seenostop lunafelt yomiai'.split(' ')),new Set('shikimusubi watashibune iromizu yukimichi kasahiraki yukutoshi fusumawari'.split(' '))]
const options=Array.from(document.querySelectorAll('#occasion button'))
let selected=0,need=-1
options.forEach((b,j)=>b.onclick=()=>{need=need===j?-1:j;select(selected)})
const filters=[...document.querySelectorAll('#library [aria-pressed]')]
const storage={get(k){try{return sessionStorage.getItem('arcade.'+k)}catch{}},set(k,v){try{sessionStorage.setItem('arcade.'+k,v)}catch{}}}
for(const a of cards){
 const key=a.classList[1].slice(2);a.id=key
 a.dataset.cat=make.includes(key)?2:quiz.includes(key)?3:1
 keywords.set(a,fold([key,a.querySelector('.tx').textContent,short[key]].join(' ')))
 if(short[key]){a.title=a.querySelector('p').textContent;a.querySelector('p').textContent=short[key]}
 if(trial&&['atama','hayami','kentei','koi','mado','post','tree','yose'].includes(key)){a.href='/'+key+'/';a.removeAttribute('title')}
}
document.querySelectorAll('[data-key]').forEach(a=>{a.href=document.getElementById(a.dataset.key).href})
function select(i){
 selected=i
 const terms=fold(input.value).trim().split(/\s+/)
 filters.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 let n=0
 for(const a of cards){
  a.hidden=(need>=0&&!needs[need].has(a.id))||(i!==0&&i!==+a.dataset.cat)||!terms.every(word=>keywords.get(a).includes(word))
  if(!a.hidden)n++
 }
 document.getElementById('siteCount').textContent=n+'作品'
 options.forEach((b,j)=>b.setAttribute('aria-pressed',need===j))
 document.getElementById('noWorks').hidden=n>0
 reset.hidden=n>0&&need<0&&!input.value&&!i
 document.getElementById('roll').disabled=!n
 storage.set('cat',i)
}
input.oninput=()=>select(selected)
reset.onclick=()=>{input.value='';need=-1;select(0);input.focus()}
filters.forEach((b,i)=>b.onclick=()=>select(i))
const hash=location.hash.slice(1)
let cat=hash?Number(storage.get('cat'))||0:0
const back=cards.find(a=>a.id===hash)
select(back&&+back.dataset.cat!==cat?0:cat)
if(back)requestAnimationFrame(()=>back.scrollIntoView({block:'center'}))
let pick
document.getElementById('roll').onclick=()=>{
 const visible=cards.filter(a=>!a.hidden),pool=visible.length===1?visible:visible.filter(a=>a!==pick)
 if(!pool.length)return
 pick?.classList.remove('pick')
 pick=pool[Math.floor(Math.random()*pool.length)]
 pick.classList.add('pick');pick.focus({preventScroll:true});pick.scrollIntoView({behavior:reduce.matches?'instant':'smooth',block:'center'})
}
if(trial)document.addEventListener('click',e=>{if(!trial.contains(e.target))trial.open=false})
})()
