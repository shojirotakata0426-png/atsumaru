window.routeMaps=[[[0,0,24],[0,-220,21],[8,-330,20],[68,-410,21],[163,-447,26],[305,-422,34],[485,-460,45],[586,-460,48],[668,-392,43],[678,-287,39],[590,-203,33],[445,-175,25],[348,-102,22],[370,0,27],[518,109,34],[548,205,34],[497,306,28],[361,356,19],[240,363,17],[117,350,18],[26,290,22],[0,215,24]],[[0,0,24],[0,-210,24],[42,-324,29],[159,-367,37],[251,-308,45],[262,-162,51],[331,-91,55],[423,-120,60],[445,-268,64],[522,-386,71],[648,-379,74],[737,-255,65],[706,-135,58],[552,1,47],[532,95,43],[616,200,42],[586,314,34],[475,360,27],[329,276,21],[288,130,18],[197,103,17],[129,218,20],[42,227,23],[0,170,24]],[[0,0,24],[0,-418,24],[76,-551,23],[220,-575,22],[603,-482,20],[771,-376,22],[794,-226,25],[722,-90,27],[560,-47,26],[387,-101,22],[305,-34,20],[339,80,21],[592,283,26],[620,416,28],[521,503,24],[194,503,23],[43,420,24],[0,272,24]],[[0,0,24],[0,-256,24],[88,-396,29],[247,-487,32],[411,-479,31],[484,-384,26],[428,-279,21],[234,-214,18],[183,-104,20],[274,-30,24],[474,-78,31],[603,-184,38],[728,-158,41],[762,-39,46],[656,99,48],[611,237,42],[525,399,36],[380,472,29],[247,414,26],[194,263,24],[89,246,24],[0,162,24]]];
// Cala Virezzia • distances are metres, +Y is up.
window.makeScenery=function(T,scene,course=0){
const alpine=course===1,night=course===2,desert=course===3;
const name=['CALA  VIREZZIA','VALLE  VERDE','PORTO  LUNA','SIERRA  ROJA'][course];
const V=(...args)=>new T.Vector3(...args), C=c=>new T.Color(c), pi=Math.PI, TAU=2*pi;
let seed=470833; function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t,choose=arr=>arr[Math.floor(rand()*arr.length)]
const points=alpine?
 [[0,0,24],[0,-210,24],[42,-324,29],[159,-367,37],[251,-308,45],[262,-162,51],[331,-91,55],[423,-120,60],[445,-268,64],[522,-386,71],[648,-379,74],[737,-255,65],[706,-135,58],[552,1,47],[532,95,43],[616,200,42],[586,314,34],[475,360,27],[329,276,21],[288,130,18],[197,103,17],[129,218,20],[42,227,23],[0,170,24]]:
 night?
 [[0,0,24],[0,-418,24],[76,-551,23],[220,-575,22],[603,-482,20],[771,-376,22],[794,-226,25],[722,-90,27],[560,-47,26],[387,-101,22],[305,-34,20],[339,80,21],[592,283,26],[620,416,28],[521,503,24],[194,503,23],[43,420,24],[0,272,24]]:
 desert?
 [[0,0,24],[0,-256,24],[88,-396,29],[247,-487,32],[411,-479,31],[484,-384,26],[428,-279,21],[234,-214,18],[183,-104,20],[274,-30,24],[474,-78,31],[603,-184,38],[728,-158,41],[762,-39,46],[656,99,48],[611,237,42],[525,399,36],[380,472,29],[247,414,26],[194,263,24],[89,246,24],[0,162,24]]:
 [[0,0,24],[0,-220,21],[8,-330,20],[68,-410,21],[163,-447,26],[305,-422,34],[485,-460,45],[586,-460,48],[668,-392,43],[678,-287,39],[590,-203,33],[445,-175,25],[348,-102,22],[370,0,27],[518,109,34],[548,205,34],[497,306,28],[361,356,19],[240,363,17],[117,350,18],[26,290,22],[0,215,24]];
const path=new T.CatmullRomCurve3(points.map(([x,z,y])=>V(.95*x,y,.95*z)),true)
path.arcLengthDivisions=5000; const raw=path.getSpacedPoints(1400).slice(0,-1)
const smooth=raw.map((v,i)=>{const w=V();let tot=0;for(let j=-30;j<31;j++){let t=Math.exp(-j*j/250);w.addScaledVector(raw[(i+j+1400)%1400],t);tot+=t}return w.multiplyScalar(1/tot)})
const curve=new T.CatmullRomCurve3(smooth,true);curve.arcLengthDivisions=5000;
const length=curve.getLength();
const N=1120, step=length/N, width=14;
const ring=curve.getSpacedPoints(N).slice(0,-1);
const frames=ring.map((p,i)=>{
 const dir=ring[(i+1)%N].clone().sub(ring[(i+N-1)%N]).normalize();
 return {p,dir,right:V(-dir.z,0,dir.x).normalize()};
});
function sample(s){
 let v=(((s/length)%1+1)%1)*N, i=Math.floor(v), a=frames[i%N], b=frames[(i+1)%N], t=v-i;
 return {p:a.p.clone().lerp(b.p,t),dir:a.dir.clone().lerp(b.dir,t).normalize(),right:a.right.clone().lerp(b.right,t).normalize()}
}
function at(f,x=0,y=0,z=0){
 const p=f.p.clone().addScaledVector(f.right,x).addScaledVector(f.dir,z);p.y+=y;return p
}
function texture(w,h,paint,repeat=true){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');paint(ctx,w,h); const tex=new T.CanvasTexture(canvas);
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
const sky=texture(2048,1024,(g,w,h)=>{
 const skyGrad=g.createLinearGradient(0,0,0,h);
 const skyStops=alpine?[[0,'#12326d'],[.3,'#388ed1'],[.44,'#9ed9ef'],[.51,'#efffff'],[1,'#366262']]:
 night?[[0,'#030715'],[.35,'#111d43'],[.47,'#31356a'],[.51,'#9e627c'],[.57,'#252f48'],[1,'#081027']]:
 desert?[[0,'#353556'],[.33,'#756287'],[.44,'#e68166'],[.495,'#ffc478'],[.53,'#f8ad75'],[1,'#703a32']]:
 [[0,'#245482'],[.30,'#4381ad'],[.398,'#80afca'],[.45,'#f4c59e'],[.49,'#ffdaa5'],[.51,'#ffcaa2'],[.54,'#697882'],[.60,'#343943'],[1,'#161e27']];skyStops.forEach(([s,c])=>skyGrad.addColorStop(s,c));g.fillStyle=skyGrad;g.fillRect(0,0,w,h);
 let sx=course?462:355,sy=alpine?280:night?396:desert?471:443;
 function glow(r,colors){let gradient=g.createRadialGradient(sx,sy,0,sx,sy,r);colors.forEach(([s,c])=>gradient.addColorStop(s,c));g.fillStyle=gradient;g.fillRect(sx-r,sy-r,2*r,2*r)}
 if(!night&&!alpine)glow(312,[[0,'#ffe29b'],[.32,'#ffbe64aa'],[1,'#ff996000']]);
 const noise=new Float32Array(256*256);for(let i=0;i<noise.length;i++)noise[i]=rand()
 function n(x,y){let i=(x|0)&255,j=(y|0)&255,u=x-(x|0),v=y-(y|0);u*=u*(3-2*u);v*=v*(3-2*v);let a=i+256*j,b=((i+1)&255)+256*j;return mix(mix(noise[a],noise[b],u),mix(noise[(a+256)&65535],noise[(b+256)&65535],u),v)}
 const im=g.getImageData(0,200,w,305),d=im.data;
 for(let y=0;y<305;y++)for(let x=0;x<w;x++){
  let a=x/128,b=12+y/40+12*Math.pow(y/305,6),idx=4*(y*w+x);
  let q=.55*n(a,b)+.25*n(a*4,b*4)+.12*n(a*8,b*8)+.06*n(a*16,b*16)+.025*n(a*32,b*32);
  let ct=clamp((q-.524)*4)*clamp(y/120)*clamp((305-y)/40)*(night?.06:.81);
  let l=clamp((q-.64)*4);
  d[idx]=mix(d[idx],255-l*69,ct);d[idx+1]=mix(d[idx+1],(alpine?254:222)-l*64,ct);d[idx+2]=mix(d[idx+2],(alpine?255:desert?151:186)-l*42,ct)
 }
 g.putImageData(im,0,200);
 if(night){
  g.fillStyle='#ccd9ff';
  for(let j=0;j<1050;j++)g.fillRect(rand()*w,rand()*456,rand()*1.2,1);
  glow(66,[[0,'#dfeaff'],[.19,'#c0cfff55'],[1,'#bbcaff00']]);
  g.fillStyle='#f7faff';g.beginPath();g.arc(sx,sy,8,0,TAU);g.fill();
  return
 }
 if(alpine)glow(136,[[0,'#fff'],[.25,'#efffffaa'],[1,'#efffff00']]);
 else glow(112,[[0,'#fffabc'],[.22,'#ffed97de'],[.62,'#ffab5c51'],[1,'#ffba7d00']]);
 glow(21,[[0,'#ffffff'],[.44,'#ffffe1'],[1,'#fff78600']]);
},false);
sky.mapping=T.EquirectangularReflectionMapping;
scene.background=sky;scene.environment=sky;
scene.fog=new T.FogExp2(alpine?0xcde6ea:night?0x273554:desert?0xf0ad80:0xf8ccab,night?.00117:course?.00131:.00152);
const hemi=new T.HemisphereLight(night?0xb5ceff:alpine?0xf5ffff:0xffefe6,night?0x555587:desert?0xcc8676:0xa9b4d8,night?1.62:1.54);
const sun=new T.DirectionalLight(alpine?0xfff8ee:night?0xdceaff:desert?0xffbc84:0xffdbad,night?1.55:2.3);sun.position.set(-360,460,-850);scene.add(hemi,sun)
if(night){const rim=new T.DirectionalLight(0xc9e8ff,1.45);rim.position.set(220,160,320);scene.add(rim)}
const batches=new Map(),base=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}),flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const textured=(map,props={})=>new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,...props});
const white=0xffffff,red=0xe63321,black=0x151925,metal=0x9ca7b1;
const colors=new Map();
function quad(mat,a,b,c,d,col=white,u0=0,v0=0,u1=1,v1=1,col2=col){
 let batch=batches.get(mat);if(!batch){batch={p:[],c:[],uv:[],i:[]};batches.set(mat,batch)}
 let j=batch.p.length/3;
 batch.i.push(j,j+1,j+2,j,j+2,j+3);batch.uv.push(u0,v0,u1,v0,u1,v1,u0,v1)
 for(let k=0;k<4;k++){
  let v=k===0?a:k===1?b:k===2?c:d;batch.p.push(v.x,v.y,v.z);
  let t=k===1||k===2?col2:col;if(!colors.has(t))colors.set(t,C(t));
  let clr=colors.get(t);batch.c.push(clr.r,clr.g,clr.b)
 }
}
function box(f,x,y,z,w,h,l,col,mat=base){
 const a=x-w/2,b=x+w/2,u=y-h/2,v=y+h/2,m=z-l/2,n=z+l/2;
 const A=at(f,a,u,m),B=at(f,b,u,m),D=at(f,a,v,m),E=at(f,b,v,m),F=at(f,a,u,n),G=at(f,b,u,n),H=at(f,a,v,n),I=at(f,b,v,n);
 quad(mat,A,B,E,D,col);quad(mat,G,F,H,I,col);quad(mat,F,A,D,H,col);quad(mat,B,G,I,E,col);quad(mat,D,E,I,H,col);quad(mat,F,G,B,A,col)
}
function band(f,g,x,y,X,Y,col,mat=flat,u=0,v=0,U=1,W=1,c2=col){
 quad(mat,at(f,x,y),at(f,X,Y),at(g,X,Y),at(g,x,y),col,u,v,U,W,c2)
}
function flush(){
 for(let [material,b] of batches){
  let geom=new T.BufferGeometry();
  for(let [key,data,size] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])geom.setAttribute(key,new T.Float32BufferAttribute(data,size));
  geom.setIndex(b.i);if(material.isMeshLambertMaterial||material.isMeshStandardMaterial)geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,material);scene.add(mesh);
 }
 batches.clear()
}
const road=texture(1024,1024,(g,w,h)=>{
 const im=g.createImageData(w,h),d=im.data;
 for(let x=0;x<w;x++){
  const wear=3*rand()+7*Math.sin(x*.045)+2*Math.sin(x*.075);
  for(let y=0;y<h;y++){
   const i=(y*w+x)*4,k=rand(),t=rand(),patch=2*Math.sin(x*.07+Math.sin(y*TAU/h)*2);
   const gray=85+((k+t)-1)*49+wear*.45+patch;
   d[i]=gray;d[i+1]=gray+1;d[i+2]=gray+6;d[i+3]=255
  }
 }
 g.putImageData(im,0,0);
 for(let j=0;j<460;j++){
  let x=rand()*w,y=rand()*h,u=rand()*2+1,l=rand()*360;
  g.fillStyle=rand()>.5?'rgba(0,0,0,.08)':'rgba(255,255,255,.026)';g.fillRect(x,y,u,l);g.fillRect(x,y-h,u,l)
 }
 for(let j=0;j<100;j++){
  const x=rand()*w,y=rand()*h;
  g.beginPath();g.moveTo(x,y);for(let k=0;k<14;k++)g.lineTo(x+rand()*6+k*1.1,y+k*4+rand()*2);
  g.strokeStyle='rgba(0,0,0,.14)';g.stroke()
 }
 for(let i=0;i<14;i++){
  const x=350+rand()*230;
  for(let dx of [0,102]){
   g.beginPath();g.moveTo(x+dx,0);g.bezierCurveTo(x+dx+10,320,x+dx-10,740,x+dx,1024)
   g.strokeStyle='rgba(10,12,19,.055)';g.lineWidth=12+rand()*16;g.stroke()
  }
 }
});
const tarmac=new T.MeshStandardMaterial({map:road,roughness:.87,metalness:.02,vertexColors:true,side:T.DoubleSide});
const verge=textured(texture(256,256,(g,w,h)=>{
 let im=g.createImageData(w,h);
 for(let i=0;i<w*h;i++){let f=rand()*90+165;im.data.set([f,f,f,255],i*4)}g.putImageData(im,0,0)
}));
const grille=textured(texture(128,128,(g,w,h)=>{
 g.strokeStyle='#475766';g.lineWidth=1.6;g.beginPath();for(let i=-128;i<=256;i+=20){g.moveTo(i,0);g.lineTo(i+128,128);g.moveTo(i,0);g.lineTo(i-128,128)}g.stroke()
}),{transparent:true,opacity:.54,depthWrite:false});
const rail=textured(texture(256,128,(g,w,h)=>{
 const gr=g.createLinearGradient(0,0,w,0);['#3f4451','#b6b1a7','#dfdcd2','#555562','#313845','#b3b2b4','#e3e2dc','#595a5d','#343c4a'].forEach((c,i)=>gr.addColorStop(i/8,c));g.fillStyle=gr;g.fillRect(0,0,w,h)
}));
const banner=(label,bg,fg,accent,w=1024,h=128)=>textured(texture(w,h,(g,w,h)=>{
 g.fillStyle=bg;g.fillRect(0,0,w,h);g.save();g.transform(1,0,-.22,1,.11*h,0);
 g.fillStyle=fg;g.font='900 '+(h*.7)+'px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(label,w/2,h*.54,w*.74);
 g.fillStyle=accent;for(let i=0;i<3;i++){g.fillRect(w*.032+i*w*.026,h*.16,w*.015,h*.68);g.fillRect(w*.904+i*w*.026,h*.16,w*.015,h*.68)}g.restore();
}));
const ads=[banner('ORRIVAEQ   Q47','#e53324','#fff','#fff'),banner('Q47  •  047','#19202b','#fff','#f94530'),banner(name,'#f4ede0','#152336','#fa3822'),banner('AROVELIQ','#11212b','#ffa928','#ffa928')];
const lightcrete=0xccc6b8;
function signSide(mat,f,g,x,y,h,col=white){
 if(x>0)[f,g]=[g,f];quad(mat,at(f,x,y),at(g,x,y),at(g,x,y+h),at(f,x,y+h),col)
}
function signFront(mat,f,x,y,z,w,h){
 quad(mat,at(f,x-w/2,y,z),at(f,x+w/2,y,z),at(f,x+w/2,y+h,z),at(f,x-w/2,y+h,z))
}
const gates=alpine?[22,976,1600,2250]:night?[22,956,2185,2840]:desert?[22,604,1510,2310]:[22,908,1760,2375];
const bends=alpine?[[270,550,-1],[650,891,1],[1090,1290,-1],[1380,1465,-1],[1697,1852,1],[1912,2170,-1],[2300,2371,-1],[2436,2590,1],[2650,2858,-1]]:
 night?[[473,608,-1],[1210,1310,-1],[1504,1580,-1],[1830,2040,1],[2450,2600,-1],[3100,3170,-1]]:
 [[310,392,-1],[702,990,-1],[1125,1418,1],[1698,2023,-1],[2570,2657,-1],[2713,2794,-1],[2862,2941,1],[2979,3157,-1]];
const coast=(s)=>course?night||s<190||s>length-175:s<780||s>2100;
const drop=s=>alpine||desert?0:clamp(Math.min((s-20)/21,(742-s)/21));
for(let i=0;i<N;i++){
 const f=frames[i],g=frames[(i+1)%N],s=i*step;
 let v=i*165/N,W=(i+1)*165/N;
 band(f,g,-7,0,7,0,0xe0dfe0,tarmac,0,v,1,W);
 for(const side of [-1,1]){
  let x=side,curb=course?bends.some(([a,b])=>s>a-32&&s<b+24):(s>235&&s<695)||(s>835&&s<1290)||(s>1330&&s<1660)||(s>1690&&s<2060)||(s>2260&&s<2510);
  band(f,g,6.79*x,.015,7.02*x,.015,0xfff6dc);
  band(f,g,7*x,0,7.85*x,curb?.049:0,curb?(i%2?(alpine?0x167958:night?0x2459cb:0xe52716):0xf5eee2):0x53616b,verge,0,0,.5,1);
  band(f,g,7.85*x,curb?.049:0,8.53*x,0,curb?(desert?0x783b32:night?0x4369ad:0x278f94):0x56585d,verge,0,0,.6,1);
  band(f,g,8.53*x,0,10.8*x,0,curb?0x9b8b6b:0x5c6167,verge,0,0,.5,.55,curb?0x625438:0x242a2f);
  const cliff=x<0?drop(s):0, endCliff=x<0?drop(s+step):0;
  band(f,g,10.8*x,0,15*x,-.06,desert?0x994829:night?0x262e42:0x524b35,verge,0,0,1,.5,desert?0xdf8a4a:night?0x495572:0x84814a);
  quad(verge,at(f,15*x,-.06),at(f,34*x,-.25-14.75*cliff),at(g,34*x,-.25-14.75*endCliff),at(g,15*x,-.06),desert?0xe99a5d:night?0x334157:alpine?0x7e9b43:0xa9a059,0,0,3,.4,desert?0xb65b37:night?0x182234:0x65753c);
  let nearStart=s<185||s>length-155, concrete=nearStart||((Math.floor(s/95)%3)===1);
  let tall=nearStart&&(x>0||s>length-155)||s>770&&s<1230&&x<0;
  if(concrete){
   band(f,g,x*10.8,0,x*10.8,1.05,0x484645,flat,0,0,1,1,lightcrete);
   band(f,g,x*10.8,1.05,x*11.21,1.05,0xe4decc);
   if(i%4===0)signSide(ads[Math.floor(i/20)%4],f,frames[(i+4)%N],10.66*x,.095,.9)
  }else{
   band(f,g,10.8*x,.2,10.8*x,.87,white,rail,0,0,1,1);
   if(!(i%2))box(f,x*10.97,.44,0,.17,.88,.19,0x535760)
  }
  if(tall){
   band(f,g,x*11.12,.96,x*11.12,3.35,white,grille,0,0,2,2);
   band(f,g,x*11.13,3.32,x*11.13,3.39,0x465064);
   if(i%2===0)box(f,x*11.16,1.68,0,.098,3.38,.12,metal)
  }
 }
 if(i%140===139)flush()
}
const checker=textured(texture(128,128,(g,w,h)=>{g.fillStyle='#fdf9ec';g.fillRect(0,0,w,h);g.fillStyle='#191e27';g.fillRect(0,0,64,64);g.fillRect(64,64,64,64)}));
band(sample(-.52),sample(.52),-6.78,.023,6.78,.023,white,checker,0,0,13,1)
for(let j=1;j<=16;j++){
 let x=j%2?2.95:-2.95,s=-j*6;
 band(sample(s),sample(s+.13),x-1.45,.023,x+1.45,.023,white)
 for(let side of [-1,1])band(sample(s-1),sample(s+.08),x+side*1.45,.023,x+side*1.32,.023,white)
 band(sample(s-2.7),sample(s-2.56),x-.7,.023,x+.7,.023,0xf7bc40)
}
const grand=banner('Q47    /    '+name.split('').join(' '),'#101827','#f5efe3','#ff4121',1536,128);
const lights=textured(texture(512,64,(g,w,h)=>{
 g.fillStyle='#161a21';g.fillRect(0,0,w,h);
 for(let i=0;i<5;i++){
 let x=52+i*102;g.fillStyle='#090d15';g.beginPath();g.arc(x,32,28,0,TAU);g.fill();
 g.fillStyle='#713226';g.beginPath();g.arc(x,32,20,0,TAU);g.fill()
 }
}));
let lastLights=0;
function startLights(count){
 const lit=count>0?Math.max(1,Math.min(5,6-Math.ceil(count*5/3))):0;
 if(lit===lastLights)return;
 lastLights=lit;
 const ctx=lights.map.image.getContext('2d');
 ctx.fillStyle='#141a21';ctx.fillRect(0,0,512,64);
 for(let i=0;i<5;i++){
  const x=52+i*102;
  ctx.fillStyle='#080d14';ctx.beginPath();ctx.arc(x,32,28,0,TAU);ctx.fill();
  if(i<lit){
   const grad=ctx.createRadialGradient(x,32,0,x,32,36);
   grad.addColorStop(0,'#fff8be');grad.addColorStop(.25,'#ff8453');grad.addColorStop(.59,'#ff2206');grad.addColorStop(1,'#ff150000');
   ctx.fillStyle=grad;ctx.fillRect(x-37,0,74,64)
  }else{
   ctx.fillStyle='#713226';ctx.beginPath();ctx.arc(x,32,20,0,TAU);ctx.fill()
  }
 }
 lights.map.needsUpdate=true
}
for(let s of gates){
 let f=sample(s);
 for(let x of [-1,1]){
  box(f,x*10.15,3.75,0,.58,7.5,1.3,metal);
  box(f,x*10.15,1.6,0,.79,3.2,1.52,black);
  for(let j=0;j<3;j++)box(f,x*10.15,1.18+.3*j,0,.8,.12,1.54,red)
 }
 box(f,0,7.39,0,21.1,2.15,1.28,black);
 box(f,0,8.49,0,21.2,.12,1.4,red)
 signFront(s===22?grand:ads[(s/400|0)%4],f,0,6.36,-.645,20.95,2.09);
 signFront(s===22?grand:ads[0],{...f,dir:f.dir.clone().negate(),right:f.right.clone().negate()},0,6.36,-.645,20.95,2.09);
 if(s===22)signFront(lights,f,0,5.32,-.46,6.6,1)
}
const brakeSigns=[150,100,50].map(n=>banner(String(n),'#fffded','#1d2538','#ee3722',256,160));
for(let [s,side] of course?bends.filter(([a],i)=>!i||a-bends[i-1][1]>158).map(([a,b,side])=>[a,side]):[[268,-1],[886,-1],[1435,1],[1730,-1],[2345,-1]]){
 for(let i=0;i<3;i++){
  let f=sample(s-150+i*50);
  box(f,side*10.22,1,0,.13,2.24,.13,metal);signFront(brakeSigns[i],f,side*10.22,1.39,-.09,2.04,1.3);
 }
}
const arrows=[-1,1].map(side=>textured(texture(128,128,g=>{
 g.fillStyle='#fbc330';g.fillRect(0,0,128,128);g.translate(64,64);g.scale(side,1);g.beginPath();
 for(let [x,y] of [[-49,-59],[-5,-59],[52,0],[-5,59],[-49,59],[7,0]])g.lineTo(x,y);
 g.fillStyle='#152133';g.fill()
})));
for(let [a,b,side] of course?bends:[[288,480,-1],[940,1160,-1],[1445,1560,1],[1780,1980,-1],[2370,2500,-1]]){
 for(let s=a;s<b;s+=17){
  let f=sample(s),p=at(f,side*11.36,0);
  const d=p.clone().sub(sample(s-52).p).setY(0).normalize();
  f={p,dir:d,right:V(-d.z,0,d.x)};
  box(f,0,1.4,0,.14,2.72,.14,metal);signFront(arrows[side<0?1:0],f,0,1.42,-.09,1.46,1.46)
 }
}
const crowd=textured(texture(1024,384,(g,w,h)=>{
 g.fillStyle='#212938';g.fillRect(0,0,w,h);
 for(let j=0;j<16;j++)for(let k=0;k<53;k++){
  let y=24*j,x=k*20+rand()*6;
  g.fillStyle='#4d617d';g.fillRect(x-7,y+5,15,19);
  if(rand()<.2)continue;
  g.fillStyle=choose(['#c9906a','#6f4434','#966247','#efb486']);g.beginPath();g.arc(x,y+8,5,0,TAU);g.fill();
  g.fillStyle=choose(['#d54c34','#eee1b6','#14202d','#426197','#849eba','#262a3d','#ece1d0']);g.fillRect(x-7,y+13,14,14);g.fillRect(x-5,y+1,11,4)
 }
 const shade=g.createLinearGradient(0,0,0,h);shade.addColorStop(0,'#0c1226c4');shade.addColorStop(1,'#0c122600');g.fillStyle=shade;g.fillRect(0,0,w,h)
}));
for(let start of course?[-96,-56,-16,24,64,104]:[-96,-56,-16,24,64,104,1300,2070,2114]){
 let f=sample(start);
 box(f,20.5,.55,0,14,2.5,39.95,0x687280);
 box(f,27.6,4.5,0,.77,10.5,39.9,metal);
 for(let z of [-19,-10,0,10,19]){
  box(f,25,5.25,z,.51,11.2,.5,0x303e4f);
  box(f,18.35,10.48,z,18,.45,.31,0x444c53);
  box(f,14,5.25,z,.15,10.48,.15,metal)
 }
 box(f,19.2,11,0,20,.48,40,0xe5e5dc);
 box(f,9.1,10.74,0,.22,.93,40,0x273242);
 box(f,8.96,11.26,0,.1,.16,40,red)
 quad(crowd,at(f,13.5,1.7,19.9),at(f,13.5,1.7,-19.9),at(f,26,8.7,-19.9),at(f,26,8.7,19.9))

}
for(let s=-137;s<=-36;s+=20){
 let f=sample(s);
 box(f,-20,3,0,15,7.6,19.94,0xbab9b5);
 box(f,-19,7.2,0,17,1,19.93,0xe2ded0);
 box(f,-19,7.73,0,17.05,.13,19.93,red);
 box(f,-12.33,5.46,0,.4,2.44,19.94,0x253946);
 for(let z=-9;z<10;z+=2)box(f,-12.05,5.46,z,.15,2.55,.1,metal)
 for(let z of [-7.5,-2.5,2.5,7.5]){
  box(f,-12.4,1.77,z,.44,3.56,4.45,0x384052);
  box(f,-11.94,4.04,z,.58,.39,4.5,red)
 }
}
flush()
const flags=['#e9351d','#161c29','#f9f0df'].map((bg,i)=>textured(texture(128,512,(g,w,h)=>{
 g.fillStyle=bg;g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h-48);g.lineTo(0,h);g.closePath();g.fill();
 g.fillStyle=i===2?'#192131':'#fff3d8';
 for(let k=0;k<3;k++){g.beginPath();g.moveTo(0,30+k*28);g.lineTo(w,1+k*28);g.lineTo(w,14+k*28);g.lineTo(0,43+k*28);g.fill()}
 g.save();g.translate(64,253);g.rotate(-pi/2);g.transform(1,0,-.13,1,0,0);
 g.textAlign='center';g.textBaseline='middle';g.font='900 96px Arial';g.fillText('Q47',0,-7,218);
 g.font='bold 20px Arial';g.fillText('O R R I V A E Q',0,38);g.restore()
 const gr=g.createLinearGradient(0,0,w,0);gr.addColorStop(0,'#15182a56');gr.addColorStop(.27,'#ffffff12');gr.addColorStop(.71,'#13182f20');gr.addColorStop(1,'#ffe0b216');g.fillStyle=gr;g.fillRect(0,0,w,h-48)
},false),{alphaTest:.4}));
for(let i=0;i<17;i++){
 let f=sample(-5-8*i);
 box(f,-12.32,3.93,0,.09,8.1,.09,metal);
 let x=-12.25,y=2.3;
 quad(flags[i%3],at(f,x,y,0),at(f,x-.34,y,-1.46),at(f,x-.37,7.96,-1.46),at(f,x,7.96,0),white,1,0,0,1);
}
const wallLabel=banner('ORRIVAEQ   /   Q47','#202837','#f9f7ee','#ff401f',768,192);
signFront(wallLabel,{...sample(-37),dir:sample(-37).dir.clone().negate(),right:sample(-37).right.clone().negate()},20,3,-11.25,13.75,3.3)
const ambientShade=textured(texture(64,128,(g,w,h)=>{
 let grad=g.createLinearGradient(0,0,0,h);
 for(let [p,c] of [[0,'#0a0d1900'],[.12,'#11193256'],[.86,'#11193256'],[1,'#0a0d1900']])grad.addColorStop(p,c);g.fillStyle=grad;g.fillRect(0,0,w,h);
}),{transparent:true,depthWrite:false});
for(let s of gates){
 let d=V(3.6,0,8.5),f=sample(s),mid=s+d.dot(f.dir);
 let t=f.right.dot(d);
 band(sample(mid-1.7),sample(mid+1.7),Math.max(-10.72,-11+t),.027,Math.min(10.72,11+t),.027,white,ambientShade)
}

// Inner hillside and cliff shelves, open coast on western and southern sectors.
const rock=desert?[0xb85a38,0xa94423,0xcc6c43,0xbd5731,0x9a4028]:alpine?[0x647067,0x63695d,0x70836f,0x475541]:[0x977967,0xac9580,0x887866,0x938774,0x776452,0x62584b];
const outer=[],inner=[];
for(let i=0;i<N;i+=4){
 let f=frames[i],s=i*step, hill=night?0:course?clamp(Math.min(s-145,length-150-s)/95)*(.82+.39*Math.sin(s*.014)+.17*Math.sin(s*.04)):clamp(Math.min(s-740,2110-s)/160);
 let a=at(f,-34,-.25-14.75*drop(s)),b=at(f,-41-rand()*9,(rand()*.7+.69)*hill*22-5-20*drop(s)),c=at(f,-58-rand()*9,hill*(30+rand()*18)-53),d=at(f,-78,hill*13-55);
 outer.push([a,b,c,d]);inner.push(at(f,34,-.25))
}
for(let i=0;i<outer.length;i++){
 let [a,b,c,d]=outer[i],[A,B,F,D]=outer[(i+1)%outer.length];
 if(desert){
  let u=a,v=A;
  for(const [t,c0] of [[.19,0x9a3d24],[.28,0xdf8653],[.61,choose(rock)],[.67,0x823424],[.85,0xcc6540],[1,0xf1a16c]]){
   const x=a.clone().lerp(b,t),y=A.clone().lerp(B,t);
   quad(base,u,v,y,x,c0);u=x;v=y;
  }
 }else quad(base,a,A,B,b,choose(rock));quad(base,b,B,F,c,choose(rock));quad(base,c,F,D,d,choose(rock));
}
for(let [a,b,c] of T.ShapeUtils.triangulateShape(inner.map(v=>new T.Vector2(v.x,v.z)),[])){
 quad(flat,inner[a],inner[b],inner[c],inner[c],desert?0xbd6a46:night?0x1c293d:0x69713b)
}
// The coastal range occupies only one half of the horizon so that the sea remains visible.
for(let layer=0;layer<3;layer++){
 let last=null;
 for(let i=0;i<=518;i++){
  let angle=TAU*i/518,rad=830+layer*253+rand()*34;
  let height=42+Math.pow(Math.max(0,Math.cos(angle-.32)),1.5)*165+38*Math.sin(angle*6+.3*layer)+21*Math.sin(angle*17+layer)+rand()*16+layer*46+9*Math.sin(angle*55+layer);
  height*=.12+.88*clamp((Math.cos(angle-.07)+.85)*1.36);
  if(alpine)height=130+layer*69+Math.abs(Math.sin(angle*6+layer))*112+Math.sin(angle*21)*31+rand()*19;
  if(desert)height=85+layer*48+Math.floor(3+3*Math.sin(angle*8+layer))*19+rand()*6;
  if(night)height*=.3;
  if(course)rad+=120;
  const a=V(310+rad*Math.cos(angle),Math.max(1,height),rad*Math.sin(angle)),b=V(310+(rad-117)*Math.cos(angle),-4,(rad-117)*Math.sin(angle));
  if(last&&alpine){
   const u=a.clone().lerp(b,.17),v=last[2];
   quad(flat,b,u,v,last[1],0x334e49,0,0,1,1,choose([0x465863,0x616e7b,0x728184]));
   quad(flat,u,a,last[0],v,0xc1d8de,0,0,1,1,0xffffff);
  }else if(last&&desert)quad(flat,b,a,last[0],last[1],0x914630,0,0,1,1,0xce7550);
  else if(last)quad(flat,b,a,last[0],last[1],night?0x1b253c:0x627581,0,0,1,1,choose([0x76777c,0x797582,0x8a8788,0x687676]));
  last=[a,b,alpine?a.clone().lerp(b,.17):null]
 }
}
const seaMap=texture(512,512,(g,w,h)=>{
 g.fillStyle=night?'#102444':'#478a9c';g.fillRect(0,0,w,h);
 for(let i=0;i<5000;i++){
  g.fillStyle=night?choose(['#4e91b733','#ac8fb933','#13274766']):choose(['#b7d6cc55','#122e434d','#6bc4d355','#f4ddb955']);g.fillRect(rand()*w,rand()*h,rand()*54,rand()*2)
 }
});
seaMap.repeat.set(35,160);
const water=new T.Mesh(new T.PlaneGeometry(4900,4900),new T.MeshBasicMaterial({map:alpine||desert?null:seaMap,color:alpine?0x425c39:desert?0xad5735:white}));water.rotation.x=-pi/2;scene.add(water);
if(!desert&&!alpine)for(let i=0;i<19;i++){
 let f={p:V(-128-rand()*206,.01,-510+rand()*1050),dir:V(0,0,-1),right:V(1,0,0)},h=9+rand()*15;
 box(f,0,.6,0,h*.57,1.65,h*.14,0xf0efe0);
 box(f,0,h/2,0,.16,h,.16,0x333646);
 quad(flat,at(f,-h*.23,2,0),at(f,-.22,2,0),at(f,-.22,h,0),at(f,-.22,h,0),white);
 quad(flat,at(f,.22,2,0),at(f,h*.14,2,0),at(f,.22,h*.84,0),at(f,.22,h*.84,0),0xf9dac1)
}
if(night){
 // A single lit-window atlas for the far shore and reflections.
 const windows=textured(texture(256,512,(g,w,h)=>{
  g.fillStyle='#0a142a';g.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
   g.fillStyle=rand()<.58?'#182541':choose(['#fff3be','#8cbded','#5e76af','#fee3a1','#5471b0']);
   g.fillRect(x+3,y+3,10,7)
  }
 }));
 for(let i=0;i<140;i++){
  const angle=TAU*i/140,d=690+rand()*145,h=36+rand()**2*202,w=17+rand()*26;
  const f={p:V(368+d*Math.cos(angle),0,d*Math.sin(angle)),dir:V(Math.cos(angle),0,Math.sin(angle)),right:V(-Math.sin(angle),0,Math.cos(angle))};
  const a=at(f,-w/2),b=at(f,w/2),c=at(f,w/2,h),u=at(f,-w/2,h);
  quad(windows,a,b,c,u,white,0,0,w/39,h/87);
  quad(windows,b,at(f,w/2,0,w),at(f,w/2,h,w),c,0x788cb7,0,0,w/39,h/87);
  quad(windows,at(f,-w/2,0,w),a,u,at(f,-w/2,h,w),0x788cb7,0,0,w/39,h/87);
  const tint=choose([0xf87c84,0x87dfff,0xb694ff]);

  if(i%3===0)quad(flat,u,c,at(f,w/2,h+1.5),at(f,-w/2,h+1.5),tint)
 }
 const pool=textured(texture(128,128,g=>{
  const r=g.createRadialGradient(64,64,0,64,64,64);
  r.addColorStop(0,'#a2daff40');r.addColorStop(1,'#7086ff00');g.fillStyle=r;g.fillRect(0,0,128,128)
 }),{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
 for(let s=190;s<length-166;s+=38){
  const f=sample(s);
  for(const x of [-1,1]){
   box(f,x*12,5,0,.19,10,.19,metal);
   box(f,x*10,10,0,4.25,.21,.34,metal);
   box(f,x*8.6,9.76,0,1.64,.3,1.18,0xdbf7ff,flat);
   signFront(pool,f,x*8.6,6.6,-.62,6.4,6.4);
  }
  for(let j=-6;j<6;j++)band(sample(s+j*2),sample(s+(j+1)*2),-7,.038,7,.038,white,pool,0,(j+6)/12,1,(j+7)/12)
 }
 for(let i=0;i<N;i++)for(let x of [-1,1])band(frames[i],frames[(i+1)%N],x*10.73,.62,x*10.73,.69,x>0?0x59ccff:0xfa6283)
 flush()
}
const trees=[];
for(let type=0;type<3;type++){
 trees.push(textured(texture(256,384,(g,w,h)=>{
 const trunk=type===2?12:8;
 g.fillStyle='#453a2d';g.fillRect(128-trunk/2,h*.18,trunk,h*.82);
 function spray(x,y,r,tone){
  for(let i=0;i<76;i++){
   let a=TAU*rand(),b=Math.sqrt(rand())*r;
   const X=x+Math.cos(a)*b,Y=y+Math.sin(a)*b*.55;
   g.fillStyle=choose(tone);g.beginPath();g.arc(X,Y,rand()*6+2,0,TAU);g.fill();
  }
 }
 const dark=['#132927','#192d24','#223224','#1d3022'],light=['#3f5428','#526022','#303e20','#4a5525'],sunlit=['#5e7033','#708038','#656c36'];
 let count=type===2?9:24;
 for(let i=0;i<count;i++){
  let t=i/count,y=type===2?116-75*t:320-288*t,r=type===2?90:type===1?31-18*t:88-74*t;
  g.strokeStyle='#483b32';g.lineWidth=4;
  for(let side of [-1,1]){
   let x=128+side*r*(.3+rand()*.55),z=y+rand()*18;
   g.beginPath();g.moveTo(128,y+56);g.lineTo(x,z);g.stroke();
   spray(x,z,r*.42+5,dark);spray(x-2,z-r*.13,r*.36+4,light);if(rand()<.55)spray(x-7,z-r*.24,r*.24+3,sunlit)
  }
 }
 },false),{alphaTest:.42}));
}
const shade=textured(texture(128,128,g=>{
 let gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#131b13cc');gr.addColorStop(1,'#111d1300');g.fillStyle=gr;g.fillRect(0,0,128,128)
}),{transparent:true,depthWrite:false});
for(let side of [-1,1])for(let i=0;i<(alpine?1040:desert?215:night?230:670);i++){
 let s=rand()*length;
 if(side===1&&(s<197||s>length-128||Math.abs(s-1300)<36||Math.abs(s-2092)<62))continue;
 if(course&&side<0&&(s<170||s>length-180||night))continue;
 if(side<0&&coast(s)&&((s>length-160||s<742)||rand()<.96))continue;
 let f=sample(s),x=side*(15+rand()*17),h=desert?1+rand()*3:alpine?8+rand()*17:4+rand()*13,p=at(f,x,-.35),w=h*.37;
 let tree=trees[alpine?i%2:desert?2:(i+Math.floor(s/190))%3];
 for(let a of [0,1.57]){
  let A=p.clone().add(V(w*Math.cos(a),0,w*Math.sin(a))),B=p.clone().multiplyScalar(2).sub(A);
  quad(tree,A,B,B.clone().add(V(0,h,0)),A.clone().add(V(0,h,0)),night?0x627591:desert?0xedbe85:alpine?0xafdbd2:choose([white,0xe6dbcc,0xdde9f7]))
 }
 let H=-.035-(Math.abs(x)-15)*.01;
 quad(shade,at(f,x-3,H,-5),at(f,x+3,H,-5),at(f,x+3,H,4),at(f,x-3,H,4))
}
flush()
return {length,width,sample,startLights,tower:at(sample(160),24,-.2),map:frames.filter((_,i)=>!(i%4)).map(f=>({x:f.p.x,z:f.p.z})),update(dt,camera,s){seaMap.offset.x+=dt*.009}}
}
