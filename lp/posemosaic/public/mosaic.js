'use strict';

const PM_IC=body=>'<svg viewBox="0 0 48 48" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">'+body+'</svg>';
window.SITE={
  key:'posemosaic',name:'ポーズモザイク',
  terms:['・へやの写真とニックネームは、へやのリンク（コード）を知っている人ならだれでも見られます。','・写る人の許可なく撮影・投稿しないでください。','・へやと写真に保存期限はありません。削除したいときは「お問い合わせ」から依頼してください。'],
  privacy:['・へやの設定（絵・マスの数・名前）と、各マスの写真・ニックネーム。保存期限はなく、自動では削除されません。'],
  tutorial:[
    {ic:PM_IC('<rect x="7" y="7" width="34" height="34" rx="5"/><path d="M24 7v34M7 24h34"/>'),t:'絵とマスの数を選ぶ',d:'４・９・16マスから選んで、へやをつくろう。ひとりで何マス撮ってもOK。'},
    {ic:PM_IC('<path d="M20 28l8-8M17 24l-4 4a5 5 0 0 0 7 7l4-4M31 24l4-4a5 5 0 0 0-7-7l-4 4"/>'),t:'参加する人を招待',d:'リンクか５文字のコードを送ろう。知っている人は写真を見られるから、参加する人だけに教えてね。'},
    {ic:PM_IC('<circle cx="24" cy="14" r="5"/><path d="M24 19v12M7 14q15 19 34 0M18 42l6-11 6 11"/>'),t:'＋を押してポーズ！',d:'線に体を合わせよう。「自由」のマスは好きなポーズで。写真を確認して、へやに送ろう。'},
    {ic:PM_IC('<path d="M24 14c-3-6-13-6-14 1-1 6 6 12 14 19 8-7 15-13 14-19-1-7-11-7-14-1z"/>'),t:'そろったら完成！',d:'画像を保存しよう。自分のマスは、撮ったときと同じブラウザで撮りなおせるよ。'}
  ]
};
$('privacy').onclick=()=>{
  const rows=LG_PRIV();
  rows.find(([key])=>key.startsWith('4.'))[1]='・Supabase（データの保存と匿名ログイン）\n・Cloudflare Pages（サイトの配信）\n写真を他のアプリに送るときは、端末の共有機能を使います。';
  rows.find(([key])=>key.startsWith('5.'))[1]='へや、写真、ニックネームは期限を設けずに保存します。削除を希望する場合は「お問い合わせ」から、へやのリンクと削除したいマスの位置をお知らせください。';
  lgSheet('プライバシーポリシー',lgDoc(rows));
};
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const validCode=code=>/^[A-Z0-9]{5}$/.test(code);
const networkMessage='通信を確認して、もう一度試してね。';
const PM_TOK=(()=>{
  const token=ls.get('pogo_tok','');
  if(typeof token==='string'&&token.length>=16)return token;
  const next=Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
  ls.set('pogo_tok',next);
  return next;
})();
let ROOM=null,PICS={},generation=0;
const mine=()=>ls.get('pogo_mine2',{})[ROOM?.code]||[];
function addMine(i){
  const all=ls.get('pogo_mine2',{}),list=all[ROOM.code]||[];
  if(!list.includes(i))list.push(i);
  all[ROOM.code]=list;
  ls.set('pogo_mine2',all);
}
const recent=()=>ls.get('pogo_recent',[]).filter(x=>x&&validCode(x.c));
function remember(code,title,mark,cols){
  ls.set('pogo_recent',[{c:code,t:title||'',m:mark,n:cols,at:Date.now()},...recent().filter(x=>x.c!==code)].slice(0,8));
}
async function call(fn,params){
  if(!sb)throw new Error('プログラムを読み込めません。ページを再読み込みしてね。');
  let data;
  try{
    const query=sb.rpc(fn,params);
    const controller=new AbortController();
    const limit=setTimeout(()=>controller.abort(),fn==='pogo_set_tile'?22000:12000);
    try{
      const response=await (query.abortSignal?query.abortSignal(controller.signal):query);
      if(response.error)throw response.error;
      data=response.data;
    }finally{clearTimeout(limit)}
  }catch{throw Object.assign(new Error(networkMessage),{transport:true})}
  if(!data?.ok)throw new Error(data?.msg||networkMessage);
  return data;
}
function view(id){
  show(id);
  $('footer').hidden=!['vHome','vDone','artPrint'].includes(id);
  $('mainLink').href=atsumaruURL(id==='vDone'?'posemosaic_done':'posemosaic_home');
}
function clearRoom(){
  generation++;
  if(ROOM){clearTimeout(ROOM.poll);clearTimeout(ROOM.finish)}
  ROOM=null;
  PICS={};
  for(const id of ['mcv','dcv'])$(id).width=1;
  $('tgrid').replaceChildren();
  $('rmCode').textContent=$('dnTitle').textContent=$('rmTitle').textContent='';
}
function home(){
  clearRoom();
  history.replaceState(null,'','./');
  view('vHome');
  renderRecent();
}
function renderRecent(){
  const items=recent(),box=$('recent');
  $('recentBox').hidden=!items.length;
  box.replaceChildren();
  items.forEach(x=>{
    const a=document.createElement('a');
    a.href='?r='+x.c;
    a.dataset.c=x.c;
    a.innerHTML=pmMarkSVG(pmMark(x.m),'currentColor',7)+'<span><b>'+esc(x.t||'みんなのモザイク')+'</b><small>'+x.c+' ・ '+(x.n*x.n)+'マス</small></span><em></em>';
    a.onclick=e=>{e.preventDefault();enterRoom(x.c)};
    box.append(a);
  });
  // The first recent room is the common return path. Avoid eight background queries.
  const first=box.firstElementChild;
  if(first)call('pogo_status',{p_code:items[0].c}).then(st=>{
    first.querySelector('em').textContent=st.filled+'/'+st.total;
  }).catch(()=>{});
}
$('demoPhoto').onclick=()=>{
  for(const anim of $('heroArt').getAnimations({subtree:true})){
    anim.cancel();anim.play();
  }
};
document.querySelectorAll('dialog').forEach(d=>{
  d.onclick=e=>{
    if(e.target.closest('[data-close]'))d.close();
    else if(e.target===d){
      const b=d.getBoundingClientRect();
      if(e.x<b.left||e.x>b.right||e.y<b.top||e.y>b.bottom)d.close();
    }
  };
});
$('joinOpen').onclick=()=>{
  $('joinError').textContent='';
  $('join').showModal();
  $('joinCode').select();
};
$('joinForm').onsubmit=e=>{
  e.preventDefault();
  const code=$('joinCode').value.normalize('NFKC').trim().toUpperCase();
  if(!validCode(code)){
    $('joinError').textContent='英数字を５文字入れてね。';
    $('joinCode').focus();
    return;
  }
  $('join').close();
  enterRoom(code);
};
$('mBack').onclick=$('rmHome').onclick=$('waitBack').onclick=home;
document.querySelector('.brand').onclick=e=>{
  e.preventDefault();
  if(!$('doMake').disabled)home();
};

// 絵の選択
const choice={mark:'heart',n:2};
function markPicker(){
  const count=poseLayout(pmMark(choice.mark),choice.n).free.size;
  $('makeHint').textContent=count?'自由ポーズは'+count+'マス。ひとり何枚でもOK。':'ひとりで何マス撮ってもOK。';
  for(const b of $('mkGrid').children){
    b.setAttribute('aria-pressed',b.dataset.m===choice.mark);
    const step=100/choice.n;
    const dots=Array.from({length:choice.n-1},(_,k)=>'M'+(k+1)*step+' 0v100M0 '+(k+1)*step+'h100').join('');
    b.querySelector('svg g').setAttribute('transform','translate(8 8) scale(.84)');
    b.querySelector('svg path:last-child.grid').setAttribute('d',dots);
  }
  for(const b of $('szSeg').children)b.setAttribute('aria-pressed',+b.dataset.n===choice.n);
}
$('mkGrid').innerHTML=PM_MARKS.map(m=>
  '<button data-m="'+m.id+'">'+pmMarkSVG(m,'currentColor',7).replace('</svg>','<path class="grid" stroke="#b89c81" stroke-dasharray="3 4" stroke-width="1.3" fill="none"/></svg>')+m.label+'</button>'
).join('');
$('szSeg').innerHTML=[2,3,4].map(n=>
  '<button data-n="'+n+'"><span class="squares" style="--n:'+n+'">'+'<i></i>'.repeat(n*n)+'</span>'+n*n+'マス</button>'
).join('');
for(const b of $('mkGrid').children)b.onclick=()=>{choice.mark=b.dataset.m;markPicker();hap()};
for(const b of $('szSeg').children)b.onclick=()=>{choice.n=+b.dataset.n;markPicker();hap()};
$('goMake').onclick=()=>{
  hap();markPicker();
  $('makeError').textContent='';
  view('vMake');
};
$('doMake').onclick=async()=>{
  const b=$('doMake'),title=$('mTitle').value.trim();
  if(b.disabled)return;
  for(const control of $('vMake').querySelectorAll('button,input'))control.disabled=true;
  b.textContent='つくっています…';
  $('makeError').textContent='';
  try{
    const {code}=await call('pogo_create',{p_mark:choice.mark,p_cols:choice.n,p_rows:choice.n,p_title:title||null});
    if(!validCode(code))throw new Error(networkMessage);
    remember(code,title,choice.mark,choice.n);
    $('mTitle').value='';
    enterRoom(code);
  }catch(e){$('makeError').textContent=e.message}
  finally{
    for(const control of $('vMake').querySelectorAll('button,input'))control.disabled=false;
    b.textContent='へやをつくる';
  }
};

// Room state is bound to a single visit. Don't apply replies from a prior visit.
const inRoom=room=>ROOM===room&&$('vRoom').classList.contains('on');
const ready=room=>room.tiles.size===room.total&&[...room.tiles].every(([i,t])=>PICS[i]?.el&&PICS[i].v===t.v);
function validate(st,code){
  const n=st.cols,slots=new Set();
  if(st.code!==code||![2,3,4].includes(n)||st.total!==n*n||!Array.isArray(st.tiles)||st.tiles.length!==st.filled)throw new Error(networkMessage);
  for(const t of st.tiles){
    if(!Number.isInteger(t.idx)||t.idx<0||t.idx>=st.total||slots.has(t.idx)||t.v==null)throw new Error(networkMessage);
    slots.add(t.idx);
  }
  return st;
}
async function enterRoom(code){
  clearRoom();
  const ticket=generation;
  history.replaceState(null,'','?r='+code);
  $('waitText').textContent='へやを開いています…';
  $('retryRoom').hidden=true;
  $('retryRoom').onclick=()=>enterRoom(code);
  view('vWait');
  try{
    const data=validate(await call('pogo_status',{p_code:code}),code);
    if(ticket!==generation)return;
    const {title,mark,cols,total}=data;
    remember(code,title,mark,cols);
    const room=ROOM={code,title,mark,cols,total,...guides(pmMark(mark),cols),
      tiles:new Map(),failed:new Set(),revision:0,pending:false,stamp:'',offline:false,filled:0};
    $('rmTitle').textContent=title||'みんなのモザイク';
    $('rmSub').textContent=pmMark(mark).label+'・'+total+'マス';
    $('rmCode').textContent=code;
    $('pgNum').textContent='';
    $('pgBar').style.width='0';
    $('netIssue').hidden=$('goDone').hidden=true;
    buildCells(room);
    view('vRoom');
    await refresh(room,data);
  }catch(e){
    if(ticket!==generation)return;
    view('vWait');
    $('waitText').textContent=e.message;
    $('retryRoom').hidden=false;
  }
}
function buildCells(room){
  const grid=$('tgrid');
  grid.style.setProperty('--n',room.cols);
  for(let i=0;i<room.total;i++){
    const b=document.createElement('button');
    b.disabled=true;
    b.dataset.i=i;
    b.className='tcell';
    b.onclick=()=>tapCell(i);
    grid.append(b);
  }
}
function drawMosaic(canvas,final=false,preview=null){
  const {cols:n,tiles,mark,gR}=ROOM;
  const unit=final?560:GPX,w=n*unit,gap=final?0:4;
  if(canvas.width!==w||canvas.height!==w)canvas.width=canvas.height=w;
  const g=canvas.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,w,w);
  const colors=['#fae5cc','#dcecf3','#f8e4e5','#dceee4'];
  for(let i=0;i<n*n;i++){
    const col=i%n,row=Math.floor(i/n),x=col*unit,y=row*unit;
    const pic=preview?.idx===i?preview.el:PICS[i]?.el;
    g.save();
    if(!final){rrect(g,x+gap,y+gap,unit-2*gap,unit-2*gap,14);g.clip()}
    if(pic)g.drawImage(pic,x,y,unit,unit);
    else{
      g.fillStyle=tiles.has(i)?'#efebe4':colors[(col+(row%2)*2+Math.floor(row/2))%4];
      g.fillRect(x,y,unit,unit);
      if(!tiles.has(i)&&!preview)g.drawImage(gR,x,y,unit,unit,x,y,unit,unit);
    }
    g.restore();
  }
  if(preview||(final&&$('outline').checked)){
    trace(g,pmMark(mark),w,preview?'rgba(105,35,26,.66)':'rgba(65,32,22,.28)',2.85);
    trace(g,pmMark(mark),w,'#fff5da',1.95);
  }
}
function paint(room,arrived=[]){
  drawMosaic($('mcv'));
  const owned=mine();
  for(const b of $('tgrid').children){
    const i=+b.dataset.i,p=PICS[i],mineHere=owned.includes(i);
    const prefix=(Math.floor(i/room.cols)+1)+'行目、左から'+(i%room.cols+1)+'番目。';
    b.className='tcell';
    b.disabled=false;
    let label;
    if(p?.el){
      b.classList.toggle('mine',mineHere);
      const name=mineHere?'あなた':p.name||'撮影ずみ';
      label=mineHere?'自分の写真を撮りなおす':name+'、撮影ずみ';
      b.innerHTML='<span class="lab">'+esc(name)+'</span>';
      if(!reduced()&&arrived.includes(i))b.classList.add('pop');
    }else if(room.tiles.has(i)){
      const failed=room.failed.has(i);
      b.classList.add(failed?'failed':'loading');
      b.disabled=!failed;
      label=failed?'写真を再読み込み':'写真を読み込み中';
      b.innerHTML=failed?'<span>写真あり</span>':'<span>読込中</span>';
    }else{
      const free=room.free.has(i);
      label=free?'自由なポーズで撮影':'線に合わせて撮影';
      b.classList.add('empty');
      const corner=free?0:room.corners[i];
      b.innerHTML='<span class="plus c'+corner+'"><svg viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/></svg></span>'+(free?'<span class="free">自由</span>':'');
    }
    b.setAttribute('aria-label',prefix+label);
  }
}
function showIssue(room){
  const count=room.failed.size;
  $('netIssue').hidden=!room.offline&&!count;
  $('netIssue').querySelector('span').textContent=room.offline?'更新できませんでした。':count?'写真を'+count+'枚読み込めません。':'';
}
function progress(room){
  const complete=ready(room);
  $('pgNum').textContent=room.filled+'/'+room.total;
  $('pgBar').style.width=room.filled/room.total*100+'%';
  $('rmNote').hidden=room.failed.size>0;
  $('rmNote').textContent=complete?'全マスそろったよ！':
    room.filled===room.total?'写真を読み込んでいます…':
    [...room.free].some(i=>!room.tiles.has(i))?'＋で撮影。「自由」は好きなポーズで！':'＋を押して、線に合わせてポーズ！';
  $('goDone').hidden=!complete;
  showIssue(room);
  if(complete&&!room.celebrated&&!ls.get('pogo_cf_'+room.code,0)){
    room.celebrated=true;
    if(!reduced())confetti(42,['#c42a21','#efbe51','#33837a','#599de0']);
    room.finish=setTimeout(()=>{
      if(inRoom(room)&&ready(room)&&$('shoot').hidden&&!document.hidden&&!document.querySelector('dialog[open],.lg-ov,.tut-ov'))openDone();
    },reduced()?0:950);
  }
}
async function tileImage(code,t){
  const data=await call('pogo_tile_img',{p_code:code,p_idx:t.idx});
  if(data.idx!==t.idx||data.v!==t.v||!/^data:image\/(?:jpeg|png|webp);base64,/i.test(data.img))throw new Error('写真を読み込めません。');
  const el=new Image();
  el.src=data.img;
  await el.decode();
  return {el,v:t.v,name:data.name};
}
async function sync(room,st,revision,retry){
  const active=()=>inRoom(room)&&room.revision===revision;
  const stamp=JSON.stringify(st.tiles.map(t=>[t.idx,t.v]));
  const changed=room.stamp!==stamp;
  if(!changed&&!retry&&!room.offline)return;
  room.offline=false;
  room.stamp=stamp;
  room.tiles=new Map(st.tiles.map(t=>[t.idx,t]));
  room.filled=st.tiles.length;
  for(const i of Object.keys(PICS))if(PICS[i].v!==room.tiles.get(+i)?.v)delete PICS[i];
  const tasks=st.tiles.filter(t=>!PICS[t.idx]);
  if(!changed&&!tasks.length){showIssue(room);return}
  room.failed.clear();
  // Reserve occupied cells before any photo request. Never offer failed images as empty.
  paint(room);progress(room);
  if(!tasks.length)return;
  let arrived=[],frame;
  const redraw=()=>{
    frame=null;
    if(!active())return;
    paint(room,arrived);
    arrived=[];
  };
  const worker=async()=>{
    while(active()&&tasks.length){
      const t=tasks.shift();
      try{
        const pic=await tileImage(room.code,t);
        if(!active())return;
        PICS[t.idx]=pic;
        arrived.push(t.idx);
      }catch{
        if(!active())return;
        room.failed.add(t.idx);
      }
      if(!frame)frame=requestAnimationFrame(redraw);
    }
  };
  await Promise.all(Array.from({length:Math.min(4,tasks.length)},worker));
  if(!active())return;
  if(frame){cancelAnimationFrame(frame);redraw()}
  progress(room);
}
function schedule(room){
  clearTimeout(room.poll);
  if(!inRoom(room)||document.hidden||!$('shoot').hidden)return;
  room.poll=setTimeout(()=>refresh(room),room.offline?7500:3500);
}
async function refresh(room=ROOM,st=null,retry=false){
  if(!room||!inRoom(room)||room.pending||!$('shoot').hidden)return;
  clearTimeout(room.poll);
  const revision=++room.revision;
  room.pending=true;
  try{
    const data=st||validate(await call('pogo_status',{p_code:room.code}),room.code);
    if(!inRoom(room)||room.revision!==revision)return;
    await sync(room,data,revision,retry);
  }catch{
    if(inRoom(room)&&room.revision===revision){
      room.offline=true;
      showIssue(room);
    }
  }finally{
    if(inRoom(room)&&room.revision===revision){
      room.pending=false;
      schedule(room);
    }
  }
}
$('retryTiles').onclick=()=>refresh(ROOM,null,true);
addEventListener('online',()=>refresh(ROOM,null,true));
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)clearTimeout(ROOM?.poll);
  else refresh(ROOM,null,true);
});
function tapCell(i){
  const room=ROOM;
  if(!inRoom(room)||!$('shoot').hidden)return;
  hap();
  if(room.tiles.has(i)){
    if(room.failed.has(i)){refresh(room,null,true);return}
    if(!PICS[i])return;
    if(!mine().includes(i)){toast(PICS[i].name?PICS[i].name+'さんの写真だよ':'このマスは撮影ずみだよ');return}
    $('replaceTile').onclick=()=>{
      $('retake').close();
      if(inRoom(room)&&mine().includes(i))openShoot(i);
    };
    $('retake').showModal();
    return;
  }
  openShoot(i);
}
window.onShootClosed=()=>{
  if(!ROOM)return;
  ROOM.revision++;
  ROOM.pending=false;
  refresh(ROOM,null,true);
};
async function samePhoto(code,i,jpeg,name){
  try{
    const tile=await call('pogo_tile_img',{p_code:code,p_idx:i});
    return tile.idx===i&&tile.img===jpeg&&(tile.name||'')===name;
  }catch{return false}
}
async function submitPose(i,jpeg,name){
  const room=ROOM;
  if(!room||!inRoom(room)||SH.idx!==i||!jpeg)throw new Error('もう一度撮りなおしてね。');
  const st=validate(await call('pogo_status',{p_code:room.code}),room.code);
  const current=st.tiles.find(t=>t.idx===i);
  // A dropped reply may hide a successful upload. Check the exact photo before resending.
  const received=SH.unconfirmed&&current&&await samePhoto(room.code,i,jpeg,name);
  if(!received){
    if(current&&(!mine().includes(i)||current.v!==room.tiles.get(i)?.v))throw new Error('このマスは更新されました。へやにもどって確認してね。');
    if(!inRoom(room)||SH.idx!==i)throw new Error('へやを開きなおしてね。');
    try{
      await call('pogo_set_tile',{p_code:room.code,p_idx:i,p_img:jpeg,p_name:name||null,p_tok:PM_TOK});
    }catch(error){
      if(!error.transport)throw error;
      SH.unconfirmed=true;
      if(!await samePhoto(room.code,i,jpeg,name))throw new Error('送信できたか確認できません。通信が戻ったら、もう一度押してね。');
    }
  }
  if(!inRoom(room))return;
  ls.set('pogo_name',name);
  addMine(i);
  // The old endpoint versions photos to the second. Invalidate even a same-second retake.
  delete PICS[i];
  room.stamp='';
  closeShoot(true);
  toast('写真をへやに送りました');
}
$('report').onclick=()=>openContact('削除の依頼・通報','');

// Invite links are private. Public posts use only a built-in shape and grid size.
function shareRoom(){
  const url=link({r:ROOM.code});
  $('shareCode').textContent=ROOM.code;
  $('copyText').hidden=true;
  $('copyNote').textContent='';
  $('nativeInvite').hidden=!navigator.share;
  $('nativeInvite').onclick=async()=>{
    try{await navigator.share({title:'ポーズモザイク',text:'一緒にポーズで絵をつくろう！',url})}
    catch(e){if(e.name!=='AbortError')$('copyNote').textContent='リンクをコピーして送ってね。'}
  };
  $('copyInvite').onclick=async()=>{
    try{await navigator.clipboard.writeText(url);$('copyNote').textContent='リンクをコピーしたよ'}
    catch{
      $('copyText').value=url;
      $('copyText').hidden=false;
      $('copyText').select();
      $('copyNote').textContent='リンクを長押ししてコピーしてね。';
    }
  };
  $('invite').showModal();
}
$('rmShare').onclick=$('dnShare').onclick=shareRoom;
function publicLinks(title,result,url,color){
 const args='&t='+encodeURIComponent(title)+'&r='+encodeURIComponent(result)+'&u='+encodeURIComponent(url)+'&c='+encodeURIComponent(color)
 const main='https://atsumaru-7sn.pages.dev/?lpshare=1'+args
 const box=$('publicArt'), links=box.querySelectorAll('a')
 links[0].href=main
 links[1].href=main+'&to=friends'
 links[2].href='https://tsunagaru-578.pages.dev/?share=1'+args
 box.hidden=false
}
function showPrint(){
  const [id,n]=String(qp('art')||'').split('.');
  const m=PM_MARKS.find(x=>x.id===id);
  if(!m||!['2','3','4'].includes(n))return false;
  const side=100/Number(n),paint=['#327772','#dc5343','#efa73d','#385381','#a74158'];
  const tiles=Array.from({length:n*n},(_,i)=>'<rect x="'+((i%n)*side+.45)+'" y="'+(Math.floor(i/n)*side+.45)+'" width="'+(side-.9)+'" height="'+(side-.9)+'" rx="2" fill="'+paint[i%5]+'"/>').join('');
  const print=$('artPrint');
  print.querySelector('h2').textContent='みんなでつないだ「'+m.label+'」';
  print.querySelector('.print').innerHTML=pmMarkSVG(m,'#fffbdf',5).replace('<g ',tiles+'<g ')+'<b>'+n*n+'マス 完成</b>';
  view('artPrint');
  return true;
}
function openDone(){
  if(!ROOM||!inRoom(ROOM)||!ready(ROOM)||!$('shoot').hidden)return;
  clearTimeout(ROOM.poll);clearTimeout(ROOM.finish);
  ROOM.revision++;
  ROOM.pending=false;
  ls.set('pogo_cf_'+ROOM.code,1);
  $('outline').checked=false;
  $('publicArt').open=false;
  const m=pmMark(ROOM.mark),n=ROOM.cols;
  $('dnTitle').textContent=ROOM.title||m.label+' ・ '+(n*n)+'マス';
  publicLinks('ポーズモザイク',n*n+'マスの「'+m.label+'」が完成！','https://posemosaic.pages.dev/?art='+m.id+'.'+n,'#c42a21');
  drawMosaic($('dcv'),true);
  view('vDone');
}
$('goDone').onclick=openDone;
$('outline').onchange=()=>drawMosaic($('dcv'),true);
$('dnBack').onclick=()=>{
  view('vRoom');
  $('dcv').width=1;
  refresh(ROOM,null,true);
};
$('dnSave').onclick=async()=>{
  const room=ROOM;
  if(!room||!ready(room)||$('dnSave').disabled)return;
  $('dnSave').disabled=$('outline').disabled=true;
  try{
    const blob=await toBlob($('dcv'));
    if(!blob)throw new Error();
    if(ROOM!==room||!$('vDone').classList.contains('on'))return;
    const shown=imgSheet(blob,'posemosaic.png','');
    const panel=document.querySelector('.img-ov');
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label','完成した画像を保存・送信');
    panel.querySelector('img').alt='保存するモザイク';
    document.querySelector('.wrap').inert=true;
    panel.onkeydown=e=>{
      if(e.key!=='Tab')return;
      if(e.shiftKey&&document.activeElement===$('imDl')){e.preventDefault();$('imX').focus()}
      else if(!e.shiftKey&&document.activeElement===$('imX')){e.preventDefault();$('imDl').focus()}
    };
    const send=$('imSh');
    if(send){
      send.textContent='画像だけを送る';
      send.onclick=async()=>{
        try{await navigator.share({files:[new File([blob],'posemosaic.png',{type:'image/png'})]})}
        catch(e){
          if(e.name!=='AbortError'){
            const msg=panel.querySelector('p');
            msg.setAttribute('role','alert');
            msg.textContent='送れませんでした。画像を端末に保存してから送ってね。';
          }
        }
      };
    }
    $('imDl').onclick=()=>hap();
    $('imDl').focus({preventScroll:true});
    await shown;
  }catch{toast('画像をつくれませんでした。もう一度試してね。')}
  finally{
    if($('shoot').hidden)document.querySelector('.wrap').inert=false;
    $('dnSave').disabled=$('outline').disabled=false;
    if($('vDone').classList.contains('on'))$('dnSave').focus({preventScroll:true});
  }
};
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||document.querySelector('dialog[open]')||!$('shoot').hidden)return;
  document.querySelector('.img-ov #imX,.lg-ov .lg-h button,.tut-ov .tut-x')?.click();
});
(function boot(){
  const code=(qp('r')||location.hash.slice(1)).trim().toUpperCase();
  if(validCode(code))enterRoom(code);
  else if(!showPrint()){view('vHome');renderRecent()}
})();
