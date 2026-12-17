(() => {
 'use strict';
 const $=id=>document.getElementById(id), body=$('ap-body'), action=$('ap-action');
 const games={
   stack:['ツミアゲ！','10段ごとに1pt。100段で10pt','https://atsumaru-7sn.pages.dev/?from=matome_stack&asobi=stack'],
   hockey:['こたつホッケー','CPUに勝つと、弱い順に5・10・25・50pt。おにで50pt','https://mikanhockey.pages.dev/'],
   star:['星止め','1人で全3回の合計6点ごとに1pt','https://hoshidome.pages.dev/?asobi=star'],
   shiki:['四季むすび','1問2pt。同じ日に全24問でさらに2pt','https://shikimusubi-atm.pages.dev/'],
   race:['ORRIVAEQ Q47','標準の海岸コースは完走10pt、CPU戦は5位から順に10・15・20・30・50pt。設定変更時は回数と時間のみ','https://orrivaeq.pages.dev/']
 };
 const ids={hockey:'mikanhockey',star:'hoshidome',shiki:'shikimusubi',race:'orrivaeq'};
 const special=['ツミアゲ！で100段','おにCPUに勝つ','星止めで合計270点','1日で全24問クリア','Q47のCPU戦で1位','同じ日に5本すべてで得点'];
 const html=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
 const fmt=n=>Number(n).toLocaleString('ja-JP');
 let lastLoad=0,clearNote,loading;
 let tab='week',last='week',data,expanded=false,seq=0,key,stored=false,pending='';
 const hash=location.hash.match(/^#claim=([\w.-]+(?:~[\w.-]+){0,9})$/);
 if(hash){
   pending=hash[1];history.replaceState(null,'','#ranking');
   try{sessionStorage.setItem('ap-pending',pending)}catch{}
 }
 try{
   key=localStorage.getItem('ap-key-v1');
   if(!/^[a-f0-9]{64}$/.test(key||'')){
     key=newKey();localStorage.setItem('ap-key-v1',key);
   }
   stored=localStorage.getItem('ap-key-v1')===key;
   pending=pending||sessionStorage.getItem('ap-pending')||'';
 }catch{}
 function newKey(){return Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')}
 if(!key)key=newKey();
 async function api(path,args={}){
   const ctrl=new AbortController(), timer=setTimeout(()=>ctrl.abort(),12000);
   try{
     const r=await fetch('https://asobi-league.nkm26.workers.dev/'+path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal,body:JSON.stringify({key,join:stored,all:last==='all',...args})});
     if(!r.ok)throw Object.assign(Error(),{code:r.status});
     return await r.json()
   }finally{clearTimeout(timer)}
 }
 function notice(s,hide=false){clearTimeout(clearNote);$('ap-notice').textContent=s;if(hide)clearNote=setTimeout(()=>notice(''),4000)}
 function name(p){
   return '<div><small class="ap-title">'+html(p.title)+'</small><b>'+html(p.name)+'</b><em> #'+html(p.tag)+'</em></div>'
 }
 function activity(p){
   const a=p.activity||{plays:0,ms:0,round:0,time:0};
   const seconds=Math.floor(a.ms/1000);
   return '<div class="ap-bonus"><div>今日のプレイ <strong>＋'+(a.round+a.time)+'pt</strong></div>'+
     '<div><span>回数 <b>'+a.plays+'回</b> <small>＋'+a.round+'pt</small></span>'+
     '<span>時間 <b>'+Math.floor(seconds/60)+'分'+String(seconds%60).padStart(2,'0')+'秒</b> <small>＋'+a.time+'pt</small></span></div></div>';
 }
 function mine(){
   const p=data.me, next=data.tiers.findIndex(v=>v>p.total);
   $('ap-me').innerHTML='<div class="ap-person">'+name(p)+'<button id="ap-edit">称号を見る ›</button></div>'+
    '<div class="ap-numbers">'+[[last==='all'?'通算順位':'週間順位',p.rank?fmt(p.rank):'—','位'],['今週',fmt(p.weekly),'pt'],['通算',fmt(p.total),'pt']].map(([t,v,u])=>'<div><small>'+t+'</small><b>'+v+'</b><span>'+u+'</span></div>').join('')+'</div>'+
    (next>0?'<div class="ap-progress"><progress value="'+p.total+'" max="'+data.tiers[next]+'" aria-label="次の称号までの進み具合"></progress>「'+html(data.titles[next])+'」まであと '+(data.tiers[next]-p.total)+'pt</div>':'');
   $('ap-me').insertAdjacentHTML('beforeend',activity(p));
   $('ap-edit').onclick=()=>select('titles');
 }
 function list(){
   const rows=data.rows.slice(0,expanded?50:3);
   body.innerHTML='<div class="ap-flex"><small class="ap-sub">'+fmt(data.count)+'人 ・ '+(last==='week'?'月曜0時に更新':'これまでの合計')+'</small><button id="ap-refresh">順位を更新</button></div>'+
    (rows.length?rows.map(p=>'<div class="ap-row'+(p.mine?' mine':'')+'" data-place="'+p.rank+'"><i aria-label="'+p.rank+'位">'+p.rank+'</i>'+name(p)+'<strong>'+fmt(p.points)+'<span>pt</span></strong></div>').join(''):
     '<div class="ap-empty">最初の1人になろう！<small class="ap-sub">'+(last==='week'?'今週の':'')+'記録はまだありません</small></div>')+
    (data.rows.length>3?'<button class="ap-more" id="ap-more">'+(expanded?'上位3人に戻す':'上位'+data.rows.length+'人を見る')+'</button>':'');
   $('ap-refresh').onclick=()=>load();
   if($('ap-more'))$('ap-more').onclick=()=>{expanded=!expanded;list()};
 }
 function playUrl(g){return games[g][2]+(data?.passes?.[g]?'#ap='+data.passes[g]:'')}
 function challenges(){
   const enabled=!!data?.passes;
   body.innerHTML='<p class="ap-sub"><b>1回で1pt、合計1分ごとに1pt。</b><br>5本合計で1日10回・20分まで加点。終了したプレイの操作時間が対象。休憩中や放置した時間は除くよ。</p><p class="ap-sub">記録は別枠で1本につき1日50pt。今日のベストとの差額が入り、毎日0時にリセット（日本時間）。</p>'+
    (enabled?'<p class="ap-sub">ここから遊ぶと自動で参加。名前・称号・ポイントが公開されるよ。記録はこのブラウザ専用です。</p>':'<p class="ap-error">今は自動で記録できません。ゲームはそのまま遊べます。</p>')+
    Object.entries(games).map(([g,[label,desc]])=>'<a class="ap-game" href="'+html(playUrl(g))+'"><div><b>'+label+'</b><small>'+desc+'</small></div><strong>'+(enabled?(data.me.today[g]||0)+'/50':'遊ぶ')+'</strong></a>').join('')+
    '<p class="ap-sub">今日の獲得分を表示。ブラウザのデータを消すと記録を引き継げません。アツマルのGとは別のポイントです。</p>';
 }
 function titles(){
   const p=data.me;
   const options=(arr,selected)=>arr.map((n,i)=>'<option value="'+i+'" '+(i===selected?'selected':'')+'>'+html(n)+'</option>').join('');
   body.innerHTML=(p.total?'<label for="ap-first">ランキングの名前</label><div class="ap-flex"><select id="ap-first">'+options(data.nick1,p.nick>>4)+'</select><select id="ap-second" aria-label="名前の後半">'+options(data.nick2,p.nick%16)+'</select></div>'+
   '<label for="ap-title">表示する称号</label><select id="ap-title"><option value="-1">自動で選ぶ</option>'+p.owned.map(i=>'<option value="'+i+'" '+(i===p.chosen?'selected':'')+'>'+html(data.titles[i])+'</option>').join('')+'</select><button id="ap-save" class="ap-more">名前と称号を保存</button>':'<p class="ap-sub">1pt以上獲得すると、名前と称号を選べるよ。</p>')+
   '<p>獲得した称号　'+p.owned.length+' / '+data.titles.length+'</p>'+
   data.titles.map((n,i)=>'<div class="ap-award'+(p.owned.includes(i)?' owned':'')+'"><b>'+(p.owned.includes(i)?'✓ ':'')+html(n)+'</b><small>'+(i<data.tiers.length?(i?'通算'+fmt(data.tiers[i])+'pt':'最初の称号'):special[i-data.tiers.length])+'</small></div>').join('');
   if($('ap-save'))$('ap-save').onclick=()=>load({nick:Number($('ap-first').value)*16+Number($('ap-second').value),chosen:Number($('ap-title').value)});
 }
 function paint(){
   document.querySelectorAll('#ranking [data-tab]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.tab===tab));
   action.innerHTML=(tab==='games'?'ランキングに戻る':'ポイントを集める')+' <span>›</span>';
   if(data)mine();
   if(tab==='games')challenges();
   else if(data){if(tab==='titles')titles();else list()}
 }
 function select(v){
   tab=v;expanded=false;
   if(['week','all'].includes(v)&&last!==v){
     last=v;data=null;body.textContent='順位を読み込み中…';load()
   }else if(!data&&tab!=='games')load();
   paint();
 }
 function load(edit){loading=refresh(edit);return loading}
 async function refresh(edit){
   const id=++seq;
   if(tab==='week'||tab==='all')$('ap-me').textContent='記録を更新中…';
   try{
     const d=await api(edit?'profile':'board',edit);
     if(id!==seq)return;
     data=d;lastLoad=Date.now();paint();
     if(edit)notice('名前と称号を保存しました',true);
     if(!stored)notice('記録を残すにはブラウザの保存を許可してね。');
     for(const [g,site] of Object.entries(ids)){
       const a=document.querySelector('.s-'+site);
       if(a){a.href=d.passes?playUrl(g):games[g][2].split('?')[0];a.querySelector('.tag').textContent='あそびばポイント対象'}
     }
   }catch{
     if(id!==seq)return;
     data=null;
     for(const [g,site] of Object.entries(ids)){
       const a=document.querySelector('.s-'+site);if(a)a.href=games[g][2].split('?')[0]
     }
     if(tab==='games')challenges();
     $('ap-me').innerHTML='<div class="ap-error">記録を読み込めませんでした。<button id="ap-retry">もう一度試す</button></div>';
     $('ap-retry').onclick=()=>load();
     if(!data&&tab!=='games')body.textContent='';
   }
 }
 async function boot(){
   if(pending&&stored){
     notice('記録を確認中…');
     const queue=pending.split('~').slice(-10);
     let added=0,expired=0;
     while(queue.length){
       try{const r=await api('claim',{coupon:queue[0]});added+=r.added}
       catch(e){if(e.code!==400)break;expired++}
       queue.shift();
       try{sessionStorage.setItem('ap-pending',queue.join('~'))}catch{}
     }
     pending=queue.join('~');
     if(pending)notice('未受取の記録があります。再読み込みしてね。');
     else if(added)notice('あそびば ＋'+added+'pt 獲得！',true);
     else notice(expired?'期限が過ぎたか、無効な記録です。':'記録済みです。');
   }
   await load()
 }
 document.querySelectorAll('#ranking [data-tab]').forEach(el=>el.onclick=()=>select(el.dataset.tab));
 action.onclick=()=>{select(tab==='games'?last:'games');$('ranking').scrollIntoView({block:'start'})};
 window.addEventListener('pageshow',e=>{if(e.persisted)load()});
 window.addEventListener('focus',()=>{if(data&&tab!=='titles'&&Date.now()-lastLoad>10000)load()});
 const initial=boot();
 // 読み込み中のタップでも、取得した本人の加点用リンクを使う。
 document.addEventListener('click',async e=>{
   if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   const a=e.target.closest('a');
   if(!a||!stored)return;
   const g=Object.keys(games).find(g=>a.origin===new URL(games[g][2]).origin && (a.classList.contains('site')||a.classList.contains('ap-game')));
   if(!g)return;
   if(data?.passes&&Date.now()-lastLoad<10800000)return;
   e.preventDefault();
   notice('記録を準備中…',true);
   if(!lastLoad)await initial;
   if(!data?.passes||Date.now()-lastLoad>=10800000)await load();
   location.assign(playUrl(g));
 });
})();
