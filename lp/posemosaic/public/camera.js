/* 撮影と確認。送信するまでは、撮影データはこの画面だけで扱う。 */
const SH = {idx:-1, stream:null, data:null, sending:false};
function openShoot(i) { return SH.open(i); }
function closeShoot(force=false) { return SH.close(force); }

(() => {
  const root=$('shoot'), stage=$('stage'), video=$('svid'), overlay=$('gcv');
  const preview=$('sImg'), crop=$('sCrop'), group=$('sGroup'), name=$('sName');
  const timers=[0,3,10];
  let mode='closed', session=0, face='user', mirror=true, countdown=0, audio;
  let origin, guide, picture, pan, drag, cameraWatchdog;
  let timer=ls.get('pogo_timer',0);
  if(!timers.includes(timer)) timer=0;
  function setMode(next,tip){
    mode=next;
    root.dataset.mode=next;
    $('sTip').textContent=tip;
    $('sShot').disabled=next!=='live';
    $('sPrev').classList.toggle('on',next==='review');
    root.scrollTop=0;
  }
  function lock(busy){
    SH.sending=busy;
    $('sUse').textContent=busy?'送っています…':'へやに送る';
    for(const el of [$('sUse'),$('sRe'),$('sClose'),name]) el.disabled=busy;
  }
  function resetReview(){
    SH.data=null;
    SH.unconfirmed=false;
    preview.removeAttribute('src');
    preview.hidden=false;
    group.width=group.height=1;
    group.hidden=true;
    $('sToggle').setAttribute('aria-pressed','false');
    $('sToggle').querySelector('span').textContent='全体で見る';
    $('sError').textContent='';
  }
  function releasePicture(){
    picture=pan=drag=null;
    crop.width=crop.height=1;
    $('sFile').value='';
  }
  SH.open=i=>{
    if(mode!=='closed'||!ROOM||i<0||i>=ROOM.cols*ROOM.cols) return;
    SH.idx=i;
    origin=document.activeElement;
    document.querySelector('.wrap').inert=true;
    document.body.classList.add('pm-shooting');
    root.hidden=false;
    name.value=String(ls.get('pogo_name','')||'').slice(0,10);
    $('sIndex').textContent=(Math.floor(i/ROOM.cols)+1)+'行目・左から'+(i%ROOM.cols+1)+'番目';
    lock(false); resetReview(); timerUI(); prepareGuide();
    $('sClose').focus({preventScroll:true});
    startCamera(face);
  };
  SH.close=force=>{
    if(mode==='closed'||(SH.sending&&!force)) return;
    stopCamera();
    releasePicture();
    resetReview();
    lock(false);
    name.value='';
    setMode('closed','');
    if(audio){audio.close().catch(()=>{});audio=null;}
    root.hidden=true;
    SH.idx=-1;
    guide=null;
    document.body.classList.remove('pm-shooting');
    document.querySelector('.wrap').inert=false;
    if(origin && origin.isConnected) origin.focus({preventScroll:true});
    origin=null;
    window.onShootClosed?.();
  };
  $('sClose').onclick=()=>closeShoot();
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();
      if(countdown) cancelTimer(); else closeShoot();
    }
    if(e.key==='Tab'){
      const list=[...root.querySelectorAll('button:enabled,input:enabled,[tabindex="0"]')].filter(el=>el.offsetWidth);
      const end=list[list.length-1];
      if(!list.length||(!e.shiftKey&&e.target===end)||(e.shiftKey&&e.target===list[0])){
        e.preventDefault();(e.shiftKey?end:list[0])?.focus();
      }
    }
  });
  // 内容を含まないミニマップ。線が辺に届く所を丸で示す。
  function prepareGuide(){
    const n=ROOM.cols,i=SH.idx,col=i%n,row=Math.floor(i/n);
    const map=$('smap'),g=map.getContext('2d'),w=map.width,s=w/n;
    g.fillStyle='#fff9ec';g.fillRect(0,0,w,w);
    g.drawImage(ROOM.gR,0,0,w,w);
    g.fillStyle='#c82b2244';g.fillRect(col*s,row*s,s,s);
    for(let j=1;j<n;j++){
      g.fillStyle='#151b2750';g.fillRect(j*s-1,0,2,w);g.fillRect(0,j*s-1,w,2);
    }
    g.strokeStyle='#c82b22';g.lineWidth=7;
    g.strokeRect(col*s+3.5,row*s+3.5,s-7,s-7);
    guide={x:col*GPX,y:row*GPX,free:ROOM.free?.has(i),points:[]};
    if(guide.free) return;
    const line=ROOM.gC.getContext('2d');
    const edge=(horizontal,far)=>{
      const k=far?GPX-1:0;
      const pixels=line.getImageData(guide.x+(horizontal?0:k),guide.y+(horizontal?k:0),horizontal?GPX:1,horizontal?1:GPX).data;
      let start=-1;
      for(let p=0;p<=GPX;p++){
        if(p<GPX && pixels[p*4+3]>100){if(start<0) start=p;}
        else if(start>=0){
          const at=(start+p)/(2*GPX),pt=horizontal?[at,+far]:[+far,at];
          if(p-start>3 && !guide.points.some(([x,y])=>Math.hypot(pt[0]-x,pt[1]-y)<.09)) guide.points.push(pt);
          start=-1;
        }
      }
    };
    for(const far of [false,true]) {edge(true,far);edge(false,far);}
  }
  function poseTip(){
    if(guide.free) return '自由なポーズで！';
    return guide.points.length>0&&guide.points.length<=2?'丸に手を合わせよう':'線にそってポーズ！';
  }
  function poseIdea(){
    const n=ROOM.cols, col=SH.idx%n, row=Math.floor(SH.idx/n);
    const side=col<n/2?'右':'左';
    const center=col*2+1===n&&row*2+1===n;
    switch(ROOM.mark){
      case 'heart':return center?'ハートの真ん中で、指ハートはどう？':'画面の'+side+'に小さなハートを作ってみる？';
      case 'star':return '星をつかむように、画面の'+side+'に手を伸ばそう';
      case 'circle':return '両手で丸をつくって、顔をのぞかせる？';
      case 'smile':return '画面の'+side+'に顔を寄せて、にっこり！';
      case 'bolt':return row<n/2?'画面の'+side+'へ、指先からビリビリ！':'雷にびっくりした顔はどう？';
      case 'moon':return row<n/2?'月を見つけた！ 画面の'+side+'を指さしてみる？':'両手をほっぺに当てて、寝たふりはどう？';
      default:return '白いわくの中が写真になります';
    }
  }
  // ライブ映像の object-fit: cover と同じ切り取り範囲を使う。
  function frame(){
    const w=stage.clientWidth,h=stage.clientHeight,size=Math.min(w,h)-8;
    return {w,h,size,x:(w-size)/2,y:(h-size)/2};
  }
  function paint(){
    if(mode!=='live'&&mode!=='crop') return;
    const {w,h,size,x,y}=frame();
    if(size<1) return;
    const scale=Math.min(devicePixelRatio||1,2);
    overlay.width=Math.round(w*scale);overlay.height=Math.round(h*scale);
    const g=overlay.getContext('2d');
    g.scale(scale,scale);
    g.fillStyle='rgba(21,27,39,.78)';g.fillRect(0,0,w,h);g.clearRect(x,y,size,size);
    if(mode==='live'&&video.videoWidth){
      // 正方形の中にセンサーの短辺いっぱいを映し、縦長端末でのズームを防ぐ。
      const fit=Math.min(w,h)/Math.min(video.videoWidth,video.videoHeight);
      video.style.width=video.videoWidth*fit+'px';
      video.style.height=video.videoHeight*fit+'px';
    }
    if(!guide.free){
      g.globalAlpha=.72;
      g.drawImage(ROOM.gC,guide.x,guide.y,GPX,GPX,x,y,size,size);
      g.globalAlpha=1;
      for(const [u,v] of guide.points){
        g.beginPath();g.arc(x+Math.min(size-11,Math.max(11,u*size)),y+Math.min(size-11,Math.max(11,v*size)),8,0,Math.PI*2);
        g.fillStyle='#ffda68';g.fill();g.lineWidth=2.5;g.strokeStyle='#151b27';g.stroke();
      }
    }
    g.strokeStyle='white';g.lineWidth=3;g.lineCap='round';
    const l=Math.min(size*.085,32);
    for(const [a,b,dx,dy] of [[x,y,1,1],[x+size,y,-1,1],[x,y+size,1,-1],[x+size,y+size,-1,-1]]){
      g.beginPath();g.moveTo(a,b+dy*l);g.lineTo(a,b);g.lineTo(a+dx*l,b);g.stroke();
    }
    if(mode==='crop'){
      crop.width=overlay.width;crop.height=overlay.height;paintCrop();
    }
  }
  video.addEventListener('resize',paint);
  if(window.ResizeObserver) new ResizeObserver(paint).observe(stage);
  else window.addEventListener('resize',paint);

  const release=stream=>stream?.getTracks().forEach(track=>track.stop());
  function stopCamera(){
    session++;
    cancelTimer();clearTimeout(cameraWatchdog);
    release(SH.stream);
    SH.stream=null;
    video.srcObject=null;
  }
  function status(title,detail,busy=false,files=false){
    setMode(busy?'loading':'error',guide.free?'自由なポーズで！':'ポーズを撮る');
    $('sProblem').textContent=title;
    $('sReason').textContent=detail;
    $('sPick').hidden=!files;
    $('sRetry').textContent=files?'もう一度試す':'カメラを再開';
    if(!busy) $('sRetry').focus({preventScroll:true});
  }
  function failCamera(reason){
    stopCamera();
    status('カメラを使えません',reason,false,true);
  }
  async function startCamera(nextFace){
    stopCamera();
    const request=session;
    if(!navigator.mediaDevices?.getUserMedia){
      failCamera('ブラウザで開き直すか、端末の写真を選んでね。');return;
    }
    status('カメラを準備中…','カメラの使用を許可してね。',true);
    cameraWatchdog=setTimeout(()=>{
      if(request===session) failCamera('カメラが応答しません。許可の設定を確認してね。');
    },25000);
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:nextFace,width:{ideal:1440},height:{ideal:1440}},audio:false});
      if(request!==session){release(stream);return;}
      SH.stream=stream;
      const track=stream.getVideoTracks()[0];
      track.addEventListener('ended',()=>{
        if(request===session) failCamera('カメラとの接続が切れました。');
      });
      const actual=track.getSettings?.().facingMode||nextFace;
      face=actual;
      mirror=face==='user';
      video.classList.toggle('mir',mirror);
      video.srcObject=stream;
      await video.play();
      if(request!==session) return;
      if(!video.videoWidth||track.readyState==='ended') throw new Error('camera');
      clearTimeout(cameraWatchdog);
      setMode('live',poseTip());
      $('sHint').textContent=guide.free?poseIdea():'白いわくの中だけ写るよ。線は写りません。';
      paint();
      $('sShot').focus({preventScroll:true});
      if(actual!==nextFace) toast('この端末ではカメラを切り替えられません');
    }catch(e){
      if(request!==session) return;
      const denied=e?.name==='NotAllowedError';
      failCamera(denied?'ブラウザの設定でカメラを許可するか、端末の写真を選んでね。':'ほかのカメラアプリを閉じるか、端末の写真を選んでね。');
    }
  }
  function pauseCamera(){
    if(mode!=='live'&&mode!=='loading') return;
    stopCamera();
    status('撮影を一時停止しました','再開するとカメラが起動します。');
  }
  addEventListener('pagehide',pauseCamera);
  document.addEventListener('visibilitychange',()=>{if(document.hidden) pauseCamera();});
  $('sRetry').onclick=()=>{releasePicture();startCamera(face);};
  $('sFlip').onclick=()=>{if(mode==='live'&&!countdown) startCamera(face==='user'?'environment':'user');};

  function timerUI(){
    const button=$('sTimer'),label=timer?timer+'秒':'オフ';
    button.classList.toggle('on',timer>0);
    button.setAttribute('aria-label','タイマー '+label);
    button.querySelector('.tv').textContent=timer?label:'タイマー';
  }
  $('sTimer').onclick=()=>{
    timer=timers[(timers.indexOf(timer)+1)%timers.length];
    ls.set('pogo_timer',timer);
    hap();timerUI();
  };
  function beep(hz){
    try{
      audio ||= new (window.AudioContext||window.webkitAudioContext)();
      const o=audio.createOscillator(),v=audio.createGain(),t=audio.currentTime;
      o.frequency.value=hz;
      v.gain.setValueAtTime(.0001,t);
      v.gain.exponentialRampToValueAtTime(.12,t+.01);
      v.gain.exponentialRampToValueAtTime(.0001,t+.1);
      o.connect(v);v.connect(audio.destination);o.start();o.stop(t+.11);
    }catch{}
  }
  function cancelTimer(){
    clearInterval(countdown);countdown=0;
    $('scount').textContent='';
    $('sShot').classList.remove('run');
    $('sShot').setAttribute('aria-label','撮影');
    $('sTimer').disabled=$('sFlip').disabled=false;
  }
  $('sShot').onclick=()=>{
    if(mode!=='live') return;
    if(countdown){cancelTimer();return;}
    if(!timer){capture();return;}
    $('sTimer').disabled=$('sFlip').disabled=true;
    $('sShot').classList.add('run');
    $('sShot').setAttribute('aria-label','タイマーを止める');
    let left=timer;
    const tick=()=>{
      if(document.hidden){pauseCamera();return;}
      if(!left){cancelTimer();capture();return;}
      const number=document.createElement('span');
      number.textContent=left;
      $('scount').replaceChildren(number);
      beep(left<=3?880:660);hap(10);left--;
    };
    countdown=setInterval(tick,1000);tick();
  };
  // 権限エラー時は端末の写真を選び、送信する正方形だけを描き直す。
  $('sPick').onclick=$('sRepick').onclick=()=>$('sFile').click();
  $('sFile').onchange=async e=>{
    const file=e.target.files?.[0];
    e.target.value='';
    if(!file||!['error','crop'].includes(mode)) return;
    if(file.size>32*1024*1024||file.type==='image/svg+xml'){
      toast('32MBまでのJPEGやPNGを選んでね');return;
    }
    const request=++session, url=URL.createObjectURL(file), img=new Image();
    try{
      img.src=url;
      await img.decode();
      if(session!==request) return;
      picture=img;
      pan={x:img.naturalWidth/2,y:img.naturalHeight/2};
      $('sZoom').value='1';
      editPicture();
    }catch{
      if(session===request) toast('開けない写真です。別の写真を選んでね');
    }finally{URL.revokeObjectURL(url);}
  };
  function editPicture(){
    setMode('crop',guide.free?'自由に位置を調整':'線に合わせて写真を動かそう');
    paint();
    $('sCropDone').focus({preventScroll:true});
  }
  function cropRect(){
    const w=picture.naturalWidth,h=picture.naturalHeight,side=Math.min(w,h)/Number($('sZoom').value);
    pan.x=Math.max(side/2,Math.min(w-side/2,pan.x));
    pan.y=Math.max(side/2,Math.min(h-side/2,pan.y));
    return [pan.x-side/2,pan.y-side/2,side,side];
  }
  function paintCrop(){
    if(!picture||mode!=='crop') return;
    const g=crop.getContext('2d'),{w,h,x,y,size}=frame();
    g.setTransform(crop.width/w,0,0,crop.height/h,0,0);
    g.fillStyle='#151b27';g.fillRect(0,0,w,h);
    g.fillStyle='#fff';g.fillRect(x,y,size,size);
    g.drawImage(picture,...cropRect(),x,y,size,size);
  }
  $('sZoom').oninput=paintCrop;
  crop.onpointerdown=e=>{
    if(!e.isPrimary) return;
    crop.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY};
  };
  crop.onpointermove=e=>{
    if(!e.isPrimary||!drag||!picture||mode!=='crop') return;
    const ratio=cropRect()[2]/frame().size;
    pan.x-=(e.clientX-drag.x)*ratio;
    pan.y-=(e.clientY-drag.y)*ratio;
    drag={x:e.clientX,y:e.clientY};
    paintCrop();
  };
  crop.onlostpointercapture=()=>{drag=null;};
  crop.onkeydown=e=>{
    if(!picture||!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const move=cropRect()[2]*.04;
    pan.x+=move*((e.key==='ArrowLeft')-(e.key==='ArrowRight'));
    pan.y+=move*((e.key==='ArrowUp')-(e.key==='ArrowDown'));
    paintCrop();
  };
  $('sCropDone').onclick=()=>{if(mode==='crop') capture();};

  function capture(){
    const fromFile=mode==='crop';
    if(!fromFile&&(mode!=='live'||document.hidden||!video.videoWidth||video.readyState<2)){
      toast('映像が出てから撮影してね');return;
    }
    const out=document.createElement('canvas'),g=out.getContext('2d',{alpha:false});
    const side=720;
    out.width=out.height=side;
    g.imageSmoothingQuality='high';
    g.fillStyle='#fff';g.fillRect(0,0,side,side);
    if(fromFile) g.drawImage(picture,...cropRect(),0,0,side,side);
    else{
      const {w,h,size}=frame(),vw=video.videoWidth,vh=video.videoHeight;
      const area=size*Math.min(vw,vh)/Math.min(w,h);
      if(mirror){g.translate(side,0);g.scale(-1,1);}
      g.drawImage(video,(vw-area)/2,(vh-area)/2,area,area,0,0,side,side);
    }
    let jpeg;
    for(const quality of [.88,.8,.7,.55,.4]){
      jpeg=out.toDataURL('image/jpeg',quality);
      if(jpeg.length<500000) break;
    }
    if(!jpeg.startsWith('data:image/jpeg;')||jpeg.length>=500000){toast('写真を作れませんでした。もう一度試してね');return;}
    if(!fromFile) beep(1240);
    stopCamera();
    hap(18);
    SH.data=jpeg;
    preview.src=jpeg;
    $('sRe').textContent=fromFile?'調整し直す':'撮り直す';
    setMode('review','この写真でいい？');
    $('sToggle').focus({preventScroll:true});
  }
  $('sToggle').onclick=async()=>{
    const request=session;
    if(group.hidden){
      try{
        await preview.decode();
        if(request!==session||mode!=='review') return;
        drawMosaic(group,false,{idx:SH.idx,el:preview});
      }catch{
        if(request===session) toast('全体の表示に失敗しました');
        return;
      }
    }
    group.hidden=!group.hidden;
    preview.hidden=!group.hidden;
    $('sToggle').querySelector('span').textContent=group.hidden?'全体で見る':'写真に戻る';
    $('sToggle').setAttribute('aria-pressed',String(!group.hidden));
    $('sTip').textContent=group.hidden?'この写真でいい？':'全体の見え方';
  };
  $('sRe').onclick=()=>{
    if(SH.sending||mode!=='review') return;
    resetReview();
    if(picture){session++;editPicture();}
    else startCamera(face);
  };
  $('sUse').onclick=async()=>{
    if(!SH.data||SH.sending||mode!=='review') return;
    lock(true);$('sError').textContent='';
    const request=session;
    try{await submitPose(SH.idx,SH.data,name.value.trim());}
    catch(e){
      if(request===session){
        $('sError').textContent=e.message||'送信できませんでした。もう一度試してね。';
        $('sUse').scrollIntoView({block:'nearest'});
      }
    }finally{
      if(request===session) lock(false);
    }
  };
})();
