/* BRAWL: SMALL WORLD — 操作
   スマホ：左側どこでも触るとスティック。右に赤い攻撃スティック、その左下に黄色い必殺スティック。
   タップで自動狙い（動きを先読み）、引っぱると自分で狙い（投げる技は引っぱる長さで距離が変わる）、真ん中にもどしてはなすとキャンセル。
   パソコン：WASD/矢印で移動、クリックでその方向へ攻撃、右クリックかEで必殺、スペースで自動攻撃。 */
(function(){
function Controls(root,cb){
  const S={move:{x:0,y:0},keys:{},destroyed:false};
  const el=document.createElement('div');el.className='bw-ctl';
  el.innerHTML='<div class="bw-stick"><i></i></div><button class="bw-btn bw-super" aria-label="必殺"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" class="bw-ring-bg"/><circle cx="50" cy="50" r="46" class="bw-ring"/></svg><i class="bw-knob"><b>★</b></i></button><button class="bw-btn bw-atk" aria-label="攻撃"><i class="bw-knob"><b class="bw-cross"></b></i><span class="bw-ammo"></span></button><div class="bw-cancel">ここで はなすと キャンセル</div>';
  root.appendChild(el);
  const stick=el.querySelector('.bw-stick'),knob=stick.querySelector('i'),atk=el.querySelector('.bw-atk'),sup=el.querySelector('.bw-super');
  const R=48;let stickId=null,sx=0,sy=0;
  // スティック（左の60%）
  const onDown=e=>{if(e.pointerType==='mouse')return;if(e.target.closest('.bw-btn,.bw-top'))return;const lh=root.classList.contains('bw-left');if((lh?e.clientX<innerWidth*.4:e.clientX>innerWidth*.6)||stickId!==null)return;
    stickId=e.pointerId;sx=e.clientX;sy=e.clientY;stick.style.left=sx+'px';stick.style.top=sy+'px';stick.classList.add('on');knob.style.transform='translate(-50%,-50%)';e.preventDefault()};
  const onMove=e=>{if(e.pointerId===stickId){let dx=e.clientX-sx,dy=e.clientY-sy;const d=Math.hypot(dx,dy);if(d>R){dx*=R/d;dy*=R/d}
      knob.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';const m=Math.min(1,d/R);S.move.x=d>6?dx/R:0;S.move.y=d>6?dy/R:0;if(m<.15){S.move.x=0;S.move.y=0}}
    aimMove(e)};
  const onUp=e=>{if(e.pointerId===stickId){stickId=null;S.move.x=0;S.move.y=0;stick.classList.remove('on')}aimUp(e)};
  // 攻撃・必殺ボタン（引っぱって狙う）
  const aim={id:null,kind:null,x0:0,y0:0,ang:null,moved:false,frac:1,btn:null};const cancelEl=el.querySelector('.bw-cancel');const KR=44;
  const press=(kind,btn)=>e=>{if(kind==='super'&&!btn.classList.contains('ready'))return;aim.id=e.pointerId;aim.kind=kind;const r=btn.getBoundingClientRect();aim.x0=r.left+r.width/2;aim.y0=r.top+r.height/2;aim.ang=null;aim.moved=false;aim.frac=1;aim.btn=btn;aim.t0=performance.now();btn.classList.add('down');try{btn.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();e.stopPropagation();cb.aim&&cb.aim(kind,null)};
  function aimMove(e){if(e.pointerId!==aim.id)return;let dx=e.clientX-aim.x0,dy=e.clientY-aim.y0;const d=Math.hypot(dx,dy);if(d>30){aim.ang=Math.atan2(dy,dx);aim.moved=true;aim.frac=Math.max(.25,Math.min(1,(d-10)/70))}else aim.ang=null;
    const k=aim.btn&&aim.btn.querySelector('.bw-knob');if(k){const m=Math.min(d,KR);k.style.transform=d>1?'translate('+(dx/d*m)+'px,'+(dy/d*m)+'px)':''}
    if(cancelEl)cancelEl.classList.toggle('on',aim.moved&&aim.ang==null);cb.aim&&cb.aim(aim.kind,aim.ang,aim.frac)}
  function aimUp(e){if(e.pointerId!==aim.id)return;const quick=performance.now()-aim.t0<220,k=aim.kind,a=quick?null:aim.ang,cancel=!quick&&aim.moved&&aim.ang==null,fr=aim.frac;aim.id=null;aim.kind=null;atk.classList.remove('down');sup.classList.remove('down');el.querySelectorAll('.bw-knob').forEach(n=>n.style.transform='');if(cancelEl)cancelEl.classList.remove('on');cb.aim&&cb.aim(null,null);if(!cancel)cb.fire(k,a,a==null?null:fr)}
  atk.addEventListener('pointerdown',press('attack',atk));sup.addEventListener('pointerdown',press('super',sup));
  atk.addEventListener('pointermove',aimMove);sup.addEventListener('pointermove',aimMove);
  atk.addEventListener('pointerup',aimUp);sup.addEventListener('pointerup',aimUp);atk.addEventListener('pointercancel',aimUp);sup.addEventListener('pointercancel',aimUp);
  root.addEventListener('pointerdown',onDown,{passive:false});addEventListener('pointermove',onMove,{passive:false});addEventListener('pointerup',onUp);addEventListener('pointercancel',onUp);
  // マウス：キャンバスをクリック
  const onMouse=e=>{if(e.pointerType!=='mouse'||!e.target.closest('canvas'))return;e.preventDefault();cb.fireAt&&cb.fireAt(e.button===2?'super':'attack',e.clientX,e.clientY)};
  const noCtx=e=>{if(e.target.closest('canvas'))e.preventDefault()};
  root.addEventListener('pointerdown',onMouse);root.addEventListener('contextmenu',noCtx);
  const kd=e=>{const k=e.key.toLowerCase();S.keys[k]=true;if(k===' '){cb.fire('attack',null);e.preventDefault()}if(k==='e')cb.fire('super',null);upd()},ku=e=>{S.keys[e.key.toLowerCase()]=false;upd()};
  function upd(){if(stickId!==null)return;const K=S.keys;let x=(K.d||K.arrowright?1:0)-(K.a||K.arrowleft?1:0),y=(K.s||K.arrowdown?1:0)-(K.w||K.arrowup?1:0);const d=Math.hypot(x,y)||1;S.move.x=x/d;S.move.y=y/d}
  addEventListener('keydown',kd);addEventListener('keyup',ku);
  S.setAmmo=(n,max,part)=>{const a=el.querySelector('.bw-ammo');let h='';for(let i=0;i<max;i++)h+='<i class="'+(i<n?'f':i===n?'p':'')+'" style="--p:'+(i===n?part:0)+'"></i>';if(a.innerHTML!==h)a.innerHTML=h};
  S.setSuper=(p)=>{const ring=sup.querySelector('.bw-ring');ring.style.strokeDashoffset=String(289*(1-Math.min(1,p)));sup.classList.toggle('ready',p>=1)};
  S.destroy=()=>{S.destroyed=true;root.removeEventListener('pointerdown',onDown);root.removeEventListener('pointerdown',onMouse);root.removeEventListener('contextmenu',noCtx);removeEventListener('pointermove',onMove);removeEventListener('pointerup',onUp);removeEventListener('pointercancel',onUp);removeEventListener('keydown',kd);removeEventListener('keyup',ku);el.remove()};
  return S}
window.BRAWL_CONTROLS=Controls;
})();
