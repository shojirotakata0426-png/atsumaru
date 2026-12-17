// Bay District. One metre per scene unit. The street graph also drives the navigator.
window.cityGame=async function({T,readGLB,bodywork,renderer,exit,audio,opts={},fire,friend}){
 const vehicles=friend?.vehicles||[],me=friend?.me,models=new Map();
 if(friend)await Promise.all([...new Set(vehicles)].map(async id=>models.set(id,await friend.getBody(id))))
 const body=friend?models.get(vehicles[me]):bodywork(await readGLB('car'));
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
  const x=464,y=466,glow=g.createRadialGradient(x,y,7,x,y,148);
  glow.addColorStop(0,'#fff1ae');glow.addColorStop(.18,'#ffd476bb');glow.addColorStop(.62,'#ff946251');glow.addColorStop(1,'#ffcc5500');
  g.fillStyle=glow;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(x,y,12,0,PI*2);g.fill();
  // Continuous ridgelines, fading from peach to indigo toward the bay.
  for(let layer=0;layer<3;layer++){
   const haze=g.createLinearGradient(0,448,0,514);
   haze.addColorStop(0,['#d79072','#a06768','#414563'][layer]);
   haze.addColorStop(1,['#ffd19c','#f4b293','#bc8c8a'][layer]);
   g.fillStyle=haze;g.beginPath();g.moveTo(0,515);
   for(let u=0;u<=w;u+=2){
    const a=u/w*2*PI,b=a+layer*.74;
    const ridges=abs(sin(5*b)*11+sin(9*b+1)*5+sin(19*b+2)*4+sin(37*b)*1.7+cos(59*b)*.9+sin(135*b)*.5);
    const valley=.34+.66*(1-cos(a-x/w*2*PI))*.5;
    g.lineTo(u,481+layer*9-(ridges+10)*valley)
   }
   g.lineTo(w,515);g.closePath();g.fill()
  }
 });
 scene.background=sky;sky.mapping=T.EquirectangularReflectionMapping;
 const env=tex(512,256,(g,w,h)=>g.drawImage(sky.image,0,0,w,h));
 env.mapping=T.EquirectangularReflectionMapping;scene.environment=env;
 scene.fog=new T.FogExp2(0xffd1ad,.00335);
 const sun=new T.DirectionalLight(0xffd39f,2.46);sun.position.set(-70,198,-480);
 scene.add(sun,new T.HemisphereLight(0xfff6ed,0xabb7db,1.79));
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
 ground(628,628,0,opts.light?mat({map:road}):new T.MeshPhongMaterial({map:road,specular:0x292321,shininess:27,specularMap:road}));
 const sea=tex(512,512,(g,w,h)=>{
  g.fillStyle='#327990';g.fillRect(0,0,w,h);for(let i=0;i<6700;i++){g.fillStyle=rand()>.8?'#f9dcc97a':'#17395e44';g.fillRect(rand()*512,rand()*512,2+rand()*30,rand()*2)}
 },true);sea.repeat.set(75,155);
 ground(3000,3000,-1.3,opts.light?mat({map:sea}):new T.MeshPhongMaterial({map:sea,specularMap:sea,specular:0xffedb2,shininess:56}));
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
 const pool=tex(64,64,g=>{
  const grad=g.createRadialGradient(32,32,0,32,32,32);
  grad.addColorStop(0,'#fff');grad.addColorStop(.2,'#ffda9e77');grad.addColorStop(1,'#ff8f3500');
  g.fillStyle=grad;g.fillRect(0,0,64,64)
 });
 const halo=flat({map:pool,depthWrite:false,transparent:true,toneMapped:false,side:T.DoubleSide,blending:T.AdditiveBlending});
 const sheet=new T.PlaneGeometry(1,1);
 function streetlight(x,z,s){
  box(x,3.9,z,.15,7.8,.15,iron);box(x+s*.86,7.8,z,1.94,.12,.18,iron);
  box(x+s*1.54,7.7,z,.83,.1,.32,'#ffe4ac',lit);
  box(x,.51,z,.33,1,.33,iron);
  if(!opts.light){
   put(halo,sheet,'#ffeac4',x+s*1.54,7.62,z,2.9,2.3,1);
   put(halo,sheet,'#ffd992',x+s*1.54,7.62,z,2.5,2.2,1,PI/2)
  }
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
   if(a===-300){
    palm(-313,Z+s*29);palm(-313,Z+s*4);
    streetlight(-313,Z+s*16,1)
   }
  }
  for(let i of [-1,1])for(let j of [-1,1]){
   const x=X+i*17,z=Z+j*17,w=24+rand()*8,d=25+rand()*7,
   h=3.6*(2+Math.floor(rand()*(a===-300?5:7+22*max(0,1-hypot(x-90,z+70)/212)))),
   style=Math.floor(rand()*facades.length),c=style===0?'#485768':'#dfccb3';
   box(x,2.15,z,w+.5,4.1,d+.5,'#30414c');
   const trimLight=(style%2?'#cc9765':'#7494ab');
   box(x,2.8,z+j*(d/2+.3),w,.1,.08,trimLight,lit);
   box(x+i*(w/2+.3),2.8,z,.08,.1,d,trimLight,lit);
   box(x,4.13,z,w+1.2,.54,d+1.2,c);
   box(x,4.35+h/2,z,w,h,d,'#ffffff',facades[style]);
   box(x,4.55+h,z,w+.55,.56,d+.55,c);
   box(x,5.5+h,z,w*.55,2.2,d*.6,'#7a7875');
   if(h>55){
    box(x,12+h,z,.43,14,.43,iron);
    box(x,19.2+h,z,.5,.5,.5,'#ff6253',lit)
   }
   if(h>22){
    const tint=style%2?'#ffa466':'#9ed8ea';
    box(x,4+h,z+j*(d/2+.04),w,.17,.16,tint,lit);
    box(x+i*(w/2+.04),4+h,z,.16,.17,d,tint,lit)
   }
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
 // Keep the gameplay random sequence independent of the distant skyline.
 for(let i=0;i<56*3;i++)rand();
 for(const [m,list] of batches)for(const [geo,rows] of list){
  // Split dense street detail into sectors so the camera culls entire blocks behind it.
  const sectors=new Map();
  for(const row of rows){
   const a=row[0].elements;
   const sector=rows.length>=1000?Math.floor((a[12]+320)/160)+4*Math.floor((a[14]+320)/160):0;
   if(!sectors.has(sector))sectors.set(sector,[]);
   sectors.get(sector).push(row)
  }
  for(const section of sectors.values()){
   const obj=new T.InstancedMesh(geo,m,section.length);
   section.forEach(([matrix,c],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,c)});scene.add(obj)
  }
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
 // Instance each remote driver's body from a shared per-model template.
 const players=vehicles.map((id,i)=>({id,i,x:[-297,-297,-304,-300][i],z:[251,225,225,213][i],
  yaw:0,travel:0,steer:0,speed:0,lastSeen:friend.start,peer:null,lock:0}));
 const others=players.filter(c=>c.i!==me);
 function makeRival(c){
  const rival=friend?new T.Group():car.clone(),cpuWheels=[],cpuLamps=[];
  if(friend){
   const other=models.get(c.id).clone();other.position.y=.045;rival.add(other,shade.clone())
  }
  rival.traverse(o=>{
   if(o.name.startsWith('Wheel'))cpuWheels.push(o);
   if(!friend&&o.material?.name==='Paint'){o.material=o.material.clone();o.material.color.set(opts.vehicle==="t9"?0x00dcff:0xffad19)}
   if(o.material?.name==='TailRed'){o.material=o.material.clone();o.material.emissive.set(0xff1102);cpuLamps.push(o.material)}
  });
  rival.visible=!!friend;scene.add(rival);
  return {rival,cpuWheels,cpuLamps}
 }
 for(const c of others)Object.assign(c,makeRival(c));
 const cpu=friend?null:makeRival(),rival=(cpu||others[0]).rival;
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
 #bay .tag-label{position:absolute;transform:translate(-50%,-100%);font:800 12px var(--ui);padding:3px 8px;background:#0a1728ea;border-radius:4px;color:#ffcf67;pointer-events:none;white-space:nowrap}
 #bay .tag-label:after{content:"";position:absolute;left:50%;top:100%;margin-left:-5px;border:5px solid transparent;border-top-color:currentColor}
 #bay #b-rules{position:absolute;left:50%;transform:translateX(-50%);top:max(110px,20vh);background:var(--glass);padding:10px 15px;border-radius:6px;line-height:1.6;width:max-content;max-width:96vw;text-align:center;pointer-events:none}
 #bay #b-rules strong{color:var(--mint)}
 #bay .toast,#bay .tip{pointer-events:none}
 @media(max-width:520px){#bay .actions{max-width:51vw}#bay .actions button{padding:4px 6px}#bay .baytop{min-width:0;width:41vw}#bay .toast{font-size:12px}}
 @media(max-height:480px){#bay #b-rules{top:48px;padding:4px 10px}#bay .toast{top:29%;font-size:12px}#bay .dialog{padding:12px}}

 #bay{--mint:#ff633e;--glass:#0e1017db;--amber:#ffc381;--drive:clamp(60px,17vh,85px);--floor:max(14px,env(safe-area-inset-bottom));font-weight:700}
 #bay button{border-radius:7px;background:#10131dd6;min-height:43px;font:700 13px var(--ui)}
 #bay button:active,#bay button.on{color:#fff;background:#ed4628;border-color:#ff866b}
 #bay .actions{gap:6px;flex-wrap:nowrap;max-width:none}
 #bay .actions button{min-height:43px;min-width:43px;padding:6px 10px;font-size:13px}
 #bay #b-board{background:#ee4424;border-color:#ff805a}
 #bay .baytop{background:linear-gradient(90deg,#080b12ee,#0c111cad);border-left:4px solid var(--mint);padding:8px 10px;min-width:0;width:max-content;max-width:53vw}
 #bay .baytop b{font:italic 900 15px var(--num);letter-spacing:.06em;color:white}
 #bay #b-stats{color:#ffd2b5;font-size:12px;font-variant-numeric:tabular-nums}
 #bay #b-info{font-variant-numeric:tabular-nums;font-size:13px}
 #bay .gas button:last-child:not(.on){background:#d4361ddb;color:#fff;border-color:#ff896e}
 #bay.touch :is(.speed,.baymap){bottom:calc(var(--floor) + var(--drive) + 14px)}
 #bay [data-key]{height:var(--drive);min-height:0;width:clamp(52px,12vw,90px);font:800 14px var(--ui);padding:0;touch-action:none}
 #bay [data-key]:not(.on){background:#0a0e18b3}
 #bay .steer button{font:400 32px var(--ui);width:clamp(55px,16vw,95px)}
 #bay .steer,#bay .gas{gap:5px}
 #bay .gas{display:none;grid-template-columns:repeat(3,auto);align-items:end;grid-template-rows:42px var(--drive)}
 #bay.touch .gas{display:grid}
 #bay .gas [data-key=Space]{grid-area:1/1/2/3;height:42px;min-height:42px;width:100%;font:italic 900 15px var(--num);letter-spacing:.13em}
 #bay .gas [data-key=ArrowUp]{grid-area:1/3/3/4;height:100%;width:clamp(57px,14vw,95px)}
 #bay [data-key=ArrowDown]{grid-area:2/2}
 #bay .gas [data-key=ShiftLeft]{grid-area:2/1;font:800 12px var(--num);background:linear-gradient(to top,#bd361fea var(--fill,100%),#0a0e18bd 0)}
 #bay .speed{bottom:4vh;pointer-events:none}
 #bay.touch .speed{bottom:calc(var(--floor) + var(--drive) + 61px)}
 #bay .speed strong{font:italic 900 clamp(35px,7vh,61px)/1 var(--num);letter-spacing:-.05em}
 #bay .speed .bar{margin:4px 0 0 auto;width:90px}
 #bay .baymap{padding:0;line-height:0;pointer-events:none}
 #bay .tip{padding:9px 15px}
 #bay #b-rules{top:24%;max-width:90vw}
 #bay .toast{top:24%;background:#0a0d15db;padding:6px 13px;color:#fff;max-width:94vw;white-space:normal;width:max-content;line-height:1.4;border-left:3px solid var(--mint)}
 #bay .toast:empty{display:none}
 #bay .dialog{width:min(95vw,450px);background:#10141bf5;border:1px solid #ffffff36;box-shadow:0 22px 60px #0006;border-radius:12px}
 #bay .dialog b{font:italic 900 24px var(--num);color:#fff}
 #bay .dialog p{font-size:13px;white-space:pre-line}
 #bay #b-credit{padding:9px 5px;font:700 14px var(--ui);color:#ffdf97;background:#f4903517;border-block:1px solid #f6bb7626;letter-spacing:.01em}
 #bay #b-credit:empty{display:none}
 #bay #b-credit span{display:block;color:#d4dae1;font-size:11px;margin-top:4px}
 #bay .dialog button{min-height:44px}
 #bay:has(.cover:not([hidden]))>:not(.cover,style){visibility:hidden}
 #bay #b-list{background:linear-gradient(90deg,#040810f0,#080b14ce 61%,#02071075);justify-items:start;padding-left:max(3vw,12px)}
 #bay #b-sheet{padding:5px;width:min(480px,94vw);max-height:95dvh;overflow:auto;touch-action:pan-y;overscroll-behavior:contain}
 #bay #b-sheet *{touch-action:pan-y}
 #bay #b-sheet header{position:static;display:flex;align-items:center;justify-content:space-between;padding:0 0 9px;margin:0;height:auto;background:transparent;pointer-events:auto}
 #bay #b-sheet strong{font:italic 900 22px var(--num);letter-spacing:.08em}
 #bay #b-sheet header button{min-width:44px;font-size:20px}
 #bay #b-sheet [data-task]{display:grid;grid-template-columns:34px 1fr auto;align-items:center;text-align:left;gap:9px;line-height:1.3;padding:13px 4px 13px 8px;width:100%;background:#11151dc2;border:0;border-top:1px solid #ffffff40;border-radius:0}
 #bay #b-sheet [data-task]:is(:active,:hover,.chosen){background:#a92c1cef}
 #bay #b-sheet i{font:italic 800 19px var(--num);color:#ff976b}
 #bay #b-sheet b{font-size:16px}
 #bay #b-sheet small{display:block;margin-top:5px;font-size:12px;color:#e1e5ea}
 #bay #b-sheet em{font:700 11px var(--num);color:#ffcca1;padding-right:5px}
 #bay #b-sheet footer{display:block;position:static;padding-top:8px;font:500 12px var(--ui);color:#ddd}
 #bay #b-nav{position:absolute;left:50%;top:12%;transform:translateX(-50%);color:#fff;font:700 13px var(--ui);padding:5px 12px;background:#0a0e18c9;pointer-events:none}
 #bay #b-nav span{display:inline-block;color:#ff8047;font:900 18px var(--ui);margin-right:6px;vertical-align:middle}
 #bay #b-nav span:before{content:"";display:block;width:15px;height:17px;background:#ff854e;clip-path:polygon(50% 0,100% 100%,50% 75%,0 100%)}
 #bay #b-nav span{font-size:0}
 #bay #b-heat{position:absolute;inset:0;pointer-events:none;box-shadow:inset 15px 0 32px #e31722a3,inset -15px 0 32px #1664ffad;opacity:0}
 @media(max-height:500px){
 #bay.touch .baymap{bottom:calc(var(--floor) + var(--drive) + 8px)}
 #bay canvas{width:clamp(78px,29vh,128px)}
 #bay .baytop{padding:5px 8px;line-height:1.32}
 #bay #b-nav{top:4%}
 #bay .toast{top:24%;font-size:12px}
 #bay #b-rules{top:26%;padding:6px 11px}
 #bay #b-sheet{width:min(600px,94vw)}
 #bay #b-sheet [data-task]{padding:8px}
 #bay #b-sheet b{font-size:14px}
 #bay #b-sheet small{font-size:11px;margin-top:2px}
 }
 @media(max-width:520px){
 #bay{--pad:max(10px,env(safe-area-inset-left));--drive:clamp(64px,10vh,90px)}
 #bay .actions button{font-size:12px;padding:6px}
 #bay #b-nav{top:max(110px,15vh)}
 #bay .baytop{padding:7px}
 #bay #b-stats,#bay #b-info{font-size:11px}
 #bay canvas{width:clamp(95px,28vw,135px)}
 #bay #b-reset{display:none}
 #bay .toast{top:max(154px,22%)}
 #bay .gas,#bay .steer{gap:4px}
 #bay [data-key]{width:13vw}
 #bay .steer button,#bay .gas [data-key=ArrowUp]{width:16vw}
 #bay .gas [data-key=ShiftLeft]{font-size:10px}
 }
 @media(max-width:350px){#bay .baytop b{font-size:12px}#bay .actions{gap:3px}#bay .actions button{font-size:11px;padding:4px}#bay #b-stats{font-size:10px}}
 #bay #b-sheet>header{letter-spacing:0}
 #bay .dialog,#bay .dialog *{touch-action:pan-y}
 #bay .actions button:disabled{opacity:.4}
 #bay .gas [data-key=ShiftLeft].on{border-color:#ffb17f}
 #bay .gas [data-key=ShiftLeft].live{background:#fff3d9;color:#b02616}
 #bay #b-nav em{font:800 13px var(--num)}
 @media(max-height:440px) and (min-width:560px){
 #bay #b-list{justify-items:center;padding:0}
 #bay #b-sheet{width:95vw}
 #bay #b-options{display:grid;grid-template-columns:repeat(2,1fr);gap:0 12px}
 #bay #b-sheet [data-task]{grid-template-columns:20px 1fr auto;gap:8px;align-content:center;padding:9px 4px}
 #bay #b-sheet b{font-size:14px}
 #bay #b-sheet small{font-size:11px}
 #bay #b-sheet i{font-size:14px}
 #bay #b-sheet em{font-size:10px}
 #bay .gas [data-key]{width:clamp(56px,10vw,88px)}
 #bay .steer button{width:clamp(65px,11vw,90px)}
 #bay .gas [data-key=Space]{width:100%}
 }
 @media(max-height:340px){#bay.touch .speed strong{font-size:30px}#bay #b-nav{font-size:10px;padding:4px}#bay .baytop{line-height:1.2}}
 #bay .gas [data-key=Space]{grid-area:1/2;font-size:clamp(10px,2.7vw,14px);letter-spacing:0}
 #bay.touch #b-auto{grid-area:1/1;padding:0;min-height:42px;font:800 11px/1.15 var(--num);touch-action:none}
 #bay #b-auto[aria-pressed=true]{color:#fff1dc;background:#732613eb;border-color:#ff906d}
 #bay .gas [data-key=ArrowDown]{font-size:clamp(11px,3vw,14px)}
 #bay .steer{touch-action:none}
 #bay .steer button{width:clamp(55px,20vw,110px);font-size:40px}
 #bay .gas [data-key=ArrowUp].cruise{background:#10232bd9;border-color:#79ebce;color:#98ffdf}
 #bay .gas [data-key=ArrowUp].on{background:#ff512b;color:white}
 #bay:not(.touch) #b-auto{position:absolute;left:var(--pad);bottom:calc(4vh + clamp(130px,21vh,204px) + 10px);padding:4px 12px;min-width:72px;line-height:1.15}
 @media(max-height:450px){#bay:not(.touch) #b-auto{left:calc(var(--pad) + 142px);bottom:calc(4vh + 60px)}}
 </style>
 <div id="b-heat"></div>
 <div id="b-nav" hidden><span>↑</span><b></b></div>
 <div class="baytop"><b id="b-title">BAY DISTRICT</b><div id="b-info"></div><div id="b-stats"></div><div id="b-lock" hidden><i></i></div></div>
 <div class="actions"><button id="b-board">ミッション</button><button id="b-reset">復帰</button><button id="b-pause" aria-label="一時停止">Ⅱ</button></div>
 <div class="baymap"><canvas width="336" height="336"></canvas></div>
 <div class="speed"><strong id="b-v">0</strong> KM/H<div class="bar"><div></div></div><div id="b-hp"></div></div>
 <div id="b-cpu" class="tag-label" hidden></div>
 <div id="b-rules" hidden><strong>発進で開始　／　まずは鬼！</strong><br>CPUの10 m以内に0.5秒で鬼が交代。交代後3秒は無敵。<br>60秒後に逃げている方が勝ち！</div>
 <div class="toast"></div><div class="tip">WASD / 矢印　運転　　Space　ドリフト　　Shift　ブースト　　R　復帰　　Esc　メニュー</div>
 <div class="steer"><button aria-label="左へ" data-key="ArrowLeft">‹</button><button aria-label="右へ" data-key="ArrowRight">›</button></div>
 <div class="gas"><button id="b-auto" aria-label="自動アクセル"></button><button data-key="ShiftLeft">BOOST<br><span id="b-charge">100%</span></button><button data-key="Space">DRIFT</button><button data-key="ArrowDown">減速</button><button data-key="ArrowUp">加速</button></div>
 <div class="cover" hidden><div class="dialog"><b>BAY DISTRICT</b>
 <p id="b-help">金色のリングを集めて街を探索しよう。<br>緑の円を通過してミッションを進めよう。<br>ドリフトでブーストを充電。満タンで発動！<br>急なカーブは減速してドリフト！</p>
 <p id="b-help-tag" hidden>10 m以内を0.5秒キープすると鬼が交代。<br>交代後3秒は無敵。大破すると鬼に。終了時に逃げていれば勝ち！<br>オレンジの丸がCPU、白い矢印が自分。</p>
 <p id="b-drive-help" hidden></p><p id="b-record"></p><button class="on" id="b-resume">再開</button><button id="b-repair">復帰</button><button id="b-sound"></button><button id="b-home">タイトルへ</button>
 </div></div>
 <div id="b-result" class="cover" hidden><div class="dialog"><b id="b-verdict"></b><p id="b-summary"></p><p id="b-credit" role="status"></p><button id="b-again" class="on">もう一度</button><button id="b-free">フリードライブへ</button></div></div>
 <div id="b-list" class="cover" hidden><div id="b-sheet">
 <header><strong>BAY / MISSIONS</strong><button aria-label="閉じる" id="b-back">×</button></header>
 <div id="b-options"></div>
 <footer>選ぶと今の挑戦は終了します。</footer>
 </div></div>`;
 document.body.append(hud);if(mobile)hud.classList.add('touch');
 const $=q=>hud.querySelector(q),ctx=$('canvas').getContext('2d'),cover=$('.cover');
 const events=new AbortController(),listen=(e,k,f,cap=false)=>e.addEventListener(k,f,{signal:events.signal,capture:cap});
 const keys=new Set(),touches=new Map(),held=k=>keys.has(k)||[...touches.values()].includes(k);
 let x=-297,z=251,yaw=0,heading=0,vel=0,steer=0,slip=0,dist=0,hp=100,dead=0,hit=0,gas=0,brake=0;
 let clock=0,stamp=0,paused=false,closed=false,raf,notice=0,points=0,drift=0;
 let settled=false,tag=null,police=null,boost=0,charge=100,driftRun=0,damage=0,limitTime=0,escape=0,arrest=0,nearby=false,bestChain=0;
 const list=$('#b-list'),meter=$('[data-key=ShiftLeft]'),flash=$('#b-heat'),nav=$('#b-nav');
 const autoButton=$('#b-auto'),pedal=$('[data-key=ArrowUp]'),stopButton=$('[data-key=ArrowDown]');
 const autoPref=mobile?'q47.bay.auto':'q47.bay.keyboardAuto';
 if(!mobile)hud.insertBefore(autoButton,cover);
 let auto=mobile,cruise=false,reversing=false;
 try{auto=(localStorage.getItem(autoPref)??(mobile?'1':'0'))==='1'}catch{}
 let introAuto=false;
 try{introAuto=!localStorage.getItem('q47.bay.auto.intro.v1')}catch{introAuto=true}
 function showPedals(){
  if(!mobile){
   autoButton.classList.toggle('on',cruise);
   return
  }
  const forward=auto?(cruise?(brake?'再加速':'走行中'):'発進'):'加速';
  const down=vel<=0&&!reversing&&held('ArrowDown')?'停止中':reversing||vel<=0?'バック':'減速';
  if(pedal.textContent!==forward)pedal.textContent=forward;
  if(stopButton.textContent!==down)stopButton.textContent=down;
  pedal.classList.toggle('cruise',cruise)
 }
 function showAuto(){
  autoButton.setAttribute('aria-pressed',String(auto));
  autoButton.innerHTML='AUTO<br>'+(auto?'ON':'OFF');showPedals()
 }
 showAuto();
 autoButton.onclick=()=>{
  auto=!auto;cruise=auto&&vel>0&&!brake;
  try{localStorage.setItem(autoPref,auto?'1':'0')}catch{}
  showAuto();msg(auto?(mobile?'自動アクセル ON':'自動アクセル ON · ↑ / W で発進'):mobile?'手動 · 加速を長押し':'手動 · ↑ / W を長押し',1.4)
 };
 const modes=[
 ['chase','警察チェイス','70秒以内に6秒隠れる'],
 ['tag','チェイスタグ','60秒後に逃げていれば勝ち'],
 ['drift','ドリフトラッシュ','45秒で計160 m・接触で減点'],
 ['job','精密配達','緑の円で集荷して届ける'],
 ['sprint','湾岸タイム挑戦','7つのゲートを順に通過'],
 ['','フリードライブ','金のリングを10個集める']
 ];
 function openList(){
  if(dead||friend||paused)return;
  paused=true;clear();audio?.update(null,false);list.hidden=false;list.firstElementChild.scrollTop=0;
  const stats=[(best.escape?best.escape.toFixed(1)+' s':'—'),(best.wins||0)+' 勝',(best.run||0)+' m',best.jobs+' 件',best.time?best.time.toFixed(1)+' s':'—',points+' / 10'];
  $('#b-options').replaceChildren(...modes.map(([id,label,desc],i)=>{
   const button=document.createElement('button');button.dataset.task=id;
   button.innerHTML='<i>0'+(i+1)+'</i><div><b>'+label+'</b><small>'+desc+'</small></div><em></em>';button.querySelector('em').textContent=stats[i]+' ›';
   button.classList.toggle('chosen',quest===id);button.onclick=()=>{closeList();mission(id,true)};
   return button
  }))
 }
 function closeList(){list.hidden=true;paused=false;stamp=0;clear()}
 $('#b-board').onclick=openList;$('#b-back').onclick=closeList;
 $('#b-repair').hidden=!!friend;$('#b-repair').onclick=()=>{pause(false);recover()};
 let quest='',index=0,path=[],timer=0,started=false,scoreKey='q47.bay.1',best={time:0,jobs:0,drift:0};
 try{Object.assign(best,JSON.parse(localStorage.getItem(scoreKey)))}catch{}
 const save=()=>{try{localStorage.setItem(scoreKey,JSON.stringify(best))}catch{}};
 const msg=(s,t=2)=>{$('.toast').textContent=s;notice=clock+t};
 const beep=(...args)=>{if(!opts.muted)audio?.beep(...args)};
 const clear=()=>{keys.clear();touches.clear();hud.querySelectorAll('[data-key]').forEach(b=>b.classList.remove('on'))};
 function pause(v){
  if(tag?.over||!$('#b-result').hidden)return;
  if(!list.hidden)return;
  $('#b-help').hidden=!!tag;
  $('#b-help').textContent=({
   drift:'45秒間でドリフトを合計160 m。1回の上限65 m。DRIFTを離して次のドリフトへ。壁に当てると15 m減点。',
   chase:'赤と青の警察車両に9 m以内で1.8秒追われると確保。直線で加速し、曲がり角で視界を切って6秒間隠れよう。制限時間は70秒。',
   sprint:'緑の円を7つ順番に通過。矢印と地図を参考に、短いルートで自己記録を狙おう。',
   job:'緑の円で集荷すると計時開始。制限時間内に配達しよう。車両大破または荷物の破損で失敗。'
  })[quest]||'金色のリングを集めて街を探索しよう。空地ではドリフトの練習もできる。';
  $('#b-help').textContent+='\nドリフトでBOOSTを充電。100%で走行中に発動！';$('#b-help-tag').hidden=!tag;
  $('#b-drive-help').hidden=!mobile;$('#b-drive-help').textContent=(auto?'発進をタップで自動加速。':'加速を長押し。')+'減速で停止し、押し直すとバック。';
  if(v&&friend)cruise=false;
  paused=!friend&&v;clear();cover.hidden=!v;stamp=0;
  if(friend)$('#b-record').textContent='対戦中はメニューを開いても時間が進みます。';
  if(v){audio?.update(null,false);if(!friend)$('#b-record').textContent='ベスト '+(best.time?best.time.toFixed(2)+' 秒':'—')+'　配達 '+best.jobs+' 件　ドリフト '+best.drift+' m';$('#b-sound').textContent=opts.muted?'音をオン':'音をオフ'}
 }
 function quit(again=false){
  if(closed)return;
  if(friend){friend.ondata=friend.ondrop=()=>{}}

  closed=true;clearInterval(netTimer);cancelAnimationFrame(raf);events.abort();clear();hud.remove();audio?.update(null,false);
  const items=new Set([sky,env]);
  scene.traverse(o=>{if(o.isInstancedMesh)items.add(o);if(o.geometry&&!o.isSprite)items.add(o.geometry);if(o.material){items.add(o.material);if(o.material.map)items.add(o.material.map)}});
  for(const o of items)o.dispose();scene.clear();exit(again===true)
 }
 function spawn(reset=false){
  if(reset){x=-297;z=251;yaw=0}
  else {
   const nx=Math.round(x/S)*S,nz=Math.round(z/S)*S;
   if(abs(x-nx)<abs(z-nz)){x=nx;yaw=z>260?0:z< -260?PI:cos(yaw)>0?0:PI}
   else{z=nz;yaw=x>260?-PI/2:x< -260?PI/2:sin(yaw)>0?PI/2:-PI/2}
  }
  cruise=reversing=false;hp=100;vel=hit=dead=slip=steer=drift=0;heading=yaw;car.visible=true;clear()
 }
 function mission(type,restart=false){
  if(dead||paused||friend&&tag)return;
  if(!restart&&quest===type)type='';
  rubber.count=rubberCursor=0;prevSkid=null;
  if(quest!==type&&type!=='job'&&!friend)spawn(true);
  $('#b-reset').hidden=type==='tag';$('#b-repair').hidden=type==='tag';
  $('#b-reset').textContent=$('#b-repair').textContent=type?'再挑戦':'復帰';
  for(const c of police||[]){c.rival.visible=false;c.label.hidden=true}
  boost=driftRun=damage=limitTime=escape=arrest=bestChain=0;charge=100;nearby=false;flash.style.opacity='0';
  for(const p of prizes)p.visible=!type&&!p.userData.collected;
  cruise=reversing=false;settled=false;$('#b-credit').replaceChildren();quest=type;index=timer=0;started=false;
  tag=null;rival.visible=type==='tag';
  $('#b-rules').hidden=$('#b-lock').hidden=!rival.visible;$('#b-cpu').hidden=true;
  if(type==='tag'){
   spawn(true);path=[];gas=brake=0;msg('',0);
   tag={hunter:true,left:60,lock:0,cool:0,swaps:0,over:false,
    cpu:{x:-297,z:225,yaw:0,speed:0,travel:0,goal:[-300,200],think:0,steer:0}};
  }else if(type==='chase'||type==='drift'){
   spawn(true);path=[];gas=brake=0;
   if(type==='chase'){
    if(!police)police=[pursuer(0),pursuer(1)];
    police.forEach((c,i)=>{Object.assign(c,{x:i?-200:-301,z:i?0:299,speed:0,yaw:0,travel:0,steer:0,think:0,goal:null,lastPoint:null});c.rival.visible=true});
    msg('発進で開始　曲がり角を使って6秒間隠れろ',4)
   }else{
    x=-168;z=161;heading=yaw=0;
    msg('広場で加速しながら旋回 ＋ DRIFT',4)
   }
  }else if(type==='sprint'){
   spawn(true);path=[[-300,0],[-300,-200],[0,-200],[0,100],[300,100],[300,300],[-300,300]];
   msg('発進でスタート  ·  緑の円を順番に通過',3)
  }else if(type==='job'){
   const stops=[[-200,300],[200,-300],[300,100],[-300,-100],[0,0],[100,200],[-100,-200]];
   const a=stops.filter(([u,v])=>hypot(x-u,z-v)>130);
   const start=a[Math.floor(rand()*a.length)],end=stops.filter(([u,v])=>hypot(start[0]-u,start[1]-v)>330);
   path=[start,end[Math.floor(rand()*end.length)]];msg('緑の円で荷物を受け取ろう')
  }else{path=[];msg('フリードライブ')}
  $('#b-reset').disabled=$('#b-repair').disabled=!!tag;
  $('#b-board').textContent=type?'種目変更':'ミッション'
 }
 function recover(){
  if(paused||dead)return;
  if(tag){msg('対戦中は手動で復帰できません');return}
  if(quest){mission(quest,true);msg('挑戦をリスタート')}else{spawn();msg('車を修理しました')}
 }
 function leaveResult(again){
  if(friend)return quit(again);
  $('#b-result').hidden=true;paused=false;stamp=0;dead=0;spawn(true);
  mission(again?quest:'',true)
 }
 $('#b-again').onclick=()=>leaveResult(true);$('#b-free').onclick=()=>leaveResult(false);
 $('#b-reset').onclick=recover;
 $('#b-pause').onclick=()=>pause(true);$('#b-resume').onclick=()=>pause(false);$('#b-home').onclick=quit;
 $('#b-sound').onclick=()=>{opts.muted=!opts.muted;if(!opts.muted)audio?.start();pause(true)};
 listen(window,'blur',()=>pause(true));listen(document,'visibilitychange',()=>{if(document.hidden)pause(true)});
 listen(window,'keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD','Space','ShiftLeft','Escape','KeyP','KeyR'].includes(e.code))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP')){if(!list.hidden)closeList();else pause(cover.hidden)}
  else if(!paused&&cover.hidden){
   if(!e.repeat&&(e.code==='ArrowDown'||e.code==='KeyS')&&!held('ArrowDown')&&!held('KeyS'))reversing=vel<=0;
   if(auto&&!dead&&(e.code==='ArrowUp'||e.code==='KeyW')&&!held('ArrowDown')&&!held('KeyS'))cruise=true;
   keys.add(e.code);if(e.code==='KeyR'&&!e.repeat)recover()}
 },true);
 listen(window,'keyup',e=>keys.delete(e.code),true);
 for(const button of hud.querySelectorAll('[data-key]')){
  const key=button.dataset.key;
  listen(button,'pointerdown',e=>{
   e.preventDefault();button.setPointerCapture(e.pointerId);
   if(key==='ArrowDown'&&!held(key))reversing=vel<=0;
   if(key==='ArrowUp'&&auto&&!held('ArrowDown')&&!dead)cruise=true;
   touches.set(e.pointerId,key);button.classList.add('on')
  });
  if(button.parentElement.matches('.steer'))listen(button,'pointermove',e=>{
   if(!touches.has(e.pointerId))return;
   const box=button.parentElement.getBoundingClientRect(),offset=e.clientX-box.left-box.width/2;
   const next=abs(offset)<6?'':offset<0?'ArrowLeft':'ArrowRight';
   if(touches.get(e.pointerId)===next)return;
   touches.set(e.pointerId,next);
   for(const b of button.parentElement.children)b.classList.toggle('on',held(b.dataset.key))
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture'])listen(button,event,e=>{if(touches.delete(e.pointerId))for(const b of button.parentElement.querySelectorAll('[data-key]'))b.classList.toggle('on',held(b.dataset.key))})
 }
 const hatch=opts.vehicle==='h3',coupe=opts.vehicle==='s8';
 const truck=opts.vehicle==='t9',roadster=opts.vehicle==='m2',proto=opts.vehicle==='r6';
 const top=hatch?45:coupe?54:truck?47:roadster?51:proto?69:61,turn=hatch?1.94:coupe?1.73:truck?1.42:roadster?2.02:proto?1.53:1.6;
 let smokeAt=0;
 // Short tire ribbons share one geometry and one draw call.
 const rubber=new T.InstancedMesh(new T.PlaneGeometry(1,1),flat({color:0x171620,transparent:true,opacity:.5,depthWrite:false}),324);
 rubber.count=0;rubber.frustumCulled=false;scene.add(rubber);
 let rubberCursor=0,prevSkid=null;
 function leaveRubber(){
  const u=x-1.38*sin(yaw),v=z+1.38*cos(yaw);
  if(!prevSkid||clock-prevSkid.t>.2){prevSkid={u,v,t:clock,yaw};return}
  if(hypot(u-prevSkid.u,v-prevSkid.v)<.75)return;
  for(const d of [-.83,.83]){
   const a=prevSkid.u+d*cos(prevSkid.yaw),b=prevSkid.v+d*sin(prevSkid.yaw);
   const dx=u+d*cos(yaw)-a,dz=v+d*sin(yaw)-b;
   temp.position.set(a+dx/2,.057,b+dz/2);temp.scale.set(.24,hypot(dx,dz)+.035,1);
   temp.rotation.set(-PI/2,Math.atan2(dx,dz),0,'YXZ');temp.updateMatrix();
   rubber.setMatrixAt(rubberCursor,temp.matrix);rubberCursor=(rubberCursor+1)%324;
   rubber.count=min(324,rubber.count+1)
  }
  prevSkid={u,v,t:clock,yaw};rubber.instanceMatrix.needsUpdate=true
 }
 function credit(mode,won,score){
  if(friend||settled)return '';
  settled=true;
  let payout;
  try{payout=window.Q9?.cityFinish?.({mode,won,score})}
  catch(e){console.warn('Q47 city reward',e);return ''}
  if(typeof payout==='string'){
   $('#b-credit').textContent=payout;
   return payout
  }
  if(!Number.isFinite(payout?.earned)||!Number.isFinite(payout?.balance))return '';
  const line=payout.earned?(payout.first?'初回達成　':'')+'+'+payout.earned.toLocaleString('ja-JP')+' GC':'報酬なし';
  const sub=document.createElement('span');
  sub.textContent='ガレージ残高　'+payout.balance.toLocaleString('ja-JP')+' GC';
  $('#b-credit').replaceChildren(line,sub);
  return line
 }
 function finishJob(title,summary,won){
  if(paused)return;
  credit(quest,won,quest==='drift'?Math.floor(driftRun):quest==='job'?100-damage:timer);
  paused=true;clear();audio?.update(null,false);save();
  $('#b-result').hidden=false;$('#b-verdict').textContent=title;
  $('#b-summary').textContent=summary;
  beep(won?535:300,.5,.58,won?1550:140)
 }
 function progress(){
  if(tag)return;
  if(!quest)for(const p of prizes)if(p.visible&&hypot(x-p.position.x,z-p.position.z)<5){
   p.visible=false;p.userData.collected=true;points++;beep(690,.35,.38,1570);
   if(points===prizes.length){
    const reward=credit('rings',true,points);
    msg('全リング回収！  '+reward,4)
   }else msg('リング  '+points+' / '+prizes.length)
  }
  if(!path.length||hypot(path[index][0]-x,path[index][1]-z)>11.3)return;
  beep(810,.4,.33,1280);
  if(++index<path.length){
   if(quest==='job'){
    limitTime=Math.ceil((abs(path[1][0]-path[0][0])+abs(path[1][1]-path[0][1]))/22+13);
    damage=timer=0;msg('集荷完了！  '+limitTime+'秒以内に配達しよう',2.2)
   }else msg('通過  '+index+' / '+path.length,1.3);
   return
  }
  const job=quest==='job',record=!best.time||timer<best.time,t=timer;
  if(job)best.jobs++;else if(record)best.time=t;
  index=path.length-1;
  if(job)finishJob(damage?'配達完了':'無傷で配達！','荷物の状態 '+(100-damage)+'%　残り '+max(0,limitTime-t).toFixed(1)+' 秒\n配達累計 '+best.jobs+' 件',true)
  else finishJob(record?'自己ベスト更新！':'FINISH',t.toFixed(2)+' 秒　/　7 ゲート\n自己ベスト '+best.time.toFixed(2)+' 秒',true)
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
  const fleeing=!!tag?.hunter;
  const ahead=clamp(gap/60,0,c.intercept?1.45:.7)*vel;
  let tx=x+ahead*sin(heading),tz=z-ahead*cos(heading);
  if(block(tx,tz,2.1)||max(abs(tx),abs(tz))>309){tx=x;tz=z}
  if(quest==='chase'){
   if(nearby||!c.lastPoint){
    // Both crews use the last radio sighting. Once hidden, the car is not tracked through buildings.
    c.lastPoint=[tx,tz]
   }else{
    [tx,tz]=c.lastPoint;
    if(hypot(tx-c.x,tz-c.z)<14){
     const options=junctions.filter(([a,b])=>hypot(a-c.x,b-c.z)<135&&hypot(a-c.x,b-c.z)>35&&clearRoad(c.x,c.z,a,b));
     if(options.length)c.lastPoint=options[Math.floor(rand()*options.length)];
     [tx,tz]=c.lastPoint
    }
   }
  }
  if(!fleeing&&clearRoad(c.x,c.z,tx,tz,1.6)){
   c.goal=[tx,tz];c.direct=true;return
  }
  c.direct=false;
  if(fleeing&&c.goal&&hypot(c.x-c.goal[0],c.z-c.goal[1])>12)return;
  const last=c.goal;
  let bestCost=Infinity,goal=null;
  for(const j of junctions){
   const [u,v]=j,a=u-c.x,b=v-c.z,d=hypot(a,b);
   if(d<11||d>145||!clearRoad(c.x,c.z,u,v,1.65))continue;
   const bend=1-(a*dx+b*dz)/d;
   const flank=c.intercept&&police&&hypot(police[0].x-u,police[0].z-v)<70&&gap>90?52:0;
   const cost=fleeing?
    -hypot(u-x,v-z)+bend*46+rand()*26+(j===last?200:0)+d*.36:
    d+abs(tx-u)+abs(tz-v)+bend*17+flank;
   if(cost<bestCost){bestCost=cost;goal=j}
  }
  c.goal=goal||[Math.round(c.x/S)*S,Math.round(c.z/S)*S]
 }
 function pursuer(i){
  const c=makeRival();c.intercept=!!i;
  c.label=cpuLabel.cloneNode(false);c.label.removeAttribute('id');cpuLabel.before(c.label);
  c.rival.traverse(o=>{
   if(o.material?.name==='Paint')o.material.color.set(0x101a2c)
  });
  const h=bounds.max.y+.14;
  const roof=mesh(new T.BoxGeometry(1.27,.09,.29),mat({color:0x16212a}),c.rival);
  roof.position.set(0,h-.1,0);
  c.lights=[0xff2416,0x2d71ff].map((color,j)=>{
   const lamp=mesh(new T.BoxGeometry(.58,.16,.24),flat({color,toneMapped:false}),c.rival);
   lamp.position.set(j?.315:-.315,h,0);
   const glow=new T.Sprite(new T.SpriteMaterial({map:blob,depthWrite:false,color,blending:T.AdditiveBlending,transparent:true,toneMapped:false}));
   glow.scale.setScalar(2.4);lamp.add(glow);return glow
  });
  return c
 }
 function updatePolice(dt){
  let gap=Infinity;
  for(const c of police){
   const distance=moveCPU(c,dt);
   if(distance<103&&clearRoad(c.x,c.z,x,z,.2))gap=min(gap,distance)
  }
  nearby=Number.isFinite(gap);
  // Loss of sight is cumulative only over one continuous evasive manoeuvre.
  escape=nearby?0:escape+dt;
  arrest=gap<9?arrest+dt:max(0,arrest-2*dt);
  if(escape>=6){
   const record=!best.escape||timer<best.escape;
   if(record)best.escape=timer;
   finishJob('追跡を振り切った！','逃走 '+timer.toFixed(1)+' 秒　/　耐久 '+hp+'%\n'+(record?'自己ベスト更新':'自己ベスト '+best.escape.toFixed(1)+' 秒'),true)
  }else if(arrest>=1.8||timer>=70)finishJob(arrest>=1.8?'確保された':'時間切れ','2台から6秒間姿を隠そう。\n交差点で曲がり、直線でブーストを使おう。',false)
 }
 function moveCPU(c,dt){
  c.think-=dt;
  if(c.think<=0){navigate(c);c.think=.095}
  const a=c.goal[0]-c.x,b=c.goal[1]-c.z,d=hypot(a,b);
  const delta=Math.atan2(a,-b)-c.yaw,angle=Math.atan2(sin(delta),cos(delta));
  const cruise=tag?.hunter?min(34,top*.67):top*(tag?.96:c.intercept?.82:.88);
  // Brake before a junction, retain speed on a straight, tighten slow turns.
  let target=min(cruise,c.direct?cruise:Math.sqrt(12*12+42*max(0,d-13)),cruise/(1+3*angle*angle));
  const gap=hypot(c.x-x,c.z-z);
  if(c.direct&&gap<14&&(tag||nearby))target=min(target,max(0,vel*cos(c.yaw-heading)+(gap-5)*2.8));
  const accel=clamp(target-c.speed,-25*dt,(tag?tag.hunter?10:15:c.intercept?10.3:11.2)*dt);
  c.braking=accel<-.01;c.speed+=accel;
  const yawRate=min(2.5,(tag?24:19)/max(c.speed,1));
  c.steer=clamp(angle*3,-1,1);c.yaw+=c.steer*dt*yawRate;
  const travel=c.speed*dt;
  c.x=clamp(c.x+sin(c.yaw)*travel,-309.6,309.6);c.z=clamp(c.z-cos(c.yaw)*travel,-309.6,309.6);
  c.travel+=travel;
  const push=block(c.x,c.z,2.4);
  if(push||max(abs(c.x),abs(c.z))>=309.6){
   if(push){c.x+=push[0];c.z+=push[1]}
   c.speed*=Math.exp(-dt*12);c.goal=null;c.think=0
  }
  return gap
 }
 function stepTag(dt){
  const c=tag.cpu,gap=moveCPU(c,dt);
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
  if(tag.over)return;
  const won=!tag.hunter;
  credit('tag',won,tag.swaps);
  if(!friend&&won){best.wins=(best.wins||0)+1;save()}
  if(friend){
   friend.finished=true;msg('',0);$('#b-again').textContent='結果を同期中…';$('#b-again').disabled=true;
   setTimeout(()=>{if(!closed){$('#b-again').disabled=false;$('#b-again').textContent='再戦ロビーへ'}},1100)
  }
  cover.hidden=true;tag.over=true;paused=true;clear();audio?.update(null,false);
  $('#b-result').hidden=false;$('#b-verdict').textContent=won?'勝利！':'敗北…';
  $('#b-summary').textContent=(friend?'終了時の鬼は P'+(tag.it+1):won?'最後まで逃げ切った！':'CPUに逃げ切られた！')+'　鬼交代 '+tag.swaps+' 回';
  beep(won?560:310,.5,.65,won?1460:120)
 }
 const projected=V(),cpuLabel=$('#b-cpu');
 function drawTag(){
  cam.updateMatrixWorld();
  if(!friend)return drawRival(tag.cpu,cpu,cpuLabel);
  const placed=[];
  for(const c of others){
   drawRival(c,c,c.label);
   if(c.label.hidden)continue;
   const px=parseFloat(c.label.style.left);
   let py=parseFloat(c.label.style.top);
   while(placed.some(([a,b])=>abs(a-px)<72&&abs(b-py)<27))py-=28;
   placed.push([px,py]);c.label.style.top=py+'px'
  }
 }
 function drawRival(c,{rival,cpuWheels,cpuLamps},cpuLabel){
  rival.position.set(c.x,0,c.z);rival.rotation.y=-c.yaw;
  rival.children[0].rotation.z=c.steer*min(c.speed*.002,.045);
  for(const w of cpuWheels)w.rotation.set(-c.travel/max(.25,w.position.y),w.name.startsWith('WheelF')?-c.steer*.38:0,0,'YXZ');
  for(const m of cpuLamps)m.emissiveIntensity=c.braking?9:1.4;
  projected.set(c.x,(friend?c.id==='t9':truck)?2.95:2.4,c.z).project(cam);
  cpuLabel.hidden=(!started&&innerHeight<360)||projected.z>1||projected.z<0||abs(projected.x)>1||abs(projected.y)>1;
  cpuLabel.style.left=clamp((1+projected.x)*innerWidth*.5,45,innerWidth-45)+'px';
  cpuLabel.style.top=((1-projected.y)*innerHeight*.5)+'px';
  if(!cpuLabel.hidden&&!clearRoad(cam.position.x,cam.position.z,c.x,c.z,-2))cpuLabel.hidden=true;
  if(!tag){
   cpuLabel.textContent=c.intercept?'迎撃車':'追跡車';
   cpuLabel.style.background=c.intercept?'#1749af':'#a21a1a';cpuLabel.style.color='#fff';
   c.lights.forEach((glow,j)=>glow.material.opacity=reduced?.4:(Math.floor(clock*7)%2===j?.95:.1));
   return
  }
  const hunter=friend?c.i===tag.it:!tag.hunter;
  cpuLabel.textContent=(friend?'P'+(c.i+1):'CPU')+(hunter?' · 鬼':' · 逃走');
  if(friend){
   cpuLabel.style.background=hunter?'#b32c22':'#0a1728ea';cpuLabel.style.color=hunter?'#fff':'#7affe0';
   if(!rival.visible)cpuLabel.hidden=true
  }
 }
 function step(dt){
  clock+=dt;hit=max(0,hit-dt);
  if(started&&quest)timer+=dt;
  if(quest==='chase'&&started&&!dead)updatePolice(dt);
  if(quest==='drift'&&timer>=45){
   const result=Math.floor(driftRun);
   best.run=max(best.run||0,result);
   finishJob(result>=160?'ドリフト達成！':'目標まであと '+(160-result)+' m','横滑り '+result+' m　/　自己ベスト '+best.run+' m\n最長コンボ '+Math.floor(bestChain)+' m',result>=160)
  }
  if(quest==='job'&&index&&timer>=limitTime)finishJob('時間切れ','残りの距離 '+Math.ceil(hypot(x-path[1][0],z-path[1][1]))+' m。\nブーストを直線に残しておこう。',false);
  if(friend){if(!started)return}
  else if(tag&&started&&!dead)stepTag(dt);
  if(paused)return;
  if(dead){
   dead=max(0,dead-dt);
   if(!dead){
    if(quest==='chase')return finishJob('車両大破','追跡車を振り切る前に耐久が尽きました。',false);
    spawn();msg('復帰！')
   }
   return
  }
  brake=+(held('ArrowDown')||held('KeyS'));
  if(!brake)reversing=false;
  if(auto&&!brake&&(held('ArrowUp')||held('KeyW')))cruise=true;
  gas=+((!mobile&&!auto||!brake)&&(cruise||held('ArrowUp')||held('KeyW')));
  const stopping=brake&&!reversing&&(auto||mobile&&!held('KeyS')&&!keys.has('ArrowDown'));
  if(brake&&(mobile||auto))boost=0;
  if(gas||brake){if(!started)msg('',0);started=true;if(tag)$('#b-rules').hidden=true}
  if((!mobile&&!auto||!brake)&&boost<=0&&charge>=100&&vel>5&&held('ShiftLeft')){
   boost=1.65;charge=0;beep(385,.27,.22,890);
   if(clock>=notice)msg('BOOST',.8)
  }
  boost=max(0,boost-dt);
  if(!boost&&started)charge=min(100,charge+dt*(tag?.hunter?5:2.5));
  const input=+(held('ArrowRight')||held('KeyD'))- +(held('ArrowLeft')||held('KeyA'));
  steer=mix(steer,input,1-Math.exp(-dt*(hatch?13:roadster?15:truck?8:10)));
  const hand=held('Space'),speed=abs(vel),slide=hand&&speed>6;
  let thrust=gas-brake;
  if(thrust)vel+=dt*thrust*(vel*thrust<0?24:thrust<0?7:hatch?13:coupe?14:truck?12:proto?16:roadster?15.5:15);
  if(boost&&vel>0&&!brake)vel+=dt*16;
  const drag=(gas?1:2.6)+speed*speed*12/(top*top)+(hand?8:0)+abs(steer)*speed*.098;
  vel=Math.sign(vel)*clamp(abs(vel)-dt*drag,0,vel<0?12:boost?min(74,top+13):max(top,speed-dt*12));
  if(stopping&&vel<=0)vel=0;
  if(brake&&vel<=0)cruise=false;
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
    const loss=Math.round(min(55,(impact-5)*2.24)*(truck?.65:1));
    hp=max(0,hp-loss);hit=.48;boost=0;
    if(quest==='drift'){driftRun=max(0,driftRun-15);drift=0;msg('接触　−15 m',1)}
    if(quest==='job'&&index){
     damage=min(100,damage+loss);msg('荷物の状態 '+(100-damage)+'%',1.2);
     if(damage===100||!hp)return finishJob('荷物が破損','衝撃を避け、減速して曲がろう。',false)
    }
    if(!hp){
     if(friend){if(friend.host)wreck(me)}
     else if(tag){if(!tag.hunter)tag.swaps++;tag.hunter=true;tag.lock=0;tag.cool=0;tag.cpu.goal=null;tag.cpu.think=0}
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
   if(!boost)charge=min(100,charge+speed*dt*.8);
   leaveRubber();
   if(quest==='drift'){
    const n=drift-speed*dt;
    driftRun+=max(0,min(drift,65)-n);bestChain=max(bestChain,min(drift,65));
    if(drift>=65&&n<65)msg('65 m達成　DRIFTを離して次へ',2)
   }
   if(clock>=smokeAt){
    smokeAt=clock+.045;
    for(const s of [-1,1])puff(x-1.52*sin(yaw)+s*.81*cos(yaw),z+1.52*cos(yaw)+s*.81*sin(yaw))
   }
  }else if(drift){
   prevSkid=null;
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
  if(!tag&&!quest)for(const p of prizes)if(p.visible)dot(p.position.x,p.position.z,9,'#ffd45c');
  if(friend){
   for(const c of others)if(c.i!==tag.it){
    dot(c.x,c.z,18,'#091829');dot(c.x,c.z,13,'#7affe0')
   }
   const it=players[tag.it],u=tag.hunter?x:it.x,v=tag.hunter?z:it.z;
   dot(u,v,36+sin(clock*6)*6,'#ff402fa0');dot(u,v,21,'#fff');dot(u,v,17,'#e43023')
  }else if(tag){
   const c=tag.cpu;dot(c.x,c.z,32+sin(clock*6)*5,'#ffad1960');dot(c.x,c.z,19,'#091829');dot(c.x,c.z,14,'#ffad19')
  }else if(quest==='chase'){
   for(const c of police){
    dot(c.x,c.z,24+sin(clock*4)*5,'#fff6');dot(c.x,c.z,16,'#fff');dot(c.x,c.z,12,c.intercept?'#124ec2':'#ed2c2c')
   }
  }else if(path.length){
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
 function guidance(u,v,label){
  nav.hidden=false;
  nav.firstElementChild.style.transform='rotate('+(Math.atan2(u-x,z-v)-yaw)+'rad)';
  nav.lastElementChild.textContent=label
 }
 function draw(dt){
  if(!reduced)sea.offset.y=(clock*.024)%1;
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
  gate.visible=!!path.length&&!tag;
  nav.hidden=true;
  if(quest==='chase'){
   flash.style.opacity=reduced?.22:clamp(arrest*.46+(nearby?.38+.18*sin(clock*7):0),0,.96);
  }
  meter.classList.toggle('live',boost>0);
  meter.style.setProperty('--fill',Math.floor(charge)+'%');
  $('#b-charge').textContent=boost?boost.toFixed(1)+'s':Math.floor(charge)+'%';
  $('#b-title').textContent=friend?'P'+(me+1)+'  /  '+players.length+'人　鬼 P'+(tag.it+1):tag?'CHASE TAG':'BAY DISTRICT';
  if(quest&&!tag)$('#b-title').textContent=({drift:'DRIFT RUSH',chase:'PURSUIT',job:'DELIVERY',sprint:'BAY SPRINT'})[quest];
  let info=points===prizes.length?'全リング回収済み':started?'フリードライブ':'金色のリングを探そう';
  if(tag){
   const c=friend?(tag.hunter?others.reduce((a,b)=>hypot(a.x-x,a.z-z)<=hypot(b.x-x,b.z-z)?a:b):players[tag.it]):tag.cpu;
   info=(tag.hunter?'鬼 · 追え！':'逃げろ！')+'　'+tag.left.toFixed(1)+' 秒';
   $('#b-stats').textContent=(friend?'P'+(c.i+1)+' ':'CPU ')+Math.round(hypot(c.x-x,c.z-z))+' m　'+(tag.cool?'無敵 '+tag.cool.toFixed(1)+' 秒':'タグ '+Math.floor(tag.lock*200)+'%');
   $('#b-lock i').style.transform='scaleX('+(tag.cool?tag.cool/3:tag.lock*2)+')'
   guidance(c.x,c.z,tag.hunter?'追跡':'鬼');
  }else if(quest==='chase'){
   const nearest=police.reduce((a,b)=>hypot(a.x-x,a.z-z)<hypot(b.x-x,b.z-z)?a:b)
   if(started)guidance(nearest.x,nearest.z,'警察 '+Math.round(hypot(nearest.x-x,nearest.z-z))+' m');
   info='残り '+max(0,70-timer).toFixed(1)+' 秒';
   $('#b-stats').textContent=!started?'発進で開始':arrest?'確保 '+min(100,Math.floor(arrest/1.8*100))+'%':nearby?'追跡中　視界を切れ':'潜伏 '+escape.toFixed(1)+' / 6 秒';
  }else if(quest==='drift'){
   info='残り '+max(0,45-timer).toFixed(1)+' 秒';
   $('#b-stats').textContent=Math.floor(driftRun)+' / 160 m　連続 '+Math.floor(min(drift,65))+' m'
  }else if(quest){
   const [u,v]=path[index];gate.position.set(u,0,v);arrow.position.y=6+.55*sin(clock*3);
   // Follow a clear junction before aiming at the actual delivery gate.
   let gx=u,gz=v;
   if(!clearRoad(x,z,u,v,1.3)){
    const sx=Math.round(x/S)*S,sz=Math.round(z/S)*S;
    if(abs(x-sx)<abs(z-sz)){gx=sx;gz=v}else{gx=u;gz=sz}
    if(hypot(gx-x,gz-z)<14){gx=u;gz=v}
   }
   guidance(gx,gz,Math.round(hypot(gx-x,gz-z))+' m');
   info=(quest==='job'?(index?'届け先':'集荷地点'):'CP '+(index+1)+' / '+path.length+'　'+timer.toFixed(2)+' s')+'　'+Math.round(hypot(u-x,v-z))+' m'
  }
  $('#b-info').textContent=info;
  if(quest==='job'&&index)$('#b-stats').textContent='荷物 '+(100-damage)+'%　残り '+max(0,limitTime-timer).toFixed(1)+' 秒';
  else if(quest==='job')$('#b-stats').textContent='集荷後に計時開始';
  else if(quest==='sprint')$('#b-stats').textContent='自己ベスト '+(best.time?best.time.toFixed(2)+' 秒':'—');
  else if(!tag&&quest!=='drift'&&quest!=='chase')$('#b-stats').textContent='リング '+points+' / 10　'+(drift?'DRIFT '+Math.floor(drift)+' m':'配達 '+best.jobs+' 件');
  if(mobile&&auto&&!friend&&!quest&&introAuto){
   if(!started){
    $('#b-info').textContent='発進で自動加速';
    $('#b-stats').textContent='減速長押しで停止';
   }else if(cruise){
    introAuto=false;
    try{localStorage.setItem('q47.bay.auto.intro.v1','1')}catch{}
   }
  }
  if(mobile&&auto&&cruise&&brake&&vel>0&&!friend&&!quest)$('#b-info').textContent='離すと再加速';
  showPedals();$('#b-v').textContent=(vel<-.15?'R ':'')+Math.round(abs(vel)*3.6);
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
  const desired=60+(boost&&!reduced?9:0);
  if(abs(cam.fov-desired)>.05){cam.fov=mix(cam.fov,desired,1-Math.exp(-dt*6));cam.updateProjectionMatrix()}
  if(tag)drawTag();
  if(quest==='chase'){
   cam.updateMatrixWorld();
   for(const c of police)drawRival(c,c,c.label)
  }
  renderer.render(scene,cam)
 }
 function resize(){
  renderer.setPixelRatio(min(devicePixelRatio,opts.light?.8:mobile?1.2:1.5,Math.sqrt(1950000/(innerWidth*innerHeight))));
  renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  if(paused)renderer.render(scene,cam)
 }
 // Only the host judges proximity, wreck penalties and the winner.
 let seq=0,lastSend=-Infinity,dropped=false,netTimer=0;
 function connect(){
  mission('tag');
  tag.it=0;tag.hunter=me===0;
  x=players[me].x;z=players[me].z;
  for(const c of others){
   c.label=cpuLabel.cloneNode(false);c.label.removeAttribute('id');cpuLabel.before(c.label)
  }
  for(const b of hud.querySelectorAll('.actions button:not(#b-pause)'))b.hidden=true;
  $('#b-pause').textContent='メニュー';$('#b-pause').setAttribute('aria-label','メニュー');
  $('.tip').textContent='WASD / 矢印　運転　　Space　ドリフト　　Esc　メニュー';
  $('#b-help-tag').textContent='10 m以内を0.5秒キープで鬼交代。交代後3秒は無敵。大破すると鬼に。地図の赤が鬼、緑が逃走中、白い矢印が自分。';
  $('#b-again').textContent='再戦ロビーへ';$('#b-free').textContent='タイトルへ';

  friend.ondrop=disconnect;if(friend.disconnected)disconnect();
  friend.ondata=(p,from)=>{
   const c=players[from];
   if(closed||dropped||!p||!Number.isInteger(from)||!c||from===me)return;
   if(friend.host&&p.ack===true&&tag.over){c.confirmed=true;return}
   if(!Number.isSafeInteger(p.seq)||p.seq<=(c.peer?.seq||0)||
      ![p.x,p.z,p.yaw,p.v,p.s].every(Number.isFinite)||max(abs(p.x),abs(p.z))>315||
      abs(p.v)>75||abs(p.s)>1||abs(p.yaw)>500)return;
   if(from===0&&(![p.c,p.l,p.n].every(Number.isFinite)||!Number.isInteger(p.h)||!players[p.h]))return;
   c.lastSeen=performance.now();
   if(tag.over){if(from===0&&p.end)friend.send({ack:true});return}
   if(friend.host&&p.d&&!c.peer?.d&&started&&tag.left)wreck(from);
   c.peer=p;c.rival.visible=!p.d;
   if(from!==0)return;
   if(tag.it!==p.h)changeHunter(p.h);
   tag.cool=clamp(p.c,0,3);tag.lock=clamp(p.l,0,.5);tag.swaps=p.n;
   if(p.end){tag.left=0;finishTag();friend.send({ack:true})}
  }
 }
 function disconnect(){
  if(closed||dropped)return;
  dropped=true;$('#b-again').hidden=true;
  if(tag.over)return;
  tag.over=paused=true;clear();cover.hidden=true;audio?.update(null,false);
  $('#b-result').hidden=false;$('#b-verdict').textContent='通信が切れました';
  $('#b-summary').textContent='相手との接続が途切れたため、対戦を終了しました。勝敗はつきません。'
 }
 function announce(){
  beep(tag.hunter?390:860,.4,.3,tag.hunter?210:1400);
  msg(tag.hunter?'鬼になった！　追いかけろ':'鬼交代！　逃げろ！',1.65)
 }
 function changeHunter(i){
  tag.it=i;tag.hunter=me===i;tag.swaps++;tag.lock=0;
  for(const c of players)c.lock=0;
  announce()
 }
 function wreck(i){
  if(tag.it!==i)changeHunter(i);
  tag.lock=tag.cool=0;
  for(const c of players)c.lock=0
 }
 function sync(now,dt){
  if(others.some(c=>now-c.lastSeen>14500))return disconnect();
  const elapsed=(now-friend.start)/1000;
  if(elapsed<0&&!started){
   $('#b-rules').innerHTML='<strong>'+min(3,Math.ceil(-elapsed))+'　'+(tag.hunter?'鬼 · 追え！':'逃げろ！')+'</strong><br>10 m以内を0.5秒キープで鬼交代。<br>60秒後に鬼だった人が負け！';
   return
  }
  if(!started){started=true;$('#b-rules').hidden=true;msg('GO！',.8)}
  tag.left=max(0,60-elapsed);
  for(const c of others){
   const {peer,lastSeen}=c;
   if(!peer)continue;
   const t=1-Math.exp(-dt*20),ahead=clamp((now-lastSeen)/1000+.05,0,.16)*peer.v;
   c.x=mix(c.x,peer.x+sin(peer.yaw)*ahead,t);
   c.z=mix(c.z,peer.z-cos(peer.yaw)*ahead,t);
   c.yaw=mix(c.yaw,peer.yaw,t);c.speed=abs(peer.v);c.travel+=peer.v*dt;
   c.steer=peer.s;c.braking=peer.b
  }
  if(!tag.left){
   if(friend.host&&others.every(c=>c.peer&&now-c.lastSeen<3000))finishTag();
   else msg('結果を確認中…',.4);
   return
  }
  if(!friend.host)return;
  tag.cool=max(0,tag.cool-dt);
  Object.assign(players[me],{x,z,lastSeen:now});
  const hunter=players[tag.it];
  const active=c=>c.i===me?!dead:c.peer&&!c.peer.d&&now-c.lastSeen<400;
  tag.lock=0;
  for(const c of players){
   const near=c!==hunter&&!tag.cool&&active(hunter)&&active(c)&&
    hypot(hunter.x-c.x,hunter.z-c.z)<=10&&clearRoad(c.x,c.z,hunter.x,hunter.z,0);
   c.lock=near?c.lock+dt:0;
   tag.lock=max(tag.lock,c.lock);
   if(c.lock>=.5){changeHunter(c.i);tag.cool=3;break}
  }
 }
 function transmit(now){
  if(dropped||tag.over&&!friend.host){clearInterval(netTimer);return}
  if(tag.over&&others.every(c=>c.confirmed)&&now-endAt>=1000){clearInterval(netTimer);return}
  if(now-lastSend<(tag.over?450:135)&&(!tag.over||endAt))return;
  if(tag.over&&!endAt)endAt=now;
  lastSend=now;
  const round=v=>Math.round(v*1000)/1000;
  const data={seq:++seq,x:round(x),z:round(z),yaw:round(yaw),v:round(vel),s:round(steer),b:!!brake,d:!!dead};
  if(friend.host)Object.assign(data,{h:tag.it,l:round(tag.lock),c:round(tag.cool),n:tag.swaps,end:tag.over});
  friend.send(data)
 }
 let endAt=0;
 function frame(now){
  if(closed)return;
  if(!paused){
   const dt=stamp?clamp((now-stamp)/1000,0,.18):0;stamp=now;
   if(friend)sync(now,dt);
   const n=max(1,Math.ceil(dt*90));
   for(let i=0;i<n&&!paused&&(!friend||tag.left);i++)step(dt/n);
   draw(dt)
  }
  if(friend)transmit(performance.now());
  raf=requestAnimationFrame(frame)
 }
 listen(window,'resize',resize);
 try{
  resize();
  const requested=window.q9StreetRequest;
  window.q9StreetRequest='';
  if(friend){connect();netTimer=setInterval(()=>transmit(performance.now()),155)}
  else if(requested&&modes.some(([key])=>key===requested))mission(requested,true);
  else if(requested==='rings')msg('金色のリングを10個集めよう',2.3);
  frame(performance.now())
 }
 catch(e){quit();throw e}
};
