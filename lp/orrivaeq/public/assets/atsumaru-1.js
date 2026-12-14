// アツマルとのつながり：アカウント連携・今日／歴代ランキング・完走報酬
// サーバーの関数（RPC）だけを呼ぶ。G はサーバーでしか増えない。
(function(){
'use strict';
var SB_URL='https://xzofibxlfescszjhrjyd.supabase.co',SB_KEY='sb_publishable_cYyr1WV1gKj2rJiH7pp_5A_0Azg4lpl';
var SITE='orrivaeq',AM='https://atsumaru-7sn.pages.dev/';
var sb=null,ready=null,linked=null,tok=null,tokP=null,tab={day:true,mode:'solo'};
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function ls(k,v){try{if(v===undefined)return localStorage.getItem('orrivaeq.am/'+k);localStorage.setItem('orrivaeq.am/'+k,v)}catch(e){return null}}
function fmt(ms){ms=Math.max(0,ms|0);var m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,t=ms%1000;return m+':'+String(s).padStart(2,'0')+'.'+String(t).padStart(3,'0')}
function myName(){return(ls('name')||'').slice(0,10)}

var css='#amx-row{display:flex;gap:8px;margin-top:10px}#amx-row button{flex:1;height:36px;border:1px solid #ffffff42;background:#ffffff12;border-radius:3px;font-size:12px;letter-spacing:.04em;color:#ebedf1}'+
'#amx-link b{color:#ffd188;font-weight:700}'+
'#amx{position:absolute;inset:0;display:none;place-items:center;background:#04080dc4;z-index:6;touch-action:pan-y}#amx.open{display:grid}'+
'#amx .sheet{width:min(440px,94vw);max-height:90dvh;display:block}#amx h3{margin:6px 0 12px}'+
'#amx .tabs{display:flex;border-bottom:1px solid #ffffff36;margin-bottom:6px}#amx .tabs button{flex:1;height:36px;color:#e0e4eaad;font-size:12px;position:relative}#amx .tabs .chosen{color:#fff}'+
'#amx ol{list-style:none;margin:0;padding:0;font-size:13px}#amx li{display:flex;gap:10px;align-items:center;border-top:1px solid #ffffff1f;padding:8px 2px}#amx li.me{background:#eb3d1d26}'+
'#amx li em{font:600 12px var(--num,monospace);font-style:normal;width:2.2em;color:#c7cbd2}#amx li span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#amx li b{font:600 14px var(--num,monospace)}'+
'#amx li small{font-size:10px;color:#8be3c4;margin-left:6px;letter-spacing:.06em}'+
'#amx .note{font-size:12px;color:#aab1bb;line-height:1.7;margin:10px 0 0}#amx .empty{padding:18px 0;color:#aab1bb;font-size:13px;text-align:center}'+
'#amx label.nm{display:block;border:0;padding:12px 0 0;font-size:12px;color:#c7cbd2}#amx input.amx-in{appearance:auto;-webkit-appearance:none;display:block;width:100%;height:40px;margin-top:6px;border-radius:3px;border:1px solid #ffffff42;background:#0b1018;color:#fff;font:600 15px var(--ui,system-ui);padding:0 10px;touch-action:auto;user-select:text;-webkit-user-select:text}#amx input.amx-in:before{display:none}'+
'#amx .row2{display:flex;gap:8px;margin-top:14px}#amx .row2 button{flex:1}'+
'.amx-stat b small{font-size:11px;color:#c7cbd2;margin-left:4px}.amx-g b{color:#ffd188}'+
'#amx-foot{font-size:11px;line-height:1.7;color:#aab1bb;text-align:center;margin-top:14px;grid-column:1/-1}#amx-foot a{color:#b3e4ff}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

function loadSb(){if(ready)return ready;ready=new Promise(function(res,rej){
  var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';s.async=true;
  s.onload=async function(){try{sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,storageKey:'orrivaeq-auth'}});
    var g=await sb.auth.getSession();if(!g.data.session){var r=await sb.auth.signInAnonymously();if(r.error)throw r.error}res(sb)}catch(e){rej(e)}};
  s.onerror=function(){rej(new Error('net'))};document.head.appendChild(s)});return ready}
async function rpc(n,a){await loadSb();var r=await sb.rpc(n,a||{});if(r.error)throw r.error;return r.data}

// ホームに「ランキング」「アツマルとつなぐ」
function injectHome(){var h=$('home');if(!h||$('amx-row'))return;var row=document.createElement('div');row.id='amx-row';
  row.innerHTML='<button id="amx-rank">ランキング</button><button id="amx-link">アツマルとつなぐ</button>';
  var after=h.querySelector('#settings');after?h.insertBefore(row,after):h.appendChild(row);
  $('amx-rank').onclick=function(){openBoard()};$('amx-link').onclick=function(){linkClick()};paintLink()}
function paintLink(){var b=$('amx-link');if(!b)return;b.innerHTML=linked?'<b>'+esc(linked.name)+'</b> でつないでいます':'アツマルとつなぐ'}
function linkClick(){if(linked){sheet('<div class="kicker">ATSUMARU</div><h3>アツマルとつないでいます</h3><p>名前は <b>'+esc(linked.name)+'</b> でランキングにのります。完走するたびに 10G（1日 50G まで）がアツマルにとどきます。</p><div class="row2"><button class="sub" id="amx-off">つなぐのをやめる</button><button class="action" id="amx-close">とじる</button></div>');
    $('amx-off').onclick=async function(){try{await rpc('lp_link_off',{p_site:SITE});linked=null;paintLink();close()}catch(e){close()}};$('amx-close').onclick=close;return}
  sheet('<div class="kicker">ATSUMARU</div><h3>アツマルとつなぐ</h3><p>アツマルのアカウントとつなぐと、アツマルの名前でランキングにのり、完走するたびに <b>10G</b>（1日 <b>50G</b> まで）がもらえます。</p><p class="note">アツマルのページが開きます。ログインしていれば、確認のあとここにもどってきます。</p><div class="row2"><button class="sub" id="amx-close">やめる</button><button class="action" id="amx-go">アツマルを開く</button></div>');
  $('amx-close').onclick=close;$('amx-go').onclick=function(){location.href=AM+'?from=orrivaeq_link&lplink='+SITE}}

// ランキング
function openBoard(){sheet('<div class="kicker">RANKING</div><h3>ランキング</h3><div class="tabs" id="amx-t1"><button data-d="1">今日</button><button data-d="0">歴代</button></div><div class="tabs" id="amx-t2"><button data-m="solo">タイムアタック</button><button data-m="race">CPUレース</button></div><div id="amx-list"><div class="empty">読みこみ中…</div></div>'+
  (linked?'':'<label class="nm">ランキングの名前（10文字まで）<input class="amx-in" id="amx-name" maxlength="10" autocomplete="off" placeholder="ななし"></label>')+
  '<p class="note">'+(linked?'アツマルの名前でのっています。':'アツマルとつなぐと、アツマルの名前でのります。')+'今日のランキングは毎日0時（日本時間）にリセット。</p><div class="row2"><button class="action" id="amx-close">とじる</button></div>');
  var ni=$('amx-name');if(ni){ni.value=myName();ni.oninput=function(){ls('name',ni.value.slice(0,10))};['keydown','keyup','keypress'].forEach(function(t){ni.addEventListener(t,function(e){e.stopPropagation()})})}
  $('amx-close').onclick=close;
  document.querySelectorAll('#amx-t1 button').forEach(function(b){b.onclick=function(){tab.day=b.dataset.d==='1';drawBoard()}});
  document.querySelectorAll('#amx-t2 button').forEach(function(b){b.onclick=function(){tab.mode=b.dataset.m;drawBoard()}});
  drawBoard()}
async function drawBoard(){document.querySelectorAll('#amx-t1 button').forEach(function(b){b.classList.toggle('chosen',(b.dataset.d==='1')===tab.day)});
  document.querySelectorAll('#amx-t2 button').forEach(function(b){b.classList.toggle('chosen',b.dataset.m===tab.mode)});
  var el=$('amx-list');if(!el)return;el.innerHTML='<div class="empty">読みこみ中…</div>';
  try{var d=await rpc('oq_board',{p_mode:tab.mode,p_daily:tab.day,p_limit:30});if(!$('amx-list'))return;
    var top=d&&d.top||[];if(!top.length){el.innerHTML='<div class="empty">'+(tab.day?'今日はまだ記録がありません。一番乗りをねらおう':'まだ記録がありません')+'</div>';return}
    el.innerHTML='<ol>'+top.map(function(r){return'<li'+(r.me?' class="me"':'')+'><em>'+r.rank+'</em><span>'+esc(r.name)+(r.linked?'<small>ATSUMARU</small>':'')+'</span><b>'+fmt(r.ms)+'</b></li>'}).join('')+'</ol>'+
      (d.me&&!top.some(function(r){return r.me})?'<ol><li class="me"><em>'+d.me.rank+'</em><span>あなた</span><b>'+fmt(d.me.ms)+'</b></li></ol>':'')+'<p class="note">'+d.total+'人が走りました</p>'}
  catch(e){el.innerHTML='<div class="empty">ランキングを読みこめませんでした</div>'}}

// シート
function sheet(html){var o=$('amx');if(!o){o=document.createElement('div');o.id='amx';o.onclick=function(e){if(e.target===o)close()};document.body.appendChild(o)}
  o.innerHTML='<div class="sheet">'+html+'</div>';o.classList.add('open')}
function close(){var o=$('amx');if(o)o.classList.remove('open')}

// 走行の受付と記録
addEventListener('q47:start',function(e){tok=null;var m=e.detail&&e.detail.mode;tokP=rpc('oq_start',{p_mode:m}).then(function(t){tok={t:t,m:m};return tok}).catch(function(){return null})});
addEventListener('q47:finish',async function(e){var d=e.detail||{},stats=$('stats');if(!stats)return;
  var line=function(label,val,cls){var r=document.createElement('div');r.className='amx-stat '+(cls||'');var b=document.createElement('b');b.innerHTML=val;r.append(label,b);stats.appendChild(r);return r};
  var wait=line('ランキング','送信中…');
  try{var t=await tokP;if(!t||t.m!==d.mode)throw new Error('tok');tokP=null;
    var r=await rpc('oq_finish',{p_tok:t.t,p_mode:d.mode,p_ms:d.ms,p_place:d.place||1,p_name:myName()});wait.remove();
    if(!r||!r.ok){line('ランキング',esc(r&&r.msg||'記録できませんでした'));return}
    if(r.day)line('今日の順位',r.day.rank+'位<small>/ '+r.total_day+'人</small>');
    if(r.all)line('歴代の順位',r.all.rank+'位<small>/ '+r.total_all+'人</small>');
    if(r.linked)line('完走ボーナス',r.g?'+'+r.g+'G<small>今日 '+r.g_today+' / 50G</small>':'今日は上限<small>50 / 50G</small>','amx-g');
    else{var x=line('アツマルとつなぐ','完走で10G','amx-g');x.style.cursor='pointer';x.onclick=linkClick}}
  catch(err){wait.querySelector('b').textContent='送信できませんでした'}});

// アツマルからもどってきたとき
async function boot(){injectHome();
  var m=location.hash.match(/amlink=([0-9a-f]{32,80})/);
  if(m){history.replaceState(null,'',location.pathname+location.search);try{linked=await rpc('lp_link_claim',{p_site:SITE,p_code:m[1]});paintLink();
      sheet('<div class="kicker">ATSUMARU</div><h3>つなぎました</h3><p><b>'+esc(linked.name)+'</b> の名前でランキングにのります。完走するたびに 10G（1日 50G まで）がアツマルにとどきます。</p><div class="row2"><button class="action" id="amx-close">走りに行く</button></div>');$('amx-close').onclick=close}
    catch(e){sheet('<h3>つなげませんでした</h3><p>'+esc(e&&e.message||'もう一度ためしてね')+'</p><div class="row2"><button class="action" id="amx-close">とじる</button></div>');$('amx-close').onclick=close}return}
  try{linked=await rpc('lp_link_me',{p_site:SITE});paintLink()}catch(e){}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
