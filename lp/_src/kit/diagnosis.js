/* ===== 共通キット（アツマルの仲間サイト） ===== */
const SB_URL='https://xzofibxlfescszjhrjyd.supabase.co',SB_KEY='sb_publishable_cYyr1WV1gKj2rJiH7pp_5A_0Azg4lpl';
/* =========================================================
   ★ 公開前にここだけ書きかえてください（7サイト共通）
   ========================================================= */
const ATSUMARU_URL='https://atsumaru-7sn.pages.dev/';   // アツマルの公開URL（最後は /）
const ATSUMARU_INV='';                               // あなたのアツマルID（招待として数えられます）
const OPERATOR='アツマル運営';                        // 運営者の表記（本名・屋号・ハンドルネーム）
const CONTACT_EMAIL='';                              // 問い合わせ用メール（空なら、サイト内フォームだけ）
const LEGAL_DATE='2026年11月9日';                     // 規約・ポリシーの制定日
const HUB_URL='https://matome-2f7.pages.dev/';                                 // まとめページのURL
const SITE_LIST=[                                    // 仲間サイトのURL（独立させたら書きかえ）
  ['watashibune','わたし舟','かじ板をまわして荷物を運ぶ、ふたりの川あそび','https://watashibune.pages.dev/'],
  ['iromizu','色水みち','水路をなぞって色水をまぜる、毎日の色まぜパズル','https://iromizu.pages.dev/'],
  ['fukuwarai','めかくし福笑い','顔をおぼえて、目かくしでパーツを置くお正月の腕だめし','https://fukuwarai-vu4.pages.dev/'],
  ['monkiri','あかり紋切り','折って切ってひらくと光る、紋切りの年賀状','https://akarimonkiri.pages.dev/'],
  ['fusumawari','ふすま割り','札の数だけ畳をかこむ、友だちに出題できる間取りパズル','https://fusumawari.pages.dev/'],
  ['kasahiraki','かさひらき','骨をのばして型紙に合わせる、ふたりでもひらける傘のパズル','https://kasahiraki.pages.dev/'],
  ['kodama','こだま箱','光の玉で鈴を鳴らして曲をつくる、音と光のおもちゃ','https://kodamabako.pages.dev/'],
  ['hitomezukan','ひとめ図鑑','ふしぎな生きものを数秒で覚えて見分ける、記憶の腕だめし','https://hitomezukan.pages.dev/'],
  ['yukutoshi','ゆく年の窓','電飾のひもをつないで窓を灯す、大みそかまでの毎日パズル','https://yukutoshi.pages.dev/'],
  ['karakuri','からくり便り','しかけが次のしかけを動かす、うごくカードを作って送る','https://karakuridayori.pages.dev/'],
  ['tsuriai','つりあい探偵','重さのつりあう一点をさがす腕だめし。毎日5件','https://tsuriai.pages.dev/'],
  ['orrivaeq','ORRIVAEQ Q47','夕暮れの海岸を走る3Dレース。ランキングつき','https://orrivaeq.pages.dev/'],
  ['hoshidome','星止め','見えなくなった星をぴったり止める（1〜3人）','https://hoshidome.pages.dev/'],
  ['machigai','まちがい工房','ちがいを仕込んで友だちに出題する、まちがいさがし','https://machigai.pages.dev/'],
  ['yukikoro','ゆきころ','雪玉をころがして大きくする、ふたりの読み合い勝負','https://yukikoro.pages.dev/'],
  ['furudome','ふるふるドーム','雪の町のスノードームをつくって、ふって、送る','https://furudome.pages.dev/'],
  ['posemosaic','ポーズモザイク','みんなのポーズで1まいの絵をつくる（4〜16人）','https://posemosaic.pages.dev/'],
  ['yukimichi','ゆきみち郵便','雪の町を一筆書きで配達する毎日パズル','https://yukimichi-c3p.pages.dev/'],
  ['ichiji','ことしの一字','10問で、あなたの2026年を漢字一字に','https://ichiji.pages.dev/'],
  ['kokoiro','ココロノイロ','100色から、あなたの心の色を診断','https://kokoiro.pages.dev/'],
  ['omikuji','おみくじ帖','筒をふって48枚の札から一枚。新年のおみくじ','https://omikujicho.pages.dev/'],
  ['passbomb','パスボム','言えたらパス、爆発したらアウト（3〜8人）','https://passbomb.pages.dev/'],
  ['mikanhockey','こたつホッケー','みかんを湯のみで打ち合う2人対戦（オンラインも）','https://mikanhockey.pages.dev/'],
  ['seenostop','せーのストップ','ぴったり◯.◯◯秒で止める、2〜8人オンライン','https://seenostop.pages.dev/'],
  ['yomiai','ヨミアイ','1〜5の札で読み合い勝負（オンラインも）','https://yomiai-3wt.pages.dev/'],
  ['dotnenga','ドット年賀状','ドット絵の年賀状をURLで送り合う','https://dotnenga.pages.dev/'],
  ['santa','サンタの通知表','10問で、今年のあなたをサンタが採点。48の賞','https://tsuchihyo-xze.pages.dev/'],
  ['kentei','トモダチ検定','友だちの「わかってる度」ランキング','https://kentei.pages.dev/'],
  ['post','ひみつポスト','匿名で質問が届く箱','https://post-cwx.pages.dev/'],
  ['koi','恋のしるべ','16タイプ恋愛診断','https://koi-e62.pages.dev/'],
  ['atama','アタマノナカ','名前で頭の中をのぞく','https://nonai.pages.dev/'],
  ['mado','ウマレカワリ','前世と動物の姿を診断','https://zense-7mi.pages.dev/'],
  ['yose','よせがき色紙','みんなで書く寄せ書き','https://yosegaki-epm.pages.dev/'],
  ['hayami','はんのうラボ','反射神経バトル','https://hayami.pages.dev/'],
  ['tree','ツリデコ','みんなで飾るクリスマスツリー','https://treedeco.pages.dev/']];
const PLATFORM_URL=HUB_URL+'hiroba/';                // みんなのひろば（作ったものを公開する場所）
/* ========================================================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let sb=null;try{sb=window.supabase.createClient(SB_URL,SB_KEY)}catch(e){console.warn(e)}
let ME=null;
async function ensureAuth(){if(ME)return ME;const{data:{session}}=await sb.auth.getSession();if(session){ME=session.user;return ME}const r=await sb.auth.signInAnonymously();if(r.error)throw r.error;ME=r.data.user||(r.data.session&&r.data.session.user);return ME}
const qp=k=>new URLSearchParams(location.search).get(k);
const base=()=>location.origin+location.pathname;
function link(params){const u=new URLSearchParams(params||{}).toString();return base()+(u?'?'+u:'')}
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
let _tt;function toast(m){let t=$('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=m;t.classList.add('on');clearTimeout(_tt);_tt=setTimeout(()=>t.classList.remove('on'),2400)}
function hap(n){if(quietUI()||navigator.userActivation?.hasBeenActive===false)return;try{navigator.vibrate&&navigator.vibrate(n||10)}catch(e){}}
function show(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('on',v.id===id));scrollTo({top:0,behavior:'instant'in document.documentElement.style?'instant':'auto'})}
function atsumaruURL(src){const p=['from='+encodeURIComponent(src)];if(ATSUMARU_INV)p.push('inv='+encodeURIComponent(ATSUMARU_INV));return ATSUMARU_URL+(ATSUMARU_URL.includes('?')?'&':'?')+p.join('&')}
function atsumaruCard(src,head,sub){return '<a class="atm" href="'+esc(atsumaruURL(src))+'" target="_blank" rel="noopener"><img class="atm-img" onerror="this.hidden=true;this.style.display=&quot;none&quot;" src="'+esc(ATSUMARU_URL.split('?')[0].replace(/\/?$/,'/'))+'atsumaru-party-game.jpg" alt="アツマル 友だちとすぐ遊べる無料パーティーゲーム" loading="lazy" width="1200" height="630"><small>ATSUMARU</small><b>'+esc(head||'友だちとリアルタイムで遊ぶなら')+'</b><span>'+esc(sub||'ワードウルフ・早押しクイズ・ポーカー・競馬・会社経営・バトル。友だちとすぐ遊べる無料のパーティーゲーム。登録10秒')+'</span><em>アツマルで遊ぶ（無料） →</em></a>'}
function siteKey(){return (window.SITE&&SITE.key)||''}
function siteName(){return (window.SITE&&SITE.name)||document.title}
function footer(){const others=SITE_LIST.filter(x=>x[0]!==siteKey());
  return '<div class="ft">'+(siteKey()==='hiroba'?'':'<a class="ft-plat" href="'+esc(PLATFORM_URL)+'"><b>みんなのひろば</b><span>みんなが作った検定・ツリー・質問箱をさがして遊ぼう</span><em>›</em></a>')+'<div class="ft-sites"><p>ほかにも遊べるサイト</p><div class="ft-grid">'+others.map(x=>'<a href="'+esc(x[3])+'"><b>'+esc(x[1])+'</b><span>'+esc(x[2])+'</span></a>').join('')+'</div><a class="ft-hub" href="'+esc(HUB_URL)+'">サイト一覧を見る ›</a></div>'+
  '<nav class="ft-nav">'+((window.SITE&&SITE.tutorial)?'<button data-lg="howto">使い方</button>':'')+'<button data-lg="terms">利用規約</button><button data-lg="privacy">プライバシー</button><button data-lg="contact">お問い合わせ</button></nav>'+
  '<p>'+esc(siteName())+' は <a href="'+esc(atsumaruURL('footer_'+siteKey()))+'" target="_blank" rel="noopener">アツマル</a> の仲間のサイトです<br>無料・登録不要 ／ 運営：'+esc(OPERATOR)+'</p></div>'}
/* ---- 規約・ポリシー・問い合わせ ---- */
const LG_TERMS=()=>{const n=siteName(),ex=(window.SITE&&SITE.terms)||[];return [
 ['はじめに','この利用規約（以下「本規約」）は、'+OPERATOR+'（以下「運営者」）が提供する「'+n+'」（以下「本サービス」）の利用条件を定めるものです。本サービスを利用した時点で、本規約に同意したものとみなします。'],
 ['第1条（利用条件）','本サービスは無料で利用できます。13歳未満の方は利用できません。18歳未満の方は、保護者の同意を得たうえで利用してください。'],
 ['第2条（禁止事項）','次の行為を禁止します。\n・他人への悪口、脅し、いやがらせ、差別的な表現\n・他人の個人情報（本名、住所、電話番号、学校名、SNSアカウントなど）を書き込むこと\n・他人になりすますこと\n・わいせつな表現、暴力的な表現\n・出会いを目的とした書き込み、金銭や物品のやりとりの勧誘\n・広告、宣伝、スパム、同じ内容の大量投稿\n・他人の著作権、肖像権、プライバシーを侵害すること\n・プログラムなどで自動的に投稿・操作すること\n・法令や公序良俗に反すること\n・本サービスの運営をさまたげること'],
 ['第3条（投稿された内容）','投稿された文章などの権利は、投稿した人に残ります。ただし運営者は、本サービスの提供と改善、紹介のために、投稿を無償で表示・保存・加工できるものとします。投稿内容についての責任は、投稿した人が負います。'],
 ['第4条（削除と利用の制限）','運営者は、禁止事項にあたる、またはその恐れがあると判断した投稿を、予告なく削除できます。また、その利用者の利用を制限できます。削除の理由についての問い合わせには、お答えできない場合があります。'],
 ['第5条（サービスの変更・停止）','運営者は、予告なく本サービスの内容を変更し、または提供を停止・終了できます。これによって生じた損害について、運営者は責任を負いません。'],
 ['第6条（免責）','本サービスの診断や結果は、楽しむためのものであり、正確さや科学的な根拠を保証するものではありません。利用者どうし、または利用者と第三者との間で起きたトラブルについて、運営者は責任を負いません。ただし、運営者に故意または重大な過失がある場合はこの限りではありません。'],
 ['第7条（規約の変更）','運営者は、必要に応じて本規約を変更できます。変更後の規約は、本サービス上に表示した時点から効力を持ちます。'],
 ['第8条（準拠法と裁判管轄）','本規約は日本法に従って解釈します。本サービスに関して紛争が起きた場合は、運営者の所在地を管轄する裁判所を第一審の専属的合意管轄裁判所とします。']
].concat(ex.length?[['第9条（'+n+'のルール）',ex.join('\n')]]:[])};
const LG_PRIV=()=>{const n=siteName(),ex=(window.SITE&&SITE.privacy)||[];return [
 ['はじめに',OPERATOR+'（以下「運営者」）は、「'+n+'」（以下「本サービス」）での利用者の情報を、次のとおり取り扱います。'],
 ['1. 集める情報','・匿名ID：登録なしで使えるように、端末ごとに自動で発行する識別子です。名前やメールアドレスとは結びつきません。\n・入力した内容：ニックネーム、投稿した文章や回答、診断に入力した内容など'+(ex.length?'\n'+ex.join('\n'):'')+'\n・端末内の保存：設定や結果を、ブラウザの保存領域（localStorage）に保存します。この情報は運営者には送られません。\n・アクセス情報：サーバーの運用のため、IPアドレスやブラウザの種類などが、下記の外部サービスに記録されることがあります。\n・お問い合わせの内容と、返信先（入力された場合）'],
 ['2. 使う目的','・本サービスを提供するため（結果の表示、ランキング、メッセージの受け渡しなど）\n・禁止事項への対応、いたずらの防止のため\n・お問い合わせに対応するため\n・本サービスの改善のため'],
 ['3. 第三者への提供','法令にもとづく場合などを除き、本人の同意なく第三者に個人情報を提供しません。'],
 ['4. 利用している外部サービス','・Supabase（データの保存と匿名ログイン）\n・Cloudflare Pages（サイトの配信）\n・Google Fonts、jsDelivr（文字とプログラムの読みこみ）\nLINEやXへのシェアは、利用者がボタンを押したときだけ、それぞれのサービスに移動します。'],
 ['5. 保存期間と削除','データは本サービスの提供に必要な期間保存します。自分の投稿は、画面の削除ボタンから消せます。消せないものや、自分の情報をまとめて削除したい場合は、お問い合わせからご連絡ください。'],
 ['6. 未成年の方','18歳未満の方は、保護者の同意を得てから利用してください。'],
 ['7. お問い合わせ','本ポリシーについてのお問い合わせは、ページ下の「お問い合わせ」からご連絡ください。'],
 ['8. 改定','本ポリシーは、必要に応じて改定します。改定後の内容は、本サービス上に表示した時点から効力を持ちます。']]};
function lgSheet(title,html){const ov=document.createElement('div');ov.className='lg-ov';ov.innerHTML='<div class="lg-box"><div class="lg-h"><b>'+esc(title)+'</b><button aria-label="とじる">×</button></div><div class="lg-b">'+html+'</div></div>';document.body.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('on'));const close=()=>{ov.classList.remove('on');setTimeout(()=>ov.remove(),300)};ov.querySelector('.lg-h button').onclick=close;ov.onclick=e=>{if(e.target===ov)close()};return{ov,close}}
function lgDoc(arr){return arr.map(x=>'<h4>'+esc(x[0])+'</h4><p>'+esc(x[1]).replace(/\n/g,'<br>')+'</p>').join('')+'<p class="lg-d">制定日：'+esc(LEGAL_DATE)+'<br>運営者：'+esc(OPERATOR)+'</p>'}
function openLegal(k){if(k==='terms')lgSheet('利用規約',lgDoc(LG_TERMS()));else if(k==='privacy')lgSheet('プライバシーポリシー',lgDoc(LG_PRIV()));else if(k==='contact')openContact();else if(k==='howto'&&window.SITE&&SITE.tutorial)tutorial(SITE.tutorial,null,true)}
function openContact(kind,body){const{ov,close}=lgSheet('お問い合わせ','<p class="lg-n">不具合、削除の依頼、通報などはこちらから。内容は運営者だけが読みます。</p><label class="lbl">種類</label><select class="inp" id="ctK"><option>削除の依頼・通報</option><option>不具合の報告</option><option>ご意見・ご要望</option><option>その他</option></select><label class="lbl">内容</label><textarea class="inp" id="ctB" maxlength="1000" placeholder="削除してほしい場合は、ページのURLや内容をできるだけ具体的に書いてください"></textarea><label class="lbl">返信先（任意：メールアドレスなど）</label><input class="inp" id="ctR" maxlength="100" placeholder="返信が必要な場合だけ"><div style="margin-top:16px"><button class="btn" id="ctS">送信する</button></div>'+(CONTACT_EMAIL?'<p class="lg-n" style="margin-top:14px">メールでも受け付けています：<a href="mailto:'+esc(CONTACT_EMAIL)+'">'+esc(CONTACT_EMAIL)+'</a></p>':''));
  if(kind)ov.querySelector('#ctK').value=kind;if(body)ov.querySelector('#ctB').value=body;
  ov.querySelector('#ctS').onclick=async()=>{const b=ov.querySelector('#ctB').value.trim();if(b.length<5){toast('内容を書いてね');return}const btn=ov.querySelector('#ctS');btn.disabled=true;btn.textContent='送信中…';
    try{await ensureAuth();const{data,error}=await sb.rpc('sx_contact',{p_site:siteKey(),p_kind:ov.querySelector('#ctK').value,p_body:b+'\n\n[ページ] '+location.origin+location.pathname,p_reply:ov.querySelector('#ctR').value.trim()});if(error)throw error;if(data==='slow'){toast('ちょっと時間をおいてね');btn.disabled=false;btn.textContent='送信する';return}close();toast('送信しました。ありがとう！')}catch(e){console.error(e);toast(friendlyErr(e));btn.disabled=false;btn.textContent='送信する'}}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lg]');if(b){e.preventDefault();hap();openLegal(b.dataset.lg)}});
/* ---- チュートリアル（steps: [{ic,t,d}]） ---- */
function tutorial(steps,key,force){if(!steps||!steps.length)return;const k='tut_'+(key||siteKey());if(!force&&ls.get(k,0))return;ls.set(k,1);let i=0;
  const ov=document.createElement('div');ov.className='tut-ov';document.body.appendChild(ov);
  const draw=()=>{const s=steps[i];ov.innerHTML='<div class="tut-box"><button class="tut-x" aria-label="とじる">スキップ</button><div class="tut-ic">'+(s.ic||'')+'</div><small>'+(i+1)+' / '+steps.length+'</small><h3>'+esc(s.t)+'</h3><p>'+esc(s.d).replace(/\n/g,'<br>')+'</p><div class="tut-dots">'+steps.map((_,j)=>'<i'+(j===i?' class="on"':'')+'></i>').join('')+'</div><div class="tut-btns">'+(i>0?'<button class="btn sub sm" data-t="b">もどる</button>':'')+'<button class="btn sm" data-t="n">'+(i===steps.length-1?'はじめる':'つぎへ')+'</button></div></div>';
    ov.querySelector('.tut-x').onclick=close;ov.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{hap();if(b.dataset.t==='b')i--;else if(i===steps.length-1){close();return}else i++;draw()})};
  const close=()=>{ov.classList.remove('on');setTimeout(()=>ov.remove(),300)};draw();requestAnimationFrame(()=>ov.classList.add('on'))}
/* ---- 通信状態 ---- */
addEventListener('offline',()=>toast('通信が切れています'));addEventListener('online',()=>toast('通信がもどりました'));
const IC={line:'<svg viewBox="0 0 24 24"><path d="M12 3C6.5 3 2 6.6 2 11c0 3.9 3.5 7.2 8.3 7.9.3.1.8.2.9.5.1.3.1.7 0 1l-.1.9c0 .3-.2 1 .9.5s5.9-3.5 8-6C21.3 14.3 22 12.7 22 11c0-4.4-4.5-8-10-8z"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4 4 20" stroke-width="2.6"/></svg>',img:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',more:'<svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>',copy:'<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>'};
/* シェアシート：text と url、画像を作る関数（任意） */
/* シェア先を選ぶまでは、URLを外に送らない */
const quietUI=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function friendsLinks(summary, url) {
  const color=getComputedStyle(document.body).getPropertyValue('--acc').trim();
  const query='&t='+encodeURIComponent(siteName().slice(0,24))+
    '&r='+encodeURIComponent(summary.slice(0,90))+
    '&u='+encodeURIComponent(url)+'&c='+encodeURIComponent(color);
  const main='https://atsumaru-7sn.pages.dev/?lpshare=1'+query;
  const actions=[
    ['広場に投稿',main,'M3 10l16-6v16L3 14zM6 16l2 5h3l-1-5M22 9v6'],
    ['フレンドに送る',main+'&to=friends','M3 10l18-7-7 18-3-8zM11 13L21 3'],
    ['ツナガルに投稿','https://tsunagaru-578.pages.dev/?share=1'+query,'M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-6 5v-5H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1M8 9h8M8 12h5']
  ];
  return '<section class="am-links"><h3>アツマルのみんなに見せる</h3><div>'+
    actions.map(([title,href,d])=>'<a href="'+esc(href)+'" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'+title+'</a>').join('')+
    '</div><p>広場とツナガルの投稿はみんなに見えるよ。名前やリンクを確認してね。</p></section>';
}
function shareSheet(o){if(window.SVK_CAP){window.SVK_CAP.o=o;return}const{title,sub,text,url,image,hub}=o;const ov=document.createElement('div');ov.className='sh-ov';
  ov.innerHTML='<div class="sh-box"><div class="sh-grip"></div><p class="sh-t">'+esc(title||'シェアする')+'</p><p class="sh-s">'+esc(sub||'リンクを送ると、友だちもすぐ参加できるよ')+'</p><div class="sh-grid"><button class="ln" data-k="line"><i>'+IC.line+'</i>LINE</button><button class="xx" data-k="x"><i>'+IC.x+'</i>X</button>'+(image?'<button data-k="img"><i>'+IC.img+'</i>画像</button>':'')+(hub?'<button class="hb" data-k="hub"><i>'+IC.hub+'</i>ひろば</button>':'')+'<button data-k="more"><i>'+IC.more+'</i>そのほか</button></div><div class="sh-url"><span>'+esc(url.replace(/^https?:\/\//,''))+'</span><button data-k="copy">コピー</button></div></div>';
  document.body.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('on'));const close=()=>{ov.classList.remove('on');setTimeout(()=>ov.remove(),350)};
  ov.querySelector('.sh-box').insertAdjacentHTML('beforeend',friendsLinks(svkClean(text),url)+'<button class="sh-close" type="button" aria-label="とじる">×</button>');
  ov.querySelector('.sh-close').onclick=close;
  ov.onclick=e=>{if(e.target===ov)close()};const full=text+'\n'+url;
  ov.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{const k=b.dataset.k;hap();
    if(k==='line')openURL('https://line.me/R/share?text='+encodeURIComponent(full));
    else if(k==='x')openURL('https://twitter.com/intent/tweet?text='+encodeURIComponent(text)+'&url='+encodeURIComponent(url));
    else if(k==='hub'){close();hubPostSheet(hub)}
    else if(k==='copy'){try{await navigator.clipboard.writeText(url);toast('リンクをコピーしたよ')}catch(e){toast(url)}}
    else if(k==='more'){try{if(navigator.share){await navigator.share({text,url});return}}catch(e){if(e.name==='AbortError')return}try{await navigator.clipboard.writeText(full);toast('コピーしたよ')}catch(e){}}
    else if(k==='img'){toast('画像をつくっています…');try{const blob=await image();await shareBlob(blob,full)}catch(e){console.error(e);toast('画像をつくれませんでした')}}})}
function openURL(u){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener noreferrer';document.body.append(a);a.click();a.remove()}
async function shareBlob(blob,text,name){return imgSheet(blob,name,text)}
/* 画像の保存シート：ダウンロード／共有／長押し */
function imgSheet(blob,name,text){name=name||((window.SITE&&SITE.key)||'image')+'-'+new Date().toISOString().slice(0,10)+'.png';
  return new Promise(done=>{const u=URL.createObjectURL(blob);const file=new File([blob],name,{type:'image/png'});let canShare=false;try{canShare=!!(navigator.canShare&&navigator.canShare({files:[file]}))}catch(e){}
    const inApp=/Instagram|Line\/|FBAN|FBAV|Twitter/i.test(navigator.userAgent);
    const ov=document.createElement('div');ov.className='img-ov';
    ov.innerHTML='<img src="'+u+'" alt=""><div class="img-btns"><a class="btn" id="imDl" href="'+u+'" download="'+esc(name)+'"><svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>画像を保存</a>'+(canShare?'<button class="btn sub" id="imSh"><svg viewBox="0 0 24 24"><path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>アプリに送る（インスタなど）</button>':'')+'</div><p>'+(inApp?'アプリの中のブラウザだと保存できないことがあります。右上のメニューから「ブラウザで開く」を選んでね':'保存できないときは、画像を長押しして保存してね')+'</p><button class="img-x" id="imX">とじる</button>';
    document.body.appendChild(ov);const close=()=>{ov.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);done()};
    /* 長押し保存がアプリ内ブラウザでも効くように、画像そのものを埋めこむ */
    try{const fr=new FileReader();fr.onload=()=>{const im=ov.querySelector('img');if(im)im.src=fr.result;const a=ov.querySelector('#imDl');if(a&&!('download' in HTMLAnchorElement.prototype)){a.removeAttribute('download');a.target='_blank'}};fr.readAsDataURL(blob)}catch(e){}
    ov.querySelector('#imX').onclick=close;ov.querySelector('#imDl').onclick=()=>{hap(10);setTimeout(()=>toast('保存しました（写真やダウンロードを見てね）'),400)};
    const sh=ov.querySelector('#imSh');if(sh)sh.onclick=async()=>{try{await navigator.share({files:[file],text:text||''})}catch(e){}}})}
/* キャンバスの道具 */
function cv(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]}
function rrect(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function fitText(g,t,x,y,max){const w=g.measureText(t).width;g.save();g.translate(x,y);if(w>max)g.scale(max/w,1);g.fillText(t,0,0);g.restore()}
function wrapText(g,t,x,y,max,lh,maxLines){const out=[];let line='';for(const ch of String(t)){if(ch==='\n'){out.push(line);line='';continue}if(g.measureText(line+ch).width>max){out.push(line);line=ch}else line+=ch}if(line)out.push(line);const L=out.slice(0,maxLines||99);if(out.length>L.length)L[L.length-1]=L[L.length-1].slice(0,-1)+'…';L.forEach((l,i)=>g.fillText(l,x,y+i*lh));return L.length}
const toBlob=c=>new Promise(r=>c.toBlob(r,'image/png'));
function hostLabel(){return (location.host||'')+location.pathname.replace(/index\.html$/,'')}
/* 紙吹雪 */
function confetti(n,cols){if(quietUI())return;const c=document.createElement('canvas');c.className='cf';document.body.appendChild(c);const W=innerWidth,H=innerHeight,d=Math.min(devicePixelRatio,2);c.width=W*d;c.height=H*d;const g=c.getContext('2d');g.scale(d,d);cols=cols||['#ff5a5f','#ffcf5a','#4ecdc4','#7c6cff','#ff8fb5'];
  const P=Array.from({length:n||80},()=>({x:W/2+(Math.random()-.5)*80,y:H*.35,vx:(Math.random()-.5)*12,vy:-Math.random()*14-4,r:Math.random()*6,vr:(Math.random()-.5)*.4,w:6+Math.random()*6,h:8+Math.random()*8,c:cols[Math.floor(Math.random()*cols.length)]}));const start=performance.now();
  (function f(){const t=(performance.now()-start)/800;g.globalAlpha=Math.min(1,Math.max(0,(1-t)*4));g.clearRect(0,0,W,H);P.forEach(p=>{p.vy+=.35;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;g.save();g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.fillRect(-p.w/2,-p.h/2*Math.abs(Math.cos(p.r*2)),p.w,p.h*Math.abs(Math.cos(p.r*2)));g.restore()});if(t<1&&!quietUI())requestAnimationFrame(f);else c.remove()})()}
function rel(t){const s=(Date.now()-new Date(t))/1000;if(s<60)return 'いま';if(s<3600)return Math.floor(s/60)+'分前';if(s<86400)return Math.floor(s/3600)+'時間前';if(s<86400*30)return Math.floor(s/86400)+'日前';const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()}
function hash(s){let h=2166136261;for(const ch of String(s)){h^=ch.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){let s=seed>>>0||1;return()=>{s=Math.imul(s^s>>>15,s|1);s^=s+Math.imul(s^s>>>7,s|61);return((s^s>>>14)>>>0)/4294967296}}
function friendlyErr(e){const m=String(e&&e.message||e);if(m.includes('Anonymous'))return 'Supabaseの「Anonymous sign-ins」をONにしてね';if(m.includes('function')||m.includes('relation'))return 'setup_sites.sql を実行してね';if(m.includes('slow'))return 'ちょっと時間をおいてね';if(m.includes('ng'))return 'つかえない言葉がふくまれています';if(m.includes('Failed to fetch')||m.includes('NetworkError'))return '通信できませんでした。電波のいい場所でもう一度';return 'うまくいきませんでした'}


/* ---- 結果の保存：名前入り画像と、これまでの結果 ---- */
function svkKey(){return 'svk_'+(siteKey()||'site')}
function svkClean(t){return String(t||'').split('\n')[0].replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,'').trim().slice(0,80)}
function svkAttach(id){const b=$(id);if(!b||!b.onclick||b.dataset.svk)return;b.dataset.svk='1';const cap={};window.SVK_CAP=cap;try{b.onclick({preventDefault(){},stopPropagation(){}})}catch(e){}window.SVK_CAP=null;const o=cap.o;if(!o||!o.image)return;
  const line=svkClean(o.text),u=o.url||location.href,H=ls.get(svkKey(),[]),isNew=!H.some(x=>x.u===u);
  const H2=[{t:line,u:u,d:Date.now()}].concat(H.filter(x=>x.u!==u)).slice(0,30);ls.set(svkKey(),H2);
  let cnt=ls.get(svkKey()+'_n',0);if(isNew){cnt++;ls.set(svkKey()+'_n',cnt)}
  const box=document.createElement('div');box.className='svk';
  box.innerHTML='<p class="svk-t">結果を保存する</p><label class="svk-l" for="svkN">名前を入れると、画像に入るよ（入れなくてもOK）</label><input class="inp svk-in" id="svkN" maxlength="10" autocomplete="off" placeholder="例：あだ名でもOK"><small class="svk-s">ここで入力した名前は画像だけに入ります。送る前に確認してね。</small><button class="btn svk-go">'+IC.img+'画像を作って保存</button><button class="btn sub svk-h">これまでの結果（'+H2.length+'）</button>'+friendsLinks(line,u);
  $('diagnosisSave').replaceChildren(box);
  box.querySelector('.svk-go').onclick=async()=>{hap();let nm=box.querySelector('#svkN').value.replace(/[\r\n]/g,'').trim().slice(0,10);
    toast('画像をつくっています…');try{const bl=await svkImg(o,nm,cnt);await imgSheet(bl,null,(o.text||'')+'\n'+u);amTrack('svk_img')}catch(e){console.error(e);toast('画像をつくれませんでした')}};
  box.querySelector('.svk-h').onclick=()=>{hap();svkHist()}}
async function svkImg(o,nm,cnt){const blob=await o.image();const im=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=URL.createObjectURL(blob)});
  const W=im.width,k=W/1080,top=Math.round(190*k),bot=Math.round(130*k),H=im.height+top+bot;const [c,g]=cv(W,H);
  const cs=getComputedStyle(document.body),acc=(cs.getPropertyValue('--acc')||'').trim()||'#ff6a3d',F=cs.fontFamily||'sans-serif';
  g.fillStyle='#faf8f4';g.fillRect(0,0,W,H);g.fillStyle=acc;g.fillRect(0,0,W,Math.round(10*k));
  const no=('000'+(hash((nm||'')+(o.url||''))%9999)).slice(-4),d=new Date(),ds=d.getFullYear()+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+('0'+d.getDate()).slice(-2);
  g.fillStyle='#8b8580';g.font='700 '+Math.round(26*k)+'px '+F;g.textAlign='left';g.fillText('No.'+no,Math.round(56*k),Math.round(66*k));g.textAlign='right';g.fillText(ds,W-Math.round(56*k),Math.round(66*k));
  g.textAlign='left';g.fillStyle='#24211f';g.font='900 '+Math.round(52*k)+'px '+F;fitText(g,(nm?nm+' の ':'わたしの ')+siteName()+' の結果',Math.round(56*k),Math.round(145*k),W-Math.round(112*k));
  g.drawImage(im,0,top);
  g.fillStyle='#24211f';g.font='800 '+Math.round(30*k)+'px '+F;g.textAlign='left';fitText(g,(nm||'わたし')+'の '+Math.max(1,cnt)+'回目の結果',Math.round(56*k),top+im.height+Math.round(72*k),W*0.55);
  g.textAlign='right';g.fillStyle='#8b8580';g.font='700 '+Math.round(24*k)+'px '+F;g.fillText('#'+siteName(),W-Math.round(56*k),top+im.height+Math.round(72*k));
  return toBlob(c)}
function svkHist(){const H=ls.get(svkKey(),[]);const ov=document.createElement('div');ov.className='sh-ov';
  const f=t=>{const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()+' '+d.getHours()+':'+('0'+d.getMinutes()).slice(-2)};
  ov.innerHTML='<div class="sh-box"><div class="sh-grip"></div><p class="sh-t">これまでの結果</p><p class="sh-s">この端末に保存されています（最大30件）</p><div class="svk-list">'+(H.length?H.map(x=>'<a href="'+esc(x.u)+'"><span>'+esc(f(x.d))+'</span><b>'+esc(x.t||'結果')+'</b></a>').join(''):'<p class="svk-s">まだありません</p>')+'</div>'+(H.length?'<button class="btn sub svk-clr" style="margin-top:10px">記録をぜんぶ消す</button>':'')+'<button class="btn sub svk-x" style="margin-top:8px">とじる</button></div>';
  document.body.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('on'));const close=()=>{ov.classList.remove('on');setTimeout(()=>ov.remove(),350)};
  ov.onclick=e=>{if(e.target===ov)close()};ov.querySelector('.svk-x').onclick=close;const cl=ov.querySelector('.svk-clr');if(cl)cl.onclick=()=>{ls.set(svkKey(),[]);close();toast('記録を消しました');document.querySelectorAll('.svk-h').forEach(b=>b.textContent='これまでの結果（0）')}}
/* ---- アクセス解析（回数だけ）とアツマルへの案内 ---- */
const AMT={};function amTrack(n){if(!sb||AMT[n])return;AMT[n]=1;try{sb.rpc('am_track',{p_site:siteKey()||'site',p_name:n}).then(()=>{},()=>{})}catch(e){}}
// ページを開いた時点の流入種別だけを判定。URLや診断内容を計測先に渡さない。
const lpShared=!!(location.search||/^#(?:s|class|t)=/.test(location.hash));
document.addEventListener('DOMContentLoaded',()=>amTrack(lpShared?'view_link':'view_top'),{once:true});
document.addEventListener('click',e=>{
  const a=e.target.closest('a.atm');
  if(a){
    const src=new URL(a.href).searchParams.get('from');
    if(['mado_home','mado_result','mado_group','koi_home','koi_result'].includes(src))
      amTrack('click_'+src.split('_')[1]);
  }
  if(e.target.closest('#rShare,#rShare2'))amTrack('share_open');
  if(e.target.closest('.sh-grid [data-k],.sh-url [data-k],.am-links a,#roomCopy,#roomShare,#imSh'))amTrack('share_action');
  if(e.target.closest('#pairImage'))amTrack('pair_image');
},true);

function atsumaruNudge(src){const k='nudge_'+new Date().toISOString().slice(0,10);if(ls.get(k,0))return;ls.set(k,1);amTrack('nudge_show');
  const d=document.createElement('div');d.className='nudge';d.innerHTML='<button class="nudge-x" aria-label="とじる">×</button><small>ATSUMARU</small><b>友だちと、リアルタイムでも遊ぼう</b><span>ワードウルフ・早押しクイズ・ポーカー・競馬。友だちとすぐ遊べる無料のパーティーゲーム</span><a href="'+esc(atsumaruURL(src))+'" target="_blank" rel="noopener">アツマルをのぞいてみる →</a>';
  document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));const close=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),400)};d.querySelector('.nudge-x').onclick=close;d.querySelector('a').onclick=()=>{amTrack('nudge_click');close()};setTimeout(close,14000)}

/* ---- みんなのひろばに投稿 ---- */
IC.hub='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>';
function hubPostSheet(h){if(!h)return;const ov=document.createElement('div');ov.className='sh-ov';
  ov.innerHTML='<div class="sh-box"><div class="sh-grip"></div><p class="sh-t">みんなのひろばに投稿</p><p class="sh-s">知らない人にも見つけてもらえて、もっと遊んでもらえるよ</p>'+
    '<label class="lbl">タイトル</label><input class="inp" id="hbT" maxlength="40" value="'+esc(h.title||'')+'">'+
    '<label class="lbl">ニックネーム</label><input class="inp" id="hbN" maxlength="16" value="'+esc(h.nick||ls.get('hub_nick',''))+'">'+
    '<label class="lbl">ひとこと（なくてもOK）</label><input class="inp" id="hbM" maxlength="60" placeholder="例：全問正解できたらすごい！">'+
    '<p class="hb-warn">本名・学校名・住所・連絡先は書かないでね。ひろばはだれでも見られます。<br>あとから「ひろば → じぶんの投稿」で消せます。</p>'+
    '<button class="btn" id="hbGo">投稿する</button><button class="btn sub" id="hbX" style="margin-top:8px">やめる</button></div>';
  document.body.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('on'));const close=()=>{ov.classList.remove('on');setTimeout(()=>ov.remove(),350)};
  ov.onclick=e=>{if(e.target===ov)close()};ov.querySelector('#hbX').onclick=close;
  ov.querySelector('#hbGo').onclick=async()=>{const t=ov.querySelector('#hbT').value.trim(),n=ov.querySelector('#hbN').value.trim(),m=ov.querySelector('#hbM').value.trim();if(!t||!n){toast('タイトルとニックネームを入れてね');return}
    const b=ov.querySelector('#hbGo');b.disabled=true;b.textContent='投稿しています…';
    try{await ensureAuth();ls.set('hub_nick',n);const{data,error}=await sb.rpc('hub_post',{p_site:h.site||siteKey(),p_code:h.code,p_title:t,p_nick:n,p_note:m});if(error)throw error;
      if(!data||!data.ok){toast((data&&data.msg)||'投稿できませんでした');b.disabled=false;b.textContent='投稿する';return}
      amTrack('hub_post');close();setTimeout(()=>{const d=document.createElement('div');d.className='sh-ov';d.innerHTML='<div class="sh-box center"><div class="sh-grip"></div><p class="sh-t">ひろばに投稿したよ！</p><p class="sh-s">いいねがつくと、上のほうに出やすくなるよ</p><a class="btn" href="'+esc(PLATFORM_URL)+'">ひろばを見に行く</a><button class="btn sub" style="margin-top:8px">とじる</button></div>';document.body.appendChild(d);requestAnimationFrame(()=>d.classList.add('on'));const c2=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),350)};d.querySelector('button').onclick=c2;d.onclick=e=>{if(e.target===d)c2()}},380)}
    catch(e){console.error(e);toast(friendlyErr(e));b.disabled=false;b.textContent='投稿する'}}}
function hubBtn(h,label){return '<button class="btn hub-btn" data-hub=\''+esc(JSON.stringify(h))+'\'>'+(label||'みんなのひろばに投稿する')+'</button>'}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hub]');if(!b)return;try{hubPostSheet(JSON.parse(b.dataset.hub))}catch(err){}});
