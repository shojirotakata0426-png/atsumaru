// Bay District. One metre per scene unit. The street graph also drives the navigator.
window.cityGame=async function({T,readGLB,bodywork,renderer,exit,audio,opts={},fire}){
 const body=bodywork(await readGLB('car'));
 const bounds=new T.Box3().setFromObject(body),half=Math.max(bounds.max.x,-bounds.min.x)*.96;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.09,2200);
 const V=(...a)=>new T.Vector3(...a), PI=Math.PI, {sin,cos,abs,hypot,min,max}=Math,
 clamp=(v,a,b)=>min(b,max(a,v)), mix=(a,b,t)=>a+(b-a)*t;
 let seed=8123;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mobile=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;
 const mat=o=>new T.MeshLambertMaterial(o),flat=o=>new T.MeshBasicMaterial(o);
 function mesh(geo,m,parent=scene){const obj=new T.Mesh(geo,m);parent.add(obj);return obj}
 function tex(w,h,draw,repeat=false){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  if(repeat){t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}return t
 }
 const sky=tex(2048,1024,(g,w,h)=>{
  const grad=g.createLinearGradient(0,0,0,h);
  for(const [p,s] of [[0,'#28639b'],[.36,'#6aa7cf'],[.435,'#f4beb4'],[.475,'#ffd79c'],[.5,'#ffbd87'],[.516,'#758896'],[.58,'#303745'],[1,'#20222d']])grad.addColorStop(p,s);
  g.fillStyle=grad;g.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){
   let x=rand()*w,y=340+rand()*135;
   g.fillStyle='rgba(255,239,218,.13)';
   g.beginPath();g.ellipse(x,y,8+rand()*85,rand()*3,0,0,PI*2);g.fill()
  }
  const x=464,y=466,glow=g.createRadialGradient(x,y,16,x,y,166);
  glow.addColorStop(0,'#fff8aa');glow.addColorStop(.3,'#ffb65599');glow.addColorStop(1,'#ffcc5500');
  g.fillStyle=glow;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(x,y,19,0,PI*2);g.fill();
 });
 scene.background=sky;sky.mapping=T.EquirectangularReflectionMapping;
 const env=tex(512,256,(g,w,h)=>g.drawImage(sky.image,0,0,w,h));
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;
 scene.fog=new T.FogExp2(0xffd1ad,.00335);
 const sun=new T.DirectionalLight(0xffd69c,2.65);sun.position.set(-300,370,-480);
 scene.add(sun,new T.HemisphereLight(0xfff7ed,0xaeafd4,1.75));
 const S=100,B=300,W=12,edge=B+W,unit=new T.BoxGeometry(),plain=mat({}),lit=flat({toneMapped:false});
 const batches=new Map(),temp=new T.Object3D();
 function put(m,geo,col,x,y,z,w,h,d,ry=0,rz=0,rx=0){
  if(!batches.has(m))batches.set(m,new Map());
  const rows=batches.get(m);if(!rows.has(geo))rows.set(geo,[]);
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix();
  rows.get(geo).push([temp.matrix.clone(),new T.Color(col)])
 }
 const box=(x,y,z,w,h,d,c,m=plain,ry=0,rz=0)=>put(m,unit,c,x,y,z,w,h,d,ry,rz);
 const ground=(w,h,y,m)=>{const o=mesh(new T.PlaneGeometry(w,h),m);o.rotation.x=-PI/2;o.position.y=y;return o};
 const road=tex(512,512,(g,w,h)=>{
  g.fillStyle='#474952';g.fillRect(0,0,w,h);
  const d=g.getImageData(0,0,w,h);
  for(let i=0;i<d.data.length;i+=4){const l=rand()*32-16;for(let j=0;j<3;j++)d.data[i+j]+=l}
  g.putImageData(d,0,0);
  for(let i=0;i<8;i++){g.fillStyle='#17172216';g.fillRect(rand()*512,0,rand()*4,512)}
 },true);road.repeat.set(45,45);
 ground(628,628,0,mat({map:road}));
 const sea=tex(512,512,(g,w,h)=>{
  g.fillStyle='#327990';g.fillRect(0,0,w,h);for(let i=0;i<6700;i++){g.fillStyle=rand()>.8?'#f9dcc97a':'#17395e44';g.fillRect(rand()*512,rand()*512,2+rand()*30,rand()*2)}
 },true);sea.repeat.set(75,155);
 ground(3000,3000,-1.3,mat({map:sea}));
 const ochre='#e2a853',white='#ded9c9',iron='#35414c';
 for(let axis=0;axis<2;axis++){
  const strip=(x,z,w,d,c,y=.014,h=.013,m=plain)=>axis?box(z,y,x,d,h,w,c,m):box(x,y,z,w,h,d,c,m);
  for(let i=-B;i<=B;i+=S)for(let j=-B;j<B;j+=S){
   for(const sign of [-1,1]){
    strip(i+sign*.16,j+50,.12,74,ochre);
    strip(i+sign*10.9,j+50,.15,74,white);
    for(let k=0;k<8;k++)strip(i+sign*5.5,j+17+9*k,.17,3.9,white);
    for(let k=0;k<9;k++)strip(i+sign*(.8+k*1.14),j+13.9,.58,2.55,white);
    for(let k=0;k<9;k++)strip(i+sign*(.8+k*1.14),j+86.1,.58,2.55,white);
    strip(i+sign*5.55,j+(sign===1?16:84),10.7,.38,white);
   }
  }
  for(const sign of [-1,1]){
   strip(sign*313,0,1.9,.1+627,white,.18,.38);
   strip(sign*312.75,0,.14,627,iron,.81,.14);
   for(let z=-311;z<312;z+=5)strip(sign*312.75,z,.13,.65,iron,.54,.13);
  }
 }
 // Windows scale with floor count; repeating facades are drawn once per architectural style.
 function facade(color,glass,trim,mode){
  const map=tex(512,512,(g,w,h)=>{
   g.fillStyle=color;g.fillRect(0,0,w,h);
   for(let y=0;y<512;y+=64)for(let x=0;x<512;x+=64){
    let k=mode===2?9:2;
    g.fillStyle=rand()<.13?'#ffca80':glass;g.fillRect(x+k,y+k,64-2*k,mode===1?37:64-2*k);
    g.fillStyle='rgba(255,239,222,'+(rand()*.25)+')';g.fillRect(x+k,y+k,25,mode===1?37:64-2*k);
    g.fillStyle=trim;g.fillRect(x+31,y,2,mode===1?39:64);
    if(mode===1){g.fillRect(x,y+39,64,5);g.fillStyle='#3a313350';g.fillRect(x,y+44,64,9)}
   }
  },true);
  const m=mat({map});
  m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv *= vec2(floor(length(instanceMatrix[0].xyz+instanceMatrix[2].xyz)/33.94*8.+.5)/8.,floor(length(instanceMatrix[1].xyz)/3.6+.5)/8.);')};return m
 }
 const facades=[facade('#304556','#345770','#233444',0),facade('#ddd3c5','#5b7481','#eee4cf',1),facade('#b8755b','#34414f','#443a36',2),facade('#7f898e','#315664','#b3b5b3',0),facade('#e9bc86','#57535b','#f7dfb6',1)];
 const signs=['MARINA','PORT  07','RIVIERA','KAI','STUDIO','Q47','BAY CLUB','NORTH'];
 const signsMat=signs.map((label,i)=>flat({toneMapped:false,map:tex(512,80,g=>{
  g.fillStyle=['#ca4322','#165659','#172738','#884332'][i%4];g.fillRect(0,0,512,80);
  g.fillStyle='#fff4bd';g.font='900 50px sans-serif';g.textAlign='center';g.fillText(label,256,59)
 })}));
 const trunk=new T.CylinderGeometry(.13,.26,1,7),leaf=new T.BufferGeometry();
 leaf.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.4,.54,0,.5,.42,-.125,.5,.42,.125,.78,.22,-.095,.78,.22,.095,1,-.43,0],3));
 leaf.setIndex([0,1,2,0,3,1,2,1,4,1,3,5,1,5,4,4,5,6]);leaf.computeVertexNormals();
 const foliage=mat({side:T.DoubleSide});
 function palm(x,z){
  const h=5+rand()*4;put(plain,trunk,'#725341',x,h/2,z,1,h,1);
  for(let i=0;i<10;i++)put(foliage,leaf,i%2?'#477142':'#284936',x,h,z,2.7+rand(),2,3.9,i*2.4,rand()*.8-.33);
 }
 function streetlight(x,z,s){
  box(x,3.9,z,.15,7.8,.15,iron);box(x+s*.86,7.8,z,1.94,.12,.18,iron);
  box(x+s*1.54,7.7,z,.83,.1,.32,'#ffe4ac',lit);
  box(x,.51,z,.33,1,.33,iron)
 }
 const plazas=new Set(['-200,100','100,-200']),shadow=flat({transparent:true,opacity:.24,depthWrite:false,color:0x132034});
 for(let a=-B;a<B;a+=S)for(let b=-B;b<B;b+=S){
  const X=a+50,Z=b+50;
  if(plazas.has(a+','+b)){
   for(let i=0;i<12;i++)box(a+21+i*5,.012,b+25,.17,.012,10,white);
   for(let r of [14,14.35,16,16.35]){
    const o=mesh(new T.RingGeometry(r,r+.19,60),flat({color:0x262931}));o.rotation.x=-PI/2;o.position.set(X,.014,Z+4)
   }
   continue
  }
  box(X,.086,Z,76,.175,76,'#b3ada4');box(X,.17,Z,73,.1,73,'#939498');
  for(let s of [-1,1]){
   streetlight(X+s*36,Z+s*21,s);streetlight(X+s*36,Z-s*21,s);
   palm(X+s*35,Z);palm(X,Z+s*35);
   if(a===-300){palm(-313,Z+s*29);palm(-313,Z+s*4)}
  }
  for(let i of [-1,1])for(let j of [-1,1]){
   const x=X+i*17,z=Z+j*17,w=24+rand()*8,d=25+rand()*7,
   h=3.6*(2+Math.floor(rand()*(a===-300?5:7+22*max(0,1-hypot(x-90,z+70)/212)))),
   style=Math.floor(rand()*facades.length),c=style===0?'#485768':'#dfccb3';
   box(x,2.15,z,w+.5,4.1,d+.5,'#30414c');
   box(x,4.13,z,w+1.2,.54,d+1.2,c);
   box(x,4.35+h/2,z,w,h,d,'#ffffff',facades[style]);
   box(x,4.55+h,z,w+.55,.56,d+.55,c);
   box(x,5.5+h,z,w*.55,2.2,d*.6,'#7a7875');
   if(h>55)box(x,12+h,z,.43,14,.43,iron);
   for(let k=-2;k<=2;k++){
    box(x+k*5.4,2.18,z+j*(d/2+.36),.49,4,.48,c);
    box(x+i*(w/2+.36),2.18,z+k*5.4,.48,4,.5,c)
   }
   box(x,3.55,z+j*(d/2+.52),13,1.86,.45,'#ffffff',signsMat[Math.floor(rand()*8)]);
   box(x+i*(w/2+.52),3.55,z,14,2,.42,'#ffffff',signsMat[Math.floor(rand()*8)],PI/2);
   box(x+i*(w/2+1.35),2.58,z,2.5,.22,15,c);
   // Low, projected shadows on the roadway.
   if(j>0)box(x+3,.032,z+d*.5+min(h*.33,13),w,.01,min(26,h*.66),'#ffffff',shadow);
  }
 }
 const mountain=new T.ConeGeometry(1,1,8);
 for(let i=0;i<56;i++){
  let a=i*2.4,r=600+rand()*125,h=52+rand()*132;
  put(plain,mountain,'#76637b',sin(a)*r,-3,cos(a)*r,95+rand()*100,h*2,130,a)
 }
 for(const [m,list] of batches)for(const [geo,rows] of list){
  const obj=new T.InstancedMesh(geo,m,rows.length);
  rows.forEach(([matrix,c],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,c)});scene.add(obj)
 }
 batches.clear();
 const car=new T.Group(),wheels=[],tail=[];
 scene.add(car);car.add(body);body.position.y=.045;
 body.traverse(o=>{if(o.name.startsWith('Wheel'))wheels.push(o);if(o.material?.name==='TailRed'){tail.push(o.material);o.material.emissive.set(0xff1102)}});
 const blob=tex(128,128,g=>{
  const t=g.createRadialGradient(64,64,0,64,64,64);
  t.addColorStop(0,'#ffffff');t.addColorStop(.54,'#ffffffdd');t.addColorStop(1,'#ffffff00');g.fillStyle=t;g.fillRect(0,0,128,128)
 });
 const shade=mesh(new T.PlaneGeometry(3.9,7.65),flat({map:blob,color:0x080918,transparent:true,opacity:.92,depthWrite:false}),car);
 shade.rotation.x=-PI/2;shade.position.y=.046;
 // Share geometry with the selected car, but give the rival its own paint and lamps.
 const rival=car.clone(),cpuWheels=[],cpuLamps=[];
 rival.traverse(o=>{
  if(o.name.startsWith('Wheel'))cpuWheels.push(o);
  if(o.material?.name==='Paint'){o.material=o.material.clone();o.material.color.set(opts.vehicle==="t9"?0x00dcff:0xffad19)}
  if(o.material?.name==='TailRed'){o.material=o.material.clone();cpuLamps.push(o.material)}
 });
 rival.visible=false;scene.add(rival);
 const gold=flat({color:0xffc342,toneMapped:false}),mint=flat({color:0x47ffda,toneMapped:false});
 const prizes=[[-297,100],[-150,150],[-100,-100],[100,200],[300,0],[150,-150],[0,-300],[300,300],[-300,-300],[0,0]].map(([x,z])=>{
  const halo=mesh(new T.TorusGeometry(1.46,.115,6,28),gold);halo.position.set(x,1.8,z);
  const gem=mesh(new T.OctahedronGeometry(.88),mat({color:0xffda6b,emissive:0xb26206}),halo);
  gem.scale.x=.7;gem.scale.y=1.22;return halo
 });
 const gate=new T.Group();scene.add(gate);
 const circle=mesh(new T.RingGeometry(10.6,11.3,48),mint,gate);circle.rotation.x=-PI/2;circle.position.y=.08;
 mesh(new T.CylinderGeometry(11.3,11.3,3.6,48,1,true),flat({transparent:true,opacity:.26,depthWrite:false,color:0x27ffcb,side:T.DoubleSide}),gate).position.y=1.8;
 const arrow=mesh(new T.ConeGeometry(1.9,3,4),mint,gate);arrow.rotation.z=PI;
 const smoke=Array.from({length:52},()=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:blob,depthWrite:false,transparent:true,toneMapped:false}));scene.add(o);o.visible=false;return {o,life:0}
 });
 let smokeIndex=0;
 function puff(x,z,fire=false){
  const p=smoke[smokeIndex++%smoke.length];p.o.visible=true;p.o.position.set(x,.42,z);
  p.v=V(rand()-.5,rand()*.7+.25,rand()-.5).multiplyScalar(fire?15:1.4);
  p.life=p.duration=fire?1+rand()*.75:.78;p.fire=fire;
  p.o.material.color.set(fire?(rand()<.5?0xff6124:0xffdf5b):0xe5ebff)
 }
 const hud=document.createElement('div');hud.id='bay';
 hud.innerHTML=`<style>
 #bay{position:fixed;inset:0;z-index:15;background:linear-gradient(#07112675,transparent 22%,transparent 70%,#0812217a);color:white;text-shadow:0 1px 5px #050b19bc;--mint:#7affe0;--glass:#0b1425d6;--pad:max(env(safe-area-inset-left),2.7vw,12px);font:600 13px var(--ui)}
 #bay *{box-sizing:border-box}
 #bay button{border-radius:5px;min-height:38px;background:#101b2ed9;border:1px solid #ffffff42;color:white;padding:7px 13px;font-weight:700}
 #bay button:active,#bay button.on{background:var(--mint);color:#0b2430}
 #bay .baytop,#bay .actions,#bay .speed,#bay .baymap,#bay .steer,#bay .gas,#bay .toast,#bay .tip{position:absolute}
 #bay .baytop,#bay .actions{top:max(3vh,env(safe-area-inset-top),12px)}
 #bay .baytop{left:var(--pad);background:var(--glass);border-left:3px solid var(--mint);padding:10px 16px;line-height:1.5;min-width:176px}
 #bay .baytop b{font:600 15px var(--num);color:var(--mint);letter-spacing:.09em}
 #bay .actions{right:var(--pad);display:flex;gap:6px}
 #bay .speed{right:var(--pad);bottom:5vh;text-align:right;font:600 13px var(--num)}
 #bay .speed strong{font:italic 800 74px/.86 barlow-condensed,sans-serif}
 #bay .bar{margin-top:7px;border-radius:2px;background:#ffffff50;overflow:hidden;width:130px;height:5px}
 #bay .bar div{height:100%;background:var(--mint)}
 #bay .baymap{left:var(--pad);bottom:4vh;opacity:.92;background:var(--glass);border:1px solid #ffffff52;border-radius:7px;padding:5px}
 #bay canvas{width:clamp(130px,21vh,204px);height:auto}
 #bay .toast,#bay .tip{left:50%;transform:translateX(-50%);text-align:center}
 #bay .toast{top:18%;color:var(--mint);font-size:clamp(14px,1.65vw,22px);filter:drop-shadow(0 1px 4px #122);font-weight:800;white-space:nowrap}
 #bay .tip{bottom:5vh;background:#091226b0;padding:8px 12px;border-radius:4px;font-size:12px}
 #bay .steer,#bay .gas{display:none;bottom:max(14px,env(safe-area-inset-bottom));gap:6px}
 #bay .steer{left:var(--pad)}#bay .gas{right:var(--pad)}
 #bay [data-key]{font:600 14px var(--num);width:clamp(49px,11vw,82px);height:clamp(52px,15vh,86px);padding:0;background:#101b2eaa}
 #bay .steer button{font-size:28px}
 #bay .gas button:last-child:not(.on){background:#66f8d6cf;color:#061927}
 #bay .cover{position:absolute;inset:0;background:#051121b8;display:grid;place-items:center}
 #bay [hidden]{display:none!important}
 #bay .dialog{width:min(380px,95vw);padding:20px;background:#0d1929f2;border-radius:10px;text-align:center;max-height:95dvh;overflow:auto;touch-action:pan-y}
 #bay .dialog b{font:600 21px var(--num);letter-spacing:.1em;color:var(--mint)}
 #bay .dialog p{line-height:1.65;margin:9px 0}
 #bay .dialog button{margin:3px}
 @media(max-width:700px),(max-height:480px){
 #bay{font-size:11px}#bay .baytop{padding:7px;min-width:130px}#bay .baytop b{font-size:12px}
 #bay .actions{gap:4px;flex-wrap:wrap;max-width:49vw;justify-content:flex-end}
 #bay .actions button{font-size:11px;min-height:32px;padding:5px 8px}
 #bay .tip{display:none}#bay .speed strong{font-size:44px}#bay .bar{width:94px}
 #bay .toast{top:25%}#bay canvas{width:105px}
 }
 #bay.touch .tip{display:none}#bay.touch :is(.gas,.steer){display:flex}
 #bay.touch :is(.speed,.baymap){bottom:calc(clamp(52px,15vh,86px) + max(26px,env(safe-area-inset-bottom) + 12px))}
 @media(max-height:356px){#bay.touch canvas{width:78px}#bay .toast{top:30%}}
 #bay #b-tag:not(.on){border-color:#ffc366;color:#ffd894}
 #bay #b-lock{margin-top:4px;height:4px;background:#fff3}
 #bay #b-lock i{display:block;height:100%;background:var(--mint);transform-origin:left}
 #bay #b-cpu{position:absolute;transform:translate(-50%,-100%);font:800 12px var(--ui);padding:3px 8px;background:#0a1728ea;border-radius:4px;color:#ffcf67;pointer-events:none;white-space:nowrap}
 #bay #b-cpu:after{content:"";position:absolute;left:50%;top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:currentColor}
 #bay #b-rules{position:absolute;left:50%;transform:translateX(-50%);top:max(110px,20vh);background:var(--glass);padding:10px 15px;border-radius:6px;line-height:1.6;width:max-content;max-width:96vw;text-align:center;pointer-events:none}
 #bay #b-rules strong{color:var(--mint)}
 #bay .toast,#bay .tip{pointer-events:none}
 @media(max-width:520px){#bay .actions{max-width:51vw}#bay .actions button{padding:4px 6px}#bay .baytop{min-width:0;width:41vw}#bay .toast{font-size:12px}}
 @media(max-height:480px){#bay #b-rules{top:48px;padding:4px 10px}#bay .toast{top:29%;font-size:12px}#bay .dialog{padding:12px}}
 </style>
 <div class="baytop"><b id="b-title">BAY DISTRICT</b><div id="b-info"></div><div id="b-stats"></div><div id="b-lock" hidden><i></i></div></div>
 <div class="actions"><button id="b-tag">チェイスタグ</button><button id="b-deliver">配達</button><button id="b-race">タイム挑戦</button><button id="b-reset">復帰</button><button id="b-pause" aria-label="一時停止">Ⅱ</button></div>
 <div class="baymap"><canvas width="336" height="336"></canvas></div>
 <div class="speed"><strong id="b-v">0</strong> KM/H<div class="bar"><div></div></div><div id="b-hp"></div></div>
 <div id="b-cpu" hidden></div>
 <div id="b-rules" hidden><strong>加速で開始　／　まずは鬼！</strong><br>CPUの10 m以内に0.5秒で鬼が交代。交代後3秒は無敵。<br>60秒後に逃げている方が勝ち！</div>
 <div class="toast"></div><div class="tip">WASD / 矢印　運転　　Space　ドリフト　　R　復帰　　Esc　メニュー</div>
 <div class="steer"><button data-key="ArrowLeft">‹</button><button data-key="ArrowRight">›</button></div>
 <div class="gas"><button data-key="Space">DRIFT</button><button data-key="ArrowDown">停止<br>後退</button><button data-key="ArrowUp">加速</button></div>
 <div class="cover" hidden><div class="dialog"><b>BAY DISTRICT</b>
 <p id="b-help">金色のリングを集めて街を探索しよう。<br>緑の円に入ると配達・タイム挑戦が進むよ。<br>急なカーブは減速してドリフト！</p>
 <p id="b-help-tag" hidden>10 m以内を0.5秒キープすると鬼が交代。<br>交代後3秒は無敵。大破すると鬼に。終了時に逃げていれば勝ち！<br>オレンジの丸がCPU、白い矢印が自分。</p>
 <p id="b-record"></p><button class="on" id="b-resume">再開</button><button id="b-sound"></button><button id="b-home">タイトルへ</button>
 </div></div>
 <div id="b-result" class="cover" hidden><div class="dialog"><b id="b-verdict"></b><p id="b-summary"></p><button id="b-again" class="on">もう一度</button><button id="b-free">フリードライブへ</button></div></div>`;
 document.body.append(hud);if(mobile)hud.classList.add('touch');
 const $=q=>hud.querySelector(q),ctx=$('canvas').getContext('2d'),cover=$('.cover');
 const events=new AbortController(),listen=(e,k,f,cap=false)=>e.addEventListener(k,f,{signal:events.signal,capture:cap});
 const keys=new Set(),touches=new Map(),held=k=>keys.has(k)||[...touches.values()].includes(k);
 let x=-297,z=251,yaw=0,heading=0,vel=0,steer=0,slip=0,dist=0,hp=100,dead=0,hit=0,gas=0,brake=0;
 let clock=0,stamp=0,paused=false,closed=false,raf,notice=0,points=0,drift=0;
 let tag=null;
 let quest='',index=0,path=[],timer=0,started=false,scoreKey='q47.bay.1',best={time:0,jobs:0,drift:0};
 try{Object.assign(best,JSON.parse(localStorage.getItem(scoreKey)))}catch{}
 const save=()=>{try{localStorage.setItem(scoreKey,JSON.stringify(best))}catch{}};
 const msg=(s,t=2)=>{$('.toast').textContent=s;notice=clock+t};
 const beep=(...args)=>{if(!opts.muted)audio?.beep(...args)};
 const clear=()=>{keys.clear();touches.clear();hud.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('on'))};
 function pause(v){
  if(tag?.over)return;
  $('#b-help').hidden=!!tag;$('#b-help-tag').hidden=!tag;
  paused=v;clear();cover.hidden=!v;stamp=0;
  if(v){audio?.update(null,false);$('#b-record').textContent='ベスト '+(best.time?best.time.toFixed(2)+' 秒':'—')+'　配達 '+best.jobs+' 件　ドリフト '+best.drift+' m';$('#b-sound').textContent=opts.muted?'音をオン':'音をオフ'}
 }
 function quit(){
  closed=true;cancelAnimationFrame(raf);events.abort();clear();hud.remove();audio?.update(null,false);
  const items=new Set([sky,env]);
  scene.traverse(o=>{if(o.isInstancedMesh)items.add(o);if(o.geometry&&!o.isSprite)items.add(o.geometry);if(o.material){items.add(o.material);if(o.material.map)items.add(o.material.map)}});
  for(const o of items)o.dispose();scene.clear();exit()
 }
 function spawn(reset=false){
  if(reset){x=-297;z=251;yaw=0}
  else {
   const nx=Math.round(x/S)*S,nz=Math.round(z/S)*S;
   if(abs(x-nx)<abs(z-nz)){x=nx;yaw=z>260?0:z< -260?PI:cos(yaw)>0?0:PI}
   else{z=nz;yaw=x>260?-PI/2:x< -260?PI/2:sin(yaw)>0?PI/2:-PI/2}
  }
  hp=100;vel=hit=dead=slip=steer=drift=0;heading=yaw;car.visible=true;clear()
 }
 function mission(type,restart=false){
  if(dead||paused)return;
  if(!restart&&quest===type)type='';
  if(type==='tag'&&!tag)for(const p of prizes){p.userData.collected=!p.visible;p.visible=false}
  else if(tag&&type!=='tag')for(const p of prizes)p.visible=!p.userData.collected;
  quest=type;index=timer=0;started=false;
  tag=null;rival.visible=type==='tag';
  $('#b-rules').hidden=$('#b-lock').hidden=!rival.visible;$('#b-cpu').hidden=true;
  if(type==='tag'){
   spawn(true);path=[];gas=brake=0;msg('',0);
   tag={hunter:true,left:60,lock:0,cool:0,swaps:0,over:false,
    cpu:{x:-297,z:225,yaw:0,speed:0,travel:0,goal:[-300,200],think:0,steer:0}};
  }else if(type==='sprint'){
   spawn(true);path=[[-300,0],[-300,-200],[0,-200],[0,100],[300,100],[300,300],[-300,300]];
   msg('加速でスタート  ·  緑の円を順番に通過',3)
  }else if(type==='job'){
   const stops=[[-200,300],[200,-300],[300,100],[-300,-100],[0,0],[100,200],[-100,-200]];
   const a=stops.filter(([u,v])=>hypot(x-u,z-v)>130);
   const start=a[Math.floor(rand()*a.length)],end=stops.filter(([u,v])=>hypot(start[0]-u,start[1]-v)>330);
   path=[start,end[Math.floor(rand()*end.length)]];msg('緑の円で荷物を受け取ろう')
  }else{path=[];msg('フリードライブ')}
  for(const [id,key] of [['#b-tag','tag'],['#b-race','sprint'],['#b-deliver','job']])$(id).classList.toggle('on',quest===key)
 }
 function recover(){
  if(paused||dead)return;
  if(tag){msg('対戦中は手動で復帰できません');return}
  if(quest==='sprint'){mission('');mission('sprint')}else{spawn();msg('車を修理しました')}
 }
 function leaveResult(again){
  $('#b-result').hidden=true;paused=false;stamp=0;dead=0;spawn(true);
  mission(again?'tag':'',true)
 }
 $('#b-again').onclick=()=>leaveResult(true);$('#b-free').onclick=()=>leaveResult(false);
 $('#b-tag').onclick=()=>mission('tag');
 $('#b-race').onclick=()=>mission('sprint');$('#b-deliver').onclick=()=>mission('job');$('#b-reset').onclick=recover;
 $('#b-pause').onclick=()=>pause(true);$('#b-resume').onclick=()=>pause(false);$('#b-home').onclick=quit;
 $('#b-sound').onclick=()=>{opts.muted=!opts.muted;if(!opts.muted)audio?.start();pause(true)};
 listen(window,'blur',()=>pause(true));listen(document,'visibilitychange',()=>{if(document.hidden)pause(true)});
 listen(window,'keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','Escape','KeyP','KeyR'].includes(e.code))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP'))pause(!paused);
  else if(!paused){keys.add(e.code);if(e.code==='KeyR'&&!e.repeat)recover()}
 },true);
 listen(window,'keyup',e=>keys.delete(e.code),true);
 for(const button of hud.querySelectorAll('[data-key]')){
  listen(button,'pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);touches.set(e.pointerId,button.dataset.key);button.classList.add('on')});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(button,event,e=>{touches.delete(e.pointerId);button.classList.remove('on')})
 }
 const hatch=opts.vehicle==='h3',coupe=opts.vehicle==='s8';
 const truck=opts.vehicle==='t9',roadster=opts.vehicle==='m2',proto=opts.vehicle==='r6';
 const top=hatch?45:coupe?54:truck?47:roadster?51:proto?69:61,turn=hatch?1.94:coupe?1.73:truck?1.42:roadster?2.02:proto?1.53:1.6;
 let smokeAt=0;
 function progress(){
  if(tag)return;
  for(const p of prizes)if(p.visible&&hypot(x-p.position.x,z-p.position.z)<5){
   p.visible=false;points++;beep(690,.35,.38,1570);
   msg(points===prizes.length?'全リング回収！':'リング  '+points+' / '+prizes.length)
  }
  if(!quest||hypot(path[index][0]-x,path[index][1]-z)>11.3)return;
  beep(810,.4,.33,1280);
  if(++index<path.length){msg(quest==='job'?'集荷完了！  次は届け先へ':'通過  '+index+' / '+path.length,1.3);return}
  const job=quest==='job',record=!best.time||timer<best.time,t=timer;
  if(job)best.jobs++;else if(record)best.time=t;
  save();mission('');
  if(!job){
   const ribbon=document.createElement('div');
   ribbon.style.cssText='position:absolute;left:50%;top:32%;translate:-50% -50%;padding:6px 26px;background:#091523da;border-left:5px solid #ff5730;font:italic 900 min(10vh,10vw)/1.2 sans-serif;color:white;pointer-events:none';
   ribbon.textContent='FINISH';hud.append(ribbon);
   ribbon.animate(reduced?[{opacity:1},{opacity:0}]:[{transform:'translateX(-70%)',opacity:0},{transform:'translateX(0)',opacity:1,offset:.15},{opacity:1,offset:.8},{transform:'translateX(40%)',opacity:0}],1900).onfinish=()=>ribbon.remove()
  }
  msg(job?'配達完了！  累計 '+best.jobs+' 件':(record?'自己新記録！  ':'ゴール！  ')+t.toFixed(2)+' 秒',4)
 }
 // Streets are the space between solid blocks. Resolve contact on the nearest face.
 function block(u,v,pad){
  const a=Math.floor(u/S)*S,b=Math.floor(v/S)*S;
  if(a< -B||a>=B||b< -B||b>=B||plazas.has(a+','+b))return null;
  const dx=u-a-50,dz=v-b-50,r=50-W+pad;
  if(abs(dx)>=r||abs(dz)>=r)return null;
  return abs(dx)>abs(dz)?[Math.sign(dx)*(r-abs(dx)),0]:[0,(Math.sign(dz)||1)*(r-abs(dz))]
 }
 // Route via clear junctions. Along the grid, every pair of junctions has a
 // shortest path of Manhattan length, in either order of x and z travel.
 const junctions=[];
 for(let a=-B;a<=B;a+=S)for(let b=-B;b<=B;b+=S)junctions.push([a,b]);
 function clearRoad(a,b,u,v,pad=2.5){
  const n=Math.ceil(hypot(u-a,v-b)/2);
  for(let i=1;i<n;i++)if(block(mix(a,u,i/n),mix(b,v,i/n),pad))return false;
  return true
 }
 function navigate(c){
  const dx=sin(c.yaw),dz=-cos(c.yaw),gap=hypot(c.x-x,c.z-z);
  const ahead=clamp(gap/60,0,.7)*vel;
  let tx=x+ahead*sin(heading),tz=z-ahead*cos(heading);
  if(block(tx,tz,2.1)||max(abs(tx),abs(tz))>309){tx=x;tz=z}
  if(!tag.hunter&&clearRoad(c.x,c.z,tx,tz,1.6)){
   c.goal=[tx,tz];c.direct=true;return
  }
  c.direct=false;
  if(tag.hunter&&c.goal&&hypot(c.x-c.goal[0],c.z-c.goal[1])>12)return;
  const last=c.goal;
  let bestCost=Infinity,goal=null;
  for(const j of junctions){
   const [u,v]=j,a=u-c.x,b=v-c.z,d=hypot(a,b);
   if(d<11||d>145||!clearRoad(c.x,c.z,u,v,1.65))continue;
   const bend=1-(a*dx+b*dz)/d;
   const cost=tag.hunter?
    -hypot(u-x,v-z)+bend*46+rand()*26+(j===last?200:0)+d*.36:
    d+abs(tx-u)+abs(tz-v)+bend*17;
   if(cost<bestCost){bestCost=cost;goal=j}
  }
  c.goal=goal||[Math.round(c.x/S)*S,Math.round(c.z/S)*S]
 }
 function stepTag(dt){
  const c=tag.cpu;
  c.think-=dt;
  if(c.think<=0){navigate(c);c.think=.095}
  const a=c.goal[0]-c.x,b=c.goal[1]-c.z,d=hypot(a,b);
  const delta=Math.atan2(a,-b)-c.yaw,angle=Math.atan2(sin(delta),cos(delta));
  const cruise=tag.hunter?min(32,top*.62):top*.96;
  // Brake before a junction, retain speed on a straight, tighten slow turns.
  let target=min(cruise,c.direct?cruise:Math.sqrt(12*12+42*max(0,d-13)),cruise/(1+3*angle*angle));
  const gap=hypot(c.x-x,c.z-z);
  if(c.direct&&gap<14)target=min(target,max(0,vel*cos(c.yaw-heading)+(gap-5)*2.8));
  const accel=clamp(target-c.speed,-25*dt,(tag.hunter?9:15)*dt);
  c.braking=accel<-.01;c.speed+=accel;
  const yawRate=min(2.5,24/max(c.speed,1));
  c.steer=clamp(angle*3,-1,1);c.yaw+=c.steer*dt*yawRate;
  const travel=c.speed*dt;
  c.x=clamp(c.x+sin(c.yaw)*travel,-309.6,309.6);c.z=clamp(c.z-cos(c.yaw)*travel,-309.6,309.6);
  c.travel+=travel;
  const push=block(c.x,c.z,2.4);
  if(push||max(abs(c.x),abs(c.z))>=309.6){
   if(push){c.x+=push[0];c.z+=push[1]}
   c.speed*=Math.exp(-dt*12);c.goal=null;c.think=0
  }
  tag.cool=max(0,tag.cool-dt);
  tag.lock=!dead&&!tag.cool&&gap<=10&&clearRoad(c.x,c.z,x,z,0)?tag.lock+dt:0;
  if(tag.lock>=.5){
   tag.hunter=!tag.hunter;tag.cool=3;tag.lock=0;tag.swaps++;c.goal=null;c.think=0;
   beep(tag.hunter?390:860,.4,.3,tag.hunter?210:1400);
   msg(tag.hunter?'捕まった！　次は追いかけろ':'タグ成功！　逃げろ！',1.65)
  }
  tag.left=max(0,tag.left-dt);
  if(!tag.left)finishTag()
 }
 function finishTag(){
  const won=!tag.hunter;
  tag.over=true;paused=true;clear();audio?.update(null,false);
  $('#b-result').hidden=false;$('#b-verdict').textContent=won?'勝利！':'敗北…';
  $('#b-summary').textContent=(won?'最後まで逃げ切った！':'CPUに逃げ切られた！')+'　鬼交代 '+tag.swaps+' 回';
  beep(won?560:310,.5,.65,won?1460:120)
 }
 const projected=V(),cpuLabel=$('#b-cpu');
 function drawTag(){
  const c=tag.cpu;
  rival.position.set(c.x,0,c.z);rival.rotation.y=-c.yaw;
  rival.children[0].rotation.z=c.steer*min(c.speed*.002,.045);
  for(const w of cpuWheels)w.rotation.set(-c.travel/max(.25,w.position.y),w.name.startsWith('WheelF')?-c.steer*.38:0,0,'YXZ');
  for(const m of cpuLamps)m.emissiveIntensity=c.braking?9:1.4;
  cam.updateMatrixWorld();projected.set(c.x,truck?2.95:2.4,c.z).project(cam);
  cpuLabel.hidden=(!started&&innerHeight<360)||projected.z>1||projected.z<0||abs(projected.x)>1||abs(projected.y)>1;
  cpuLabel.style.left=clamp((1+projected.x)*innerWidth*.5,45,innerWidth-45)+'px';
  cpuLabel.style.top=(1-projected.y)*50+'%';
  cpuLabel.textContent=tag.hunter?'CPU · 逃走':'CPU · 鬼'
 }
 function step(dt){
  clock+=dt;hit=max(0,hit-dt);
  if(quest==='sprint'&&started)timer+=dt;
  if(tag&&started&&!dead)stepTag(dt);
  if(paused)return;
  if(dead){
   dead=max(0,dead-dt);
   if(!dead){spawn();msg('復帰！')}
   return
  }
  gas=+(held('ArrowUp')||held('KeyW'));brake=+(held('ArrowDown')||held('KeyS'));
  if(gas||brake){started=true;if(tag)$('#b-rules').hidden=true}
  const input=+(held('ArrowRight')||held('KeyD'))- +(held('ArrowLeft')||held('KeyA'));
  steer=mix(steer,input,1-Math.exp(-dt*(hatch?13:roadster?15:truck?8:10)));
  const hand=held('Space'),speed=abs(vel),slide=hand&&speed>6;
  let thrust=gas-brake;
  if(thrust)vel+=dt*thrust*(vel*thrust<0?24:thrust<0?7:hatch?13:coupe?14:truck?12:proto?16:roadster?15.5:15);
  const drag=(gas?1:2.6)+speed*speed*12/(top*top)+(hand?8:0)+abs(steer)*speed*.098;
  vel=Math.sign(vel)*clamp(abs(vel)-dt*drag,0,vel<0?12:top);
  yaw+=dt*steer*turn*clamp(vel/9,-1,1)*(slide?1.35:1)/(1+max(0,speed-17)*.025);
  heading=mix(heading,yaw,1-Math.exp(-dt*(slide?(coupe?2.5:truck?3:proto?4.3:3.5):12)));
  slip=clamp((slide?.38:0)+abs(yaw-heading)*.98,0,1);
  const dx=sin(heading),dz=-cos(heading);
  dist+=dt*vel;x+=dt*vel*dx;z+=dt*vel*dz;
  const limit=edge-half;
  let push=[0,0]
  for(const off of [-bounds.min.z-half,0,half-bounds.max.z]){
   const u=x+off*sin(yaw),v=z-off*cos(yaw)
   const q=block(u,v,half)||[clamp(u,-limit,limit)-u,clamp(v,-limit,limit)-v]
   if(abs(q[0])+abs(q[1])>abs(push[0])+abs(push[1]))push=q
  }
  if(push[0]||push[1]){
   x+=push[0];z+=push[1];
   const impact=abs(vel)*(push[0]?abs(dx):abs(dz));
   if(impact>5&&!hit){
    hp=max(0,hp-Math.round(min(55,(impact-5)*2.24)*(truck?.65:1)));hit=.48;
    if(!hp){
     if(tag){if(!tag.hunter)tag.swaps++;tag.hunter=true;tag.lock=0;tag.cool=0;tag.cpu.goal=null;tag.cpu.think=0}
     dead=2.5;car.visible=false;vel=0;clear();
     if(!opts.muted)audio?.boom?.();
     beep(152,.96,.96,19);beep(83,.8,1.4,16);msg(tag?'大破！ 鬼として復帰…':'大破！  自動復帰中…',2.5);return
    }
   }
   if(impact>speed*.42)vel*=-.29;
   else vel*=Math.exp(-dt*4)
  }
  if(slide&&abs(yaw-heading)>.16){
   drift+=speed*dt;
   if(clock>=smokeAt){
    smokeAt=clock+.045;
    for(const s of [-1,1])puff(x-1.52*sin(yaw)+s*.81*cos(yaw),z+1.52*cos(yaw)+s*.81*sin(yaw))
   }
  }else if(drift){
   if(Math.floor(drift)>best.drift){best.drift=Math.floor(drift);save()}
   drift=0
  }
  progress()
 }
 function mapDraw(){
  ctx.clearRect(0,0,336,336);ctx.save();ctx.translate(168,168);ctx.scale(.5,.5);
  ctx.fillStyle='#e1edf581';ctx.fillRect(-312,-312,624,624);
  ctx.fillStyle='#162233';
  for(let a=-B;a<B;a+=S)for(let b=-B;b<B;b+=S)if(!plazas.has(a+','+b))ctx.fillRect(a+12,b+12,76,76);
  function dot(u,v,r,color){ctx.fillStyle=color;ctx.beginPath();ctx.arc(u,v,r,0,2*PI);ctx.fill()}
  if(!tag)for(const p of prizes)if(p.visible)dot(p.position.x,p.position.z,9,'#ffd45c');
  if(tag){
   const c=tag.cpu;dot(c.x,c.z,32+sin(clock*6)*5,'#ffad1960');dot(c.x,c.z,19,'#091829');dot(c.x,c.z,14,'#ffad19')
  }else if(quest){
   const [u,v]=path[index];
   ctx.strokeStyle='#77ffe4';ctx.lineWidth=9;ctx.beginPath();ctx.moveTo(x,z);
   if(abs(x-Math.round(x/S)*S)<abs(z-Math.round(z/S)*S))ctx.lineTo(x,v);else ctx.lineTo(u,z);
   ctx.lineTo(u,v);ctx.stroke();dot(u,v,21+4*sin(clock*6),'#61ffda');dot(u,v,9,'#124840')
  }
  ctx.translate(x,z);ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-28);ctx.lineTo(19,20);ctx.lineTo(0,12);ctx.lineTo(-19,20);ctx.closePath();
  ctx.fillStyle=tag?'#fff':'#ff5834';ctx.fill();ctx.strokeStyle=tag?'#0b3651':'#fff';ctx.lineWidth=5;ctx.stroke();ctx.restore()
 }
 const bar=$('.bar div');
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches,fireFX=fire(scene,reduced);
 function draw(dt){
  car.position.set(x,0,z);car.rotation.y=-yaw;fireFX(dt,{hp,v:vel,wreck:dead},car,true);
  body.rotation.z=steer*min(abs(vel)*.002,.044);
  body.rotation.x=(gas-brake)*.014;
  for(const w of wheels)w.rotation.set(-dist/max(.25,w.position.y),w.name.startsWith('WheelF')?-steer*.38:0,0,'YXZ');
  for(const m of tail)m.emissiveIntensity=brake||held('Space')?9:1.4;
  for(const p of prizes){p.rotation.y=clock*1.9;p.position.y=1.7+.26*sin(clock*3)}
  for(const p of smoke)if(p.life>0){
   p.life-=dt;p.o.visible=p.life>0;
   const f=1-p.life/p.duration;
   p.o.position.addScaledVector(p.v,dt);p.o.scale.setScalar((p.fire?3:.65)+f*(p.fire?6:3.1));
   p.o.material.opacity=(1-f)*(p.fire?.97:.49);
   if(p.fire&&f>.28)p.o.material.color.set(0x353341)
  }
  gate.visible=!!quest&&!tag;
  $('#b-title').textContent=tag?'CHASE TAG':'BAY DISTRICT';
  let info='フリードライブ';
  if(tag){
   const c=tag.cpu;
   info=(tag.hunter?'鬼 · 追え！':'逃げろ！')+'　'+tag.left.toFixed(1)+' 秒';
   $('#b-stats').textContent='CPU '+Math.round(hypot(c.x-x,c.z-z))+' m　'+(tag.cool?'無敵 '+tag.cool.toFixed(1)+' 秒':'タグ '+Math.floor(tag.lock*200)+'%');
   $('#b-lock i').style.transform='scaleX('+(tag.cool?tag.cool/3:tag.lock*2)+')'
  }else if(quest){
   const [u,v]=path[index];gate.position.set(u,0,v);arrow.position.y=6+.55*sin(clock*3);
   info=(quest==='job'?(index?'届け先':'集荷地点'):'CP '+(index+1)+' / '+path.length+'　'+timer.toFixed(2)+' s')+'　'+Math.round(hypot(u-x,v-z))+' m'
  }
  $('#b-info').textContent=info;
  if(!tag)$('#b-stats').textContent='リング '+points+' / 10　'+(drift?'DRIFT '+Math.floor(drift)+' m':'配達 '+best.jobs+' 件');
  $('#b-v').textContent=Math.round(abs(vel)*3.6);
  $('#b-hp').textContent=(vel<0?'R　':'')+'HP '+hp;
  bar.style.width=hp+'%';bar.style.background=hp<35?'#ff5138':'var(--mint)';
  if(clock>notice)$('.toast').textContent='';
  mapDraw();
  const v=abs(vel),gear=1+Math.floor(v/12);
  if(!paused)audio?.update({v,gear,rpm:1050+v*90+(v%12)*186+gas*580,hit,gas,slip},!opts.muted&&!dead);
  const a=mix(heading,yaw,.22),dx=sin(a),dz=-cos(a);
  let back=(cam.aspect<1?10:7.8)+v*.021;
  while(back>2.8&&block(x-back*dx,z-back*dz,-3))back-=.45;
  cam.position.set(x-back*dx,(truck?4.28:3.42)+v*.009+hit*.24*sin(clock*98),z-back*dz);
  cam.lookAt(x+dx*6,truck?1.72:1.2,z+dz*6);
  if(tag)drawTag();
  renderer.render(scene,cam)
 }
 function resize(){
  renderer.setPixelRatio(min(devicePixelRatio,opts.light?.8:mobile?1.2:1.5,Math.sqrt(1950000/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  if(paused)renderer.render(scene,cam)
 }
 function frame(now){
  if(closed)return;
  if(!paused){
   const dt=stamp?clamp((now-stamp)/1000,0,.18):0;stamp=now;
   const n=max(1,Math.ceil(dt*90));
   for(let i=0;i<n&&!paused;i++)step(dt/n);
   draw(dt)
  }
  raf=requestAnimationFrame(frame)
 }
 listen(window,'resize',resize);
 try{resize();msg('金色のリングを集めよう',3);frame(0)}
 catch(e){quit();throw e}
};
