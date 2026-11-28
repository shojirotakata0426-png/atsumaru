/* BRAWL: SMALL WORLD — 入口
   index.html からは BRAWL.open(host) と BRAWL.close() だけを使う。
   host（橋渡し）：me, sb, close, hap, blip, toast, confirm, confetti, started, win, kill
   新しいバトル星は host 以外のアプリ本体のものに直接さわらない。 */
(function(){
const V='12';const BASE='brawl/';
const FILES=['net/online.js','data/chars.js','data/art_manifest.js','game/rules.js','data/maps.js','game/art.js','game/controls.js','game/cpu.js','game/battle.js','ui/screens.js'];
const loaded={};
function js(src){if(loaded[src])return loaded[src];return loaded[src]=new Promise((ok,ng)=>{const s=document.createElement('script');s.src=BASE+src+'?v='+V;s.onload=ok;s.onerror=()=>{delete loaded[src];ng(new Error('load '+src))};document.head.appendChild(s)})}
function css(){if(document.getElementById('bwCss'))return;const l=document.createElement('link');l.id='bwCss';l.rel='stylesheet';l.href=BASE+'brawl.css?v='+V;document.head.appendChild(l)}
window.BRAWL_LOAD_PHASER=()=>window.Phaser?Promise.resolve():js('vendor/phaser.min.js');
let root=null,screens=null;
// ロード画面：キャラが追いかけっこ
window.BRAWL_CHASE=()=>{const im=k=>'<img class="bw-pix" src="'+BASE+'assets/'+k+'/portrait.png?v=2" alt="">',run=(k,cls)=>'<span class="bw-ch '+(cls||'')+'">'+im(k)+'<i class="bw-dust"></i></span>';
  return '<div class="bw-chase"><div class="bw-lane l1"><div class="bw-grp">'+run('piko','flee')+'<b class="bw-ex">!</b>'+run('gabu','chase')+run('kero','chase')+'</div></div>'+
    '<div class="bw-lane l2"><div class="bw-grp">'+run('pon','flee')+'<b class="bw-ex">!?</b>'+run('haya','chase')+run('mofu','chase')+run('pika','chase')+'</div></div></div>'};
// 横画面専用
function rotGuide(){if(document.getElementById('bwRot'))return;const d=document.createElement('div');d.id='bwRot';d.innerHTML='<div class="bw-rot-ph"></div><b>スマホを横にしてね</b><small>バトルの星は横画面で遊びます</small><button class="bw-rot-back">‹ もどる</button>';d.querySelector('button').onclick=()=>{if(HOST_&&HOST_.close)HOST_.close();else window.BRAWL.close()};document.body.appendChild(d)}
let fsByMe=false,HOST_=null;
function wantLandscape(){try{const so=screen.orientation;if(so&&so.lock){const el=document.documentElement;const go=()=>so.lock('landscape').catch(()=>{});if(!document.fullscreenElement&&el.requestFullscreen&&matchMedia('(pointer:coarse)').matches){el.requestFullscreen().then(()=>{fsByMe=true;go()}).catch(go)}else go()}}catch(e){}}
window.BRAWL={
  async open(host){HOST_=host;css();rotGuide();wantLandscape();
    if(!root){root=document.createElement('div');root.id='brawl';root.className='bw-root';document.body.appendChild(root)}
    root.innerHTML='<div class="bw-loadscr"><img class="bw-pix bw-ll" src="brawl/assets/logo.png?v=1" alt="BRAWL: SMALL WORLD">'+window.BRAWL_CHASE()+'<div class="bw-lbar"><i></i></div><p class="bw-tip">読みこみ中…</p></div>';document.body.classList.add('br-on','bw-on');
    try{let n=0;for(const f of FILES){await js(f);n++;const b=root&&root.querySelector('.bw-lbar i');if(b)b.style.width=Math.round(n/FILES.length*100)+'%'}}catch(e){root.innerHTML='<div class="bw-load">読みこみに失敗しました。通信を確かめてね</div>';return}
    window.BRAWL_LOAD_PHASER().catch(()=>{}); // 裏で先読み
    if(!root)return;screens=window.BRAWL_SCREENS(root,host);screens.home()},
  close(){if(screens){try{screens.destroy()}catch(e){}screens=null}if(root){root.remove();root=null}document.body.classList.remove('br-on','bw-on');try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){}if(fsByMe&&document.fullscreenElement){fsByMe=false;document.exitFullscreen().catch(()=>{})}}
};
})();
