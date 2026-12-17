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
scene.fog=new T.FogExp2(alpine?0xcde6ea:night?0x273554:desert?0xf0ad80:0xf8ccab,night?.00117:alpine?.00103:course?.00131:.00152);
const hemi=new T.HemisphereLight(night?0xb5ceff:alpine?0xf5ffff:0xffefe6,night?0x555587:desert?0xcc8676:0xa9b4d8,night?1.62:1.54);
const sun=new T.DirectionalLight(alpine?0xfff8ee:night?0xdceaff:desert?0xffbc84:0xffdbad,night?1.55:2.3);sun.position.set(-360,460,-850);scene.add(hemi,sun)
if(night){const rim=new T.DirectionalLight(0xc9e8ff,1.45);rim.position.set(220,160,320);scene.add(rim)}
const batches=new Map(),base=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true}),flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
const textured=(map,props={})=>new T.MeshBasicMaterial({map,vertexColors:true,side:T.DoubleSide,forceSinglePass:true,...props});
const white=0xffffff,red=0xe63321,black=0x151925,metal=0x9ca7b1;
const colors=new Map();
function quad(mat,a,b,c,d,col=white,u0=0,v0=0,u1=1,v1=1,col2=col){
 let batch=batches.get(mat);if(!batch){batch={p:[],c:[],uv:[],i:[]};batches.set(mat,batch)}
 let j=batch.p.length/3;
 batch.i.push(j,j+1,j+2,j,j+2,j+3);if(mat.map)batch.uv.push(u0,v0,u1,v0,u1,v1,u0,v1)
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
  geom.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
  // Linear RGB fits in normalised 16-bit channels; untextured barriers need no UV stream.
  const tint=new Uint16Array(b.c.length);
  for(let j=0;j<tint.length;j++)tint[j]=Math.round(65535*clamp(b.c[j]));
  geom.setAttribute('color',new T.BufferAttribute(tint,3,true));
  if(b.uv.length)geom.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  geom.setIndex(b.i);if(material.isMeshLambertMaterial||material.isMeshStandardMaterial)geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,material);mesh.matrixAutoUpdate=false;scene.add(mesh);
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
// A tiled drainage map drives the asphalt's roughness and the spread of grazing highlights.
// Both dry and wet conditions share a shader, preventing a shader rebuild at race start.
const rainLevel={value:0};
const drainage=texture(256,256,(g,w,h)=>{
 const data=g.createImageData(w,h);
 let state=987564;
 const noise=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
 const field=new Float32Array(w*h);
 for(let n of [4,8,16,32,64,128]){
  const cells=Float32Array.from({length:n*n},()=>noise()-.5)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const sx=x*n/w,sy=y*n/h,i=sx|0,j=sy|0,a=(i+1)%n,b=(j+1)%n;
   let u=sx-i,v=sy-j;u=u*u*(3-2*u);v=v*v*(3-2*v);
   field[y*w+x]+=mix(mix(cells[j*n+i],cells[j*n+a],u),mix(cells[b*n+i],cells[b*n+a],u),v)*(1.9/Math.sqrt(n))
  }
 }
 for(let i=0;i<w*h;i++){
  data.data[4*i]=255*(.32+.68*noise())
  data.data[4*i+1]=255*clamp(.55+field[i]*.95+.1*(noise()-.5))
  data.data[4*i+2]=255*noise()
  data.data[4*i+3]=255
 }
 g.putImageData(data,0,0)
});
drainage.colorSpace=T.NoColorSpace;drainage.anisotropy=1;
tarmac.onBeforeCompile=shader=>{
 shader.uniforms.qWet=rainLevel
 shader.uniforms.qPools={value:drainage}
 shader.fragmentShader='uniform float qWet; uniform sampler2D qPools;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  vec3 pores = texture2D(qPools,vMapUv).rgb;
  float flood = smoothstep(0.39,0.81,pores.g);
  float water = qWet * (0.4+0.6*flood);
  float across = abs(2.0*vMapUv.x-1.0);
  float rim = smoothstep(0.50,1.0,across);
  float grain = (pores.r-0.66)*0.17;
  roughnessFactor = clamp(mix(0.80-grain,0.43-0.30*flood+grain,qWet),0.09,0.92);
  diffuseColor.rgb *= (1.0-0.15*rim-0.56*water+0.14*(pores.g-0.54));
 `).replace('#include <opaque_fragment>',`
  ${night?'':(alpine||!course)?`
  float canopyMask = texture2D(qPools,vec2(vMapUv.x*.41+vMapUv.y*.08,vMapUv.y*.127)).g;
  float dapples = smoothstep(.48,.70,canopyMask+pores.r*.21+.12*across);
  float windward = smoothstep(.02,.65,vMapUv.x+.19*pores.g);
  float district = smoothstep(.03,.095,vMapUv.y/165.0)*(1.0-smoothstep(.91,.98,vMapUv.y/165.0));
  outgoingLight *= mix(vec3(1.),vec3(.56,.64,.72),district*dapples*windward*(1.0-qWet)*${alpine?'0.79':'0.34'});
  `:''}
  float roadGlance = pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.0);
  float sheen = roadGlance * (0.06+0.88*water) * (0.70+0.50*pores.r);
  float tEdge = across + (pores.g-0.5)*0.1 + grain;
  vec3 trackHue = ${night?'mix(vec3(0.59,0.06,0.13),vec3(0.03,0.28,0.68),step(0.5,vMapUv.x))':'vec3(0.13,0.18,0.24)'};
  outgoingLight += sheen * trackHue * (0.09+0.45*smoothstep(0.36,1.1,tEdge));
  ${night?`
   float along = vMapUv.y * ${(length/(165*38)).toFixed(6)};
   float wave = abs(fract(along + .025*pores.b)-.5);
   float glow = 1.0-smoothstep(.02,.5,wave);
   float pulse = smoothstep(.25,.89,tEdge)*(1.0-smoothstep(.85,1.09,tEdge));
   outgoingLight += (.025+sheen*0.34) * pulse * glow * vec3(.42,.78,1.0);
  `:''}
  #include <opaque_fragment>
 `)
};
const dryFog=scene.fog.clone(),skyLight=hemi.color.clone(),groundLight=hemi.groundColor.clone(),sunLight=sun.color.clone(),sunPower=sun.intensity;
const reduceRain=matchMedia('(prefers-reduced-motion: reduce)').matches;
let storm=null,wet=null,dryEnv=null;
function makeStorm(){
 const sheet=texture(1024,512,(g,w,h)=>{
  const sky0=sky.image;
  g.drawImage(sky0,0,0,w,h);
  const im=g.getImageData(0,0,w,h),p=im.data,src=drainage.image.getContext('2d').getImageData(0,0,256,256).data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=x/w,v=y/h,i=(y*w+x)*4,lum=p[i]*.25+p[i+1]*.6+p[i+2]*.15;
   let j=((((y*1.26)|0)&255)*256+((x>>1)&255))*4;
   let cloud=(src[j+1]-116)*.24, horizon=clamp((v-.38)*7.8), a=(.48+.48*horizon);
   const b=clamp((.51-v)*23)*clamp((v-.25)*7);
   let r=(lum*.33+29+76*a+cloud*b)*(.72+.28*a);
   if(night)r=(lum*.44+15+60*a+cloud*b)*.56;
   p[i]=r*.81;p[i+1]=r*.96;p[i+2]=r*(night?1.39:1.1);
  }
  g.putImageData(im,0,0);
 },false);
 sheet.mapping=T.EquirectangularReflectionMapping;
 const env=texture(512,256,(g,w,h)=>g.drawImage(sheet.image,0,0,w,h),false);
 env.mapping=T.EquirectangularReflectionMapping;
 // Single transparent draw. Drops fall in world space and wrap around the moving camera.
 const count=reduceRain?0:1120,geom=new T.BufferGeometry();
 const positions=new Float32Array(count*6)
 for(let i=0;i<count;i++){
  const x=rand()*34,y=rand()*16,z=rand()*34
  positions.set([x,y,z,x,y,z],6*i)
 }
 geom.setAttribute('position',new T.BufferAttribute(positions,3))
 const uniforms={clock:{value:0}};
 const shader=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms,
 vertexShader:`
  uniform float clock;
  varying float intensity;
  void main(){
   float tail=mod(float(gl_VertexID),2.0);
   vec3 size=vec3(34.0,16.0,34.0);
   vec3 offset=vec3(2.5,-24.0,0.55)*clock;
   vec3 p=mod(position+offset-cameraPosition+0.5*size,size)-0.5*size;
   float dist=length(p);
   intensity=(1.0-smoothstep(8.0,17.0,dist))*smoothstep(1.2,4.0,dist)*mix(0.88,0.19,tail);
   p += tail*vec3(-0.062,0.62,-0.018);
   gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.0);
  }`,
 fragmentShader:`
  varying float intensity;
  void main(){gl_FragColor=vec4(0.82,0.92,1.0,intensity*0.52);}
 `});
 const drops=new T.LineSegments(geom,shader)
 drops.frustumCulled=false;drops.renderOrder=4;scene.add(drops);
 return {sheet,env,drops,uniforms}
}
function updateWeather(dt){
 const on=window.Q9?.weather==='rain'&&!window.qOnline9
 if(wet!==on){
  if(!dryEnv)dryEnv=scene.environment
  wet=on;
  if(on&&!storm)storm=makeStorm();
  if(storm)storm.drops.visible=on&&!reduceRain;
  rainLevel.value=on?1:0
  scene.background=on?storm.sheet:sky
  scene.environment=on?storm.env:dryEnv
  scene.fog.color.copy(dryFog.color);scene.fog.density=dryFog.density
  hemi.color.copy(skyLight);hemi.groundColor.copy(groundLight)
  sun.color.copy(sunLight);sun.intensity=sunPower
  if(on){
   scene.fog.color.setHex(night?0x283653:0x9db2c6);scene.fog.density=night?.00255:.0038;
   hemi.color.setHex(night?0x889fcc:0xbacedc);hemi.groundColor.setHex(night?0x536398:0x85929d);
   sun.color.setHex(0xd9ebff);sun.intensity=night?1.16:1.38
  }
  water.material.color.setHex(on?(desert?0x895040:alpine?0x3b5341:0x8099aa):(desert?0xad5735:alpine?0x425c39:white))
 }
 if(on)storm.uniforms.clock.value+=dt
}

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
// Tile a single mineral texture across the close shelves. Keep its seed separate from course placement.
const strata=night?base:base.clone();
if(!night)strata.map=texture(384,384,(ctx,w,h)=>{
 let state=23571;
 function r(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296}
 const field=new Float32Array(w*h);
 for(const [nx,ny,gain] of [[9,5,50],[13,43,38],[48,15,26],[66,90,25],[137,210,32]]){
  const grid=Float32Array.from({length:nx*ny},r)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const u=(1+x/w+.023*Math.sin(TAU*y/h))*nx,v=(1+y/h+.025*Math.sin(TAU*x/w)+.01*Math.sin(6*TAU*x/w))*ny
   const a=Math.floor(u),b=Math.floor(v),i=a%nx,j=(a+1)%nx,k=b%ny*nx,l=(b+1)%ny*nx
   field[x+w*y]+=gain*mix(mix(grid[k+i],grid[k+j],u-a),mix(grid[l+i],grid[l+j],u-a),v-b)
  }
 }
 let im=ctx.createImageData(w,h)
 for(let i=0;i<w*h;i++){
  let brightness=87+field[i]*1.47+r()*26
  im.data.set([brightness,brightness,brightness,255],4*i)
 }
 ctx.putImageData(im,0,0)
});
function ledge(a,b,i,fraction){
 let p=a.clone().lerp(b,fraction+.047*Math.sin(i*1.37));
 if(b.y>a.y+1)p.addScaledVector(frames[i*4%N].right,2.1*Math.sin(i*2.1+fraction*4)+1.5);
 return p
}
const outer=[],inner=[];
for(let i=0;i<N;i+=4){
 let f=frames[i],s=i*step, hill=night?0:course?clamp(Math.min(s-145,length-150-s)/95)*(.82+.39*Math.sin(s*.014)+.17*Math.sin(s*.04)):clamp(Math.min(s-740,2110-s)/160);
 let a=at(f,-34,-.25-14.75*drop(s)),b=at(f,-41-rand()*9,(rand()*.7+.69)*hill*22-5-20*drop(s)),c=at(f,-58-rand()*9,hill*(30+rand()*18)-53),d=at(f,-78,hill*13-55);
 outer.push([a,b,c,d]);inner.push(at(f,34,-.25))
}
for(let i=0;i<outer.length;i++){
 let [a,b,c,d]=outer[i],[A,B,F,D]=outer[(i+1)%outer.length];
 if(desert){
  let u=a,v=A,t0=0;
  for(const [t,c0] of [[.19,0x9a3d24],[.28,0xdf8653],[.61,choose(rock)],[.67,0x823424],[.85,0xcc6540],[1,0xf1a16c]]){
   function erosion(k){
    return t+Math.sin(pi*t)*(.067*Math.cos(k*1.05)+.055*Math.sin(k*.26+t*6)+.022*Math.cos(k*2.13+t*8))
   }
   const x=a.clone().lerp(b,erosion(i)),y=A.clone().lerp(B,erosion((i+1)%outer.length));
   quad(strata,u,v,y,x,c0,i/4,t0,(i+1)/4,t);u=x;v=y;t0=t;
  }
 }else{
  let u=a,v=A,t0=0;
  const tint=choose(rock);
  for(const t of [.38,.79,1]){
   const x=t===1?b:ledge(a,b,i,t),y=t===1?B:ledge(A,B,i+1,t)
   quad(strata,u,v,y,x,tint,i/4,t0,(i+1)/4,t);u=x;v=y;t0=t
  }
 }
 quad(strata,b,B,F,c,choose(rock),i/4,1,(i+1)/4,2);quad(base,c,F,D,d,choose(rock));
}
for(let [a,b,c] of T.ShapeUtils.triangulateShape(inner.map(v=>new T.Vector2(v.x,v.z)),[])){
 quad(flat,inner[a],inner[b],inner[c],inner[c],desert?0xbd6a46:night?0x1c293d:0x69713b)
}
// The coastal range occupies only one half of the horizon so that the sea remains visible.
// Multiscale periodic ridgelines. Different peak spacing and snow lines in each range.
function ridge(u,n,layer){
 function sampleAt(k){
  let a=Math.sin(((k%n)+37*layer+13)*92.43)*23975.131
  return a-Math.floor(a)
 }
 const v=u*n,k=Math.floor(v),r=v-k
 return mix(sampleAt(k),sampleAt(k+1),r*.76+.24*r*r*(3-2*r))
}
const mountainRock=night?null:textured(strata.map);
for(let layer=0;layer<3;layer++){
 let last=null;
 for(let i=0;i<=518;i++){
  let angle=TAU*i/518,rad=830+layer*253+rand()*34;
  let height=42+Math.pow(Math.max(0,Math.cos(angle-.32)),1.5)*165+38*Math.sin(angle*6+.3*layer)+21*Math.sin(angle*17+layer)+rand()*16+layer*46+9*Math.sin(angle*55+layer);
  height*=.12+.88*clamp((Math.cos(angle-.07)+.85)*1.36);
  const u=i/518,crags=ridge(u,11+layer*3,layer)*.5+ridge(u,31+layer*5,layer)*.3+ridge(u,62+layer,layer)*.14+ridge(u,149,layer)*.06
  if(alpine)height=24+layer*46+Math.pow(crags,1.9)*465+rand()*22+27*Math.sin(angle*8+layer*2);
  else if(!course)height*=.42+1.06*crags;
  rad+=124*(crags-.5);
  if(desert){
   const valley=clamp((ridge(u,8+layer,layer)-.18)*1.66);
   height=16+layer*23+(26+Math.floor(crags*9)*26)*(.15+.85*valley)+rand()*7;
  }
  if(night)height*=.3;
  if(course)rad+=120;
  const a=V(310+rad*Math.cos(angle),Math.max(1,height),rad*Math.sin(angle)),b=V(310+(rad-117)*Math.cos(angle),-4,(rad-117)*Math.sin(angle));
  const peak=alpine?a.clone().lerp(b,Math.max(0,(height-138)/Math.max(1,height)*.51+.06*Math.cos(74*angle)+.045*Math.sin(133*angle))):null;
  const spur=night?null:a.clone().lerp(b,.54+.11*Math.cos(34*angle)+.09*Math.sin(angle*13));
  if(!night&&!alpine){
   const shelf=48+35*Math.cos(angle*13+layer*2)+26*Math.cos(angle*58);
   spur.x-=shelf*Math.cos(angle-.55);spur.z-=shelf*Math.sin(angle-.55);
  }
  if(alpine){
   const snowDepth=Math.min(1,Math.max(0,(height-138)/70))*(44+28*Math.sin(angle*12)+19*Math.sin(angle*39));
   peak.x-=snowDepth*Math.cos(angle+.78);peak.z-=snowDepth*Math.sin(angle+.78)
   const offset=75+53*Math.sin(9*angle)+9*Math.cos(56*angle);
   spur.x-=offset*Math.cos(angle+.43);spur.z-=offset*Math.sin(angle+.43)
  }
  if(last&&alpine){
   const stone=(a.y>last[0].y)?choose([0x5c7180,0x6b8895,0x4d677b]):choose([0x9dafb9,0xabb6bb,0x8496a7]);
   quad(flat,b,spur,last[3],last[1],0x334e49,0,0,1,1,0x576569);
   quad(mountainRock,spur,peak,last[2],last[3],0x576569,0,i/6,.69,(i-1)/6,stone);
   quad(mountainRock,peak,a,last[0],last[2],(a.y>last[0].y?0x94adbe:0xe4edec),0,i/10,1,(i-1)/10,(a.y>last[0].y?0xceecf5:0xffffff));
  }else if(last&&!night){
   const sunny=(a.y-last[0].y)*Math.cos(angle+.69)<0;
   const stone=desert?(sunny?0xe68c58:0xa74b35):choose(sunny?[0xa99280,0xa89b8c,0xa29181]:[0x676473,0x546373,0x63717c]);
   const foot=desert?0x743638:0x425454;
   quad(mountainRock,b,spur,last[3],last[1],foot,0,i/9,.68,(i-1)/9,desert?0xac5740:0x657577);
   quad(mountainRock,spur,a,last[0],last[3],desert?0xac5740:0x657577,.68,i/9,1.23,(i-1)/9,stone);
  }
  else if(last)quad(flat,b,a,last[0],last[1],night?0x1b253c:0x627581,0,0,1,1,choose([0x76777c,0x797582,0x8a8788,0x687676]));
  last=[a,b,peak,spur]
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
// Distinct silhouettes for each district. Geometry is merged into the existing batches.
const steel=0x384859, warm=0xffcfa6, ice=0xcafeff;
const local=(p,angle=0)=>({p,dir:V(Math.sin(angle),0,-Math.cos(angle)),right:V(Math.cos(angle),0,Math.sin(angle))});
function girder(a,b,r,color,mat=base){
 const d=b.clone().sub(a).normalize(),u=d.clone().cross(Math.abs(d.y)>.975?V(0,0,1):V(0,1,0)).normalize().multiplyScalar(r),v=d.clone().cross(u);
 const corners=p=>[u,v,u.clone().negate(),v.clone().negate()].map(k=>k.clone().add(p));
 const l=corners(a),h=corners(b);
 for(let i=0;i<4;i++)quad(mat,l[i],h[i],h[(i+1)%4],l[(i+1)%4],color)
}
function profile(f,levels,segments){
 let previous
 for(const [y,r,col,mat=base,x=0] of levels){
  const points=[]
  for(let k=0;k<=segments;k++){
   let a=TAU*k/segments
   const phase=f.p.x*.19,erosion=desert?.19*Math.cos(a*3+phase)+.09*Math.sin(a*2+phase+y*.05):0
   const radius=r*(1+erosion)
   points.push(at(f,x+radius*Math.cos(a)*(desert?1.43:1),y*(desert?1+.064*Math.sin(a+phase):1),radius*Math.sin(a)))
   if(previous&&k){
    if(desert)quad(strata,previous[k-1],previous[k],points[k],points[k-1],col,(k-1)*3/segments,previous[k].y/49,k*3/segments,points[k].y/49)
    else quad(mat,previous[k-1],previous[k],points[k],points[k-1],col)
   }
  }
  previous=points
 }
}
const softLamp=textured(texture(64,64,g=>{
 let halo=g.createRadialGradient(32,32,0,32,32,32);
 for(let [s,c]of [[0,'#ffffffff'],[.065,'#ffffffee'],[.2,'#ffffff55'],[.54,'#ffffff11'],[1,'#ffffff00']])halo.addColorStop(s,c)
 g.fillStyle=halo;g.fillRect(0,0,64,64)
}),{transparent:true,depthWrite:false,blending:T.AdditiveBlending});
function lamp(f,x,y,z,r,c){
 quad(softLamp,at(f,x-r,y-r,z),at(f,x+r,y-r,z),at(f,x+r,y+r,z),at(f,x-r,y+r,z),c)
}
const accent=alpine?0x16ac85:night?0x69dfff:desert?0xffaa42:0xff5536;
for(let s of gates){
 const f=sample(s)
 box(f,0,6.28,-.68,20.95,.085,.08,night?ice:accent,flat)
 for(let side of [-1,1]){
  box(f,side*10.15,4.8,-.702,.19,2.6,.06,accent,flat)
  if(night)lamp(f,side*9.9,6.24,-.86,2.15,ice)
 }
}
for(let s=-110;s<125;s+=14){
 const f=sample(s)
 box(f,10,10.56,0,.25,.18,11.8,night?ice:warm,flat)
 if(night)lamp(f,9.8,10.46,0,2.4,ice)
}
if(!course){
 // Windward viaduct — the cable fans are held outside the racing surface.
 const station=196,f=sample(station),h=54
 for(let side of [-1,1]){
  const x=side*14
  box(f,x,h/2-14,0,2.4,h+28,4.8,0xe1ded1)
  box(f,x,h-.46,0,2.59,.92,5,0xda412e)
  box(f,x,h*.5,-2.46,.63,h-.9,.16,0xd34832)
  for(let j=0;j<7;j++)for(let k of [-1,1]){
   const foot=sample(station+k*(23+12*j))
   girder(at(f,x,22+j*4.85,k*2),at(foot,x,.2),.115,0xdeeeee)
  }
  box(f,x,h+1.25,0,.19,2.5,.19,steel)
  lamp(f,x,h+2.6,-.2,1.9,0xff5531)
 }
 box(f,0,31.4,0,27,2.18,4.3,0xd2d3ce)
 box(f,0,31.55,-2.2,27,.5,.13,0xe2452e)
 // A coastal marker made from the same extruded cross-sections as the scenery.
 for(let [x,z,ang] of [[-117,-395,.45],[-132,260,2.57]]){
  const f=local(V(x,0,z),ang)
  profile(f,[[0,61],[9,39,0x756453],[13,22,0x615547],[16,10,0xb7aa8a],[16,6,0x626856],[25,5.2,0xf1e7df],[31,4.85,0xce4521],[41,4.2,0xf9efdc],[47,3.8,0xba3728],[54,3.42,0xf5ede7],[55,5.1,steel],[56.3,5.1,steel],[56.5,3.2,0xc9392b],[61.2,3.2,0xffe5a9,flat],[61.4,4.2,steel],[64,0,0xd33428]],12)
  lamp(f,0,59,-3.32,9,0xffd59b)
 }
}else if(alpine){
 // Lift cables cross the circuit in two places. Cars remain clear of the sight line.
 for(let station of [272,1730]){
  const f=sample(station),h=31
  for(let x of [-39,39]){
   box(f,x,16,0,.95,60,.95,steel)
   box(f,x,46,0,1.54,.78,9,0x354a52)
  }
  for(const j of [-1,1]){
   const z=3.6*j, cable=x=>h+.00986*x*x
   for(let k=-39;k<39;k+=3)girder(at(f,k,cable(k),z),at(f,k+3,cable(k+3),z),.069,steel)
   for(let k=-29+j*7;k<39;k+=25){
    const y=cable(k)
    box(f,k,y-1.05,z,.1,2.3,.1,steel)
    box(f,k,y-2.26,z,3.28,.38,2.15,0xf7ece3)
    box(f,k,y-3.11,z,3.1,1.35,2.08,0x213e55)
    box(f,k,y-4.09,z,3.25,.87,2.14,j>0?0xd73d2b:0xd69b22)
    box(f,k,y-4.58,z,2.95,.12,1.92,steel)
   }
  }
 }
 // Small staggered timber snow fences on the outside of the bends.
 for(let [start,end,side] of bends){
  for(let s=start;s<end;s+=5){
   const a=sample(s),b=sample(s+5),x=side*14.5
   box(a,x,1.1,0,.22,2.4,.22,0x493c32)
   for(let h=1;h<=2.4;h+=.46)band(a,b,x,h,x,h+.33,0x836249,base)
  }
 }
}else if(night){
 // Working harbour silhouette. Narrow amber and cyan lights trace the steel trusses.
 for(let j=0;j<5;j++){
  const f=local(V(-79-j*4,0,206-j*153),-.38+j*.12)
  box(f,0,1.2,0,45,3.1,67,steel)
  for(let side of [-1,1]){
   for(let z of [-8,8]){
    girder(at(f,side*10,2,z),at(f,side*6,39,z),1.33,0xb54b36)
    girder(at(f,side*6,39,z),at(f,side*5.6,66,z),.94,0xd15d37)
    girder(at(f,side*5.6,66,z),at(f,side*38,41,z),.27,0x9ca8b6)
    girder(at(f,side*10,2,z),at(f,-side*6,39,z),.38,0x84746e)
   }
   box(f,0,40,side*8,82,2.8,2.2,0xbd5b3d)
   box(f,0,40.8,side*8,82,.18,2.37,warm,flat)
   box(f,side*5.6,66,0,2,1.9,18,0xc36345)
   lamp(f,side*5.6,67,-8.1,4.7,0xff361c)
  }
  const x=12+j*3
  for(let dx of [-2.8,2.8])girder(at(f,x+dx,39,0),at(f,x+dx,30,0),.078,0x8597a8)
  box(f,x,28,0,8,4,4.3,j%2?0x17509b:0xc56f22)
  box(f,0,43,0,10,4.5,10,0x436586)
  box(f,0,43,0,10.5,1.9,10.5,ice,flat)
  lamp(f,0,43,-5.3,7,ice)
 }
 for(let j=0;j<N;j+=7){
  let f=frames[j]
  for(let x of [-1,1]){
   box(f,x*10.5,1.14,0,.14,.23,.18,x<0?0xff8f92:0x94eeff,flat)
   lamp(f,x*10.45,1.14,-.14,.92,x<0?0xff4f85:0x56ceff)
  }
 }
}else{
 // Wind-eroded sandstone mesas, stepped strata at varying widths.
 for(let j=0;j<54;j++){
  let a=TAU*(j+.33*Math.sin(j*11.33))/54,r=597+47*Math.cos(3*a)+Math.sin(9*a)*14+43*Math.sin(j*4.81);
  const f=local(V(349+r*Math.cos(a),0,-11+r*Math.sin(a)),a),h=63+Math.sin(a*7)*33+19*Math.cos(a*13),w=21+22*(.5+.5*Math.cos(a*17))
  if(ring.some(p=>p.distanceToSquared(f.p)<(2.3*w+26)**2))continue
  let t=Math.sin(a*19)*w*.42
  const shape=Math.sin(j*42.43);
  if(shape>.51){
   profile(f,[[0,w*1.8],[h*.18,w*.84,0xa95236],[h*.53,w*.38,0xd8814b,base,t],[h*.88,w*.19,0x8e4032,base,t],[h*1.14,w*.09,0xc46638,base,t],[h*1.17,0,0xffb363,base,t]],8)
  }else if(shape<-.45){
   profile(f,[[0,w*1.95],[h*.3,w*1.04,0x984535],[h*.32,w*1.02,0xd4864d],[h*.42,w*.91,0xb6543b],[h*.54,w*.86,0x824035],[h*.59,w*.86,0xe59457],[h*.62,0,0xf3af6a]],11)
  }else profile(f,[[0,w*1.9],[h*.25,w*1.17,0x9c4c32],[h*.4,w*.88,0xbb683e],[h*.43,w*.82,0x843423],[h*.49,w*.79,0xcc7841],[h*.71,w*.69,0x984629,base,t],[h*.76,w*.71,0x723125,base,t],[h*.91,w*(.64+.26*Math.sin(a*17)),0xba592e,base,t],[h*.97,w*(.66+.26*Math.sin(a*17)),0x743529,base,t],[h,w*(.64+.26*Math.sin(a*17)),0xe08041,base,t],[h,w*.001,0xf2a95a,base,t]],7)
 }
 for(let start of [190,1660,2350]){
  for(let d=0;d<8;d++){
   const a=sample(start+32*d),b=sample(start+32*d+32),x=-15
   box(a,x,5,0,.26,11.3,.26,0x633a27)
   box(a,x,10,0,3.4,.2,.24,0x4a3b36)
   if(d===7)continue
   for(let q of [-1.25,1.25]){
    const mid=at(a,x+q,10.2).lerp(at(b,x+q,10.2),.5);mid.y-=.84;
    girder(at(a,x+q,10.2),mid,.041,steel);girder(mid,at(b,x+q,10.2),.041,steel)
   }
  }
 }
}
// Rubber deposits follow the apexes. Broken center marks are restricted to the pit straight.
const rubber=textured(texture(64,64,(g,w,h)=>{
 const gr=g.createLinearGradient(0,0,w,0)
 for(const [v,a] of [[0,0],[.08,.25],[.23,.37],[.31,.28],[.8,.41],[1,0]])gr.addColorStop(v,'rgba(15,17,21,'+a+')')
 g.fillStyle=gr;g.fillRect(0,0,w,h);
}),{transparent:true,depthWrite:false,opacity:.46});
for(const [a,b,side] of course?bends:[[288,480,-1],[940,1160,-1],[1445,1560,1],[1780,1980,-1],[2370,2500,-1]]){
 const enter=a-48,exit=b+18
 for(let k=0;k<3;k++)for(let s=enter+k*4;s<exit-k*12;s+=3){
  const lane=t=>side*(3.45-6.53*Math.sin(pi*(t-enter)/(exit-enter)))+(k-1)*.67
  for(let w of [-.84,.84]){
   const f=sample(s),g=sample(s+3),x=lane(s)+w,y=lane(s+3)+w
   quad(rubber,at(f,x-.19,.018),at(f,x+.19,.018),at(g,y+.19,.018),at(g,y-.19,.018))
  }
 }
}
for(let s=7;s<155;s+=7)for(let side of [-1,1]){
 const x=side*6.15
 band(sample(s),sample(s+2.6),x-.045,.012,x+.045,.012,0xe9e8dd)
}
flush()

// Eight silhouettes share one atlas and one draw. Every tree has its own yaw,
// crown size, sun-facing tint and lean, even in the denser alpine stands.
const foliage=textured(texture(1024,768,g=>{
 function line(x,y,X,Y,w,c){
  g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function cluster(x,y,r,ratio,palette){
  for(let t=0;t<4;t++){
   let a=r*(1-t*.15),b=a*ratio
   const X=x-r*.095*t,Y=y-r*.13*t
   g.fillStyle=palette[t];g.beginPath()
   for(let j=0;j<42;j++){
    let angle=j*TAU/42,dist=.68+.41*rand()
    let px=X+Math.cos(angle)*dist*a,py=Y+Math.sin(angle)*dist*b;
    if(j)g.lineTo(px,py);else g.moveTo(px,py)
   }
   g.closePath();g.fill()
   for(let k=0;k<18;k++){
    let angle=rand()*TAU,dist=.5+rand()*.65
    g.fillRect(X+Math.cos(angle)*dist*a,Y+Math.sin(angle)*dist*b,rand()*3+1,rand()*3+1)
   }
  }
 }
 for(let kind=0;kind<8;kind++){
  g.save();g.translate(256*(kind%4),384*(kind>>2));g.beginPath();g.rect(5,6,246,375);g.clip()
  const bark=['#302c22','#5e4936','#a78a63']
  const cool=['#122324','#193635','#295049','#4b6f56']
  const deep=['#0f2826','#28412f','#435831','#71833a']
  const sage=['#1e3033','#374e41','#536f56','#859474']
  const gold=['#3f3526','#796135','#af7931','#dbac53']
  const olive=['#162c27','#3a512e','#667839','#95a14e']
  const palette=[cool,deep,sage,olive,sage,gold,olive,deep][kind]
  const lean=kind===4?-19:kind===6?14:6*rand()-3
  let trunkX=t=>128+lean*t+Math.sin(8*t)*Math.abs(lean)*.18;
  for(let n=0;n<14;n++){
   const t=n/14,x=trunkX(t),X=trunkX(t+1/14),y=384-t*354,Y=y-26
   line(x,y,X,Y,12-10*t,bark[0]);line(x-2,y,X-2,Y,5-4*t,bark[1]);line(x-4+3*t,y,X-4+3*t,Y,1.4,bark[2])
  }
  if(kind<=2){
   // Irregular needle whorls, with long drooping boughs below the crown.
   const rows=[31,24,18][kind]
   for(let j=0;j<rows;j++){
    const t=j/rows,y=28+(1-t)*(kind===2?228:285),x=128+lean*t
    const width=[78,102,65][kind]*Math.pow(1-t,.82)+4
    for(let side of [-1,1]){
     let reach=width*(.52+.56*rand()),baseY=y+rand()*13,drop=reach*(.08+.28*rand())
     line(x,baseY,x+reach*side,baseY+drop,3,bark[0])
     for(let k=0;k<5;k++){
      let u=(k+.25)/5,X=x+reach*u*side,Y=baseY+drop*u,r=5+reach*(.3-.17*u)
      g.fillStyle=palette[k===0?0:1];g.beginPath();g.moveTo(X-r,Y+3)
      for(let n=0;n<=9;n++)g.lineTo(X-r+2*r*(n/9),Y+(rand()-.54)*r*1.7+8)
      g.lineTo(X,Y-r*1.22);g.fill()
      for(let n=0;n<9;n++)line(X,Y-r*.67,X+(rand()-.5)*r*1.98,Y+rand()*r*.8,1.8+rand()*3,palette[side<0?2+(n%2):1+(n%2)])
     }
    }
   }
   line(128+lean,17,128+lean,46,3,palette[2])
  }else if(kind===7){
   // Slim cypress.
   for(let j=0;j<37;j++){
    let u=j/37,r=Math.sin(Math.pow(u,.69)*pi)*34+5
    cluster(128+(rand()-.5)*r*.8,332-u*290,r,.94,deep)
   }
  }else{
   const high=kind===4||kind===6
   const n=high?21:34
   for(let j=0;j<n;j++){
    let u=j/n,angle=j*2.41,large=high?1:.75
    let x=128+lean+Math.cos(angle)*75*large*(1-u*.48),y=(high?147:251)*(1-u)+58+rand()*28
    let t=(310-y)/354
    line(trunkX(t),y+72,x,y,4+rand()*4,bark[1])
    cluster(x,y,22+rand()*24,high?.61:.86,palette)
   }
  }
  g.restore()
 }
},false),{alphaTest:.36})
const shade=textured(texture(128,128,g=>{
 let gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#0b140de0');gr.addColorStop(.43,'#101a14a1');gr.addColorStop(1,'#111d1300');g.fillStyle=gr;g.fillRect(0,0,128,128)
}),{transparent:true,depthWrite:false});
for(let side of [-1,1])for(let i=0;i<(alpine?980:desert?255:night?200:625);i++){
 let s=rand()*length;
 if(side===1&&(s<197||s>length-128||Math.abs(s-1300)<36||Math.abs(s-2092)<62))continue;
 if(course&&side<0&&(s<(alpine?28:170)||s>length-180||night))continue;
 if(side<0&&!alpine&&coast(s)&&((s>length-160||s<742)||rand()<.96))continue;
 const biome=Math.sin(s*.019)+.6*Math.sin(s*.053+2.1*side)+.5*Math.sin(s*.011)
 const kind=alpine?choose(biome>.4?[0,0,1,2,1,7]:biome<-.72?[3,4,0,3,2,2,5]:[1,0,3,0,1,2]):desert?choose([4,5,6]):night?choose([3,7,4,7]):choose(biome<0?[4,6,7,1,6]:[4,3,3,7,7,5])
 const f=sample(s),x=side*(15+rand()*17)
 let h=(desert?1.65+rand()*3:alpine?7+rand()*13:4+rand()*10)*(1+.13*biome)
 if(kind>=3&&kind!==7&&alpine)h*=.7
 // Exposed slopes break the canopy. Scrub fills only the valley margins.
 const opening=Math.sin(s*.03+side*1.2)+.58*Math.cos(s*.071);
 if(opening>.78)h*=.47
 if(!night&&opening<.33&&i%3===0){
  const q=at(f,x*.89,-.52),z=desert?1.4:2.7+1.7*Math.cos(s*.067)
  const green=desert?0xdcb583:alpine?0xa8cabc:0xc5c897;
  const start=desert?.25:.5;
  for(const d of [f.right,f.dir]){
   const r=q.clone().addScaledVector(d,-z),l=q.clone().addScaledVector(d,z)
   const rise=V(0,z*(.52+.2*Math.sin(i))+.8,0)
   quad(foliage,r,l,l.clone().add(rise),r.clone().add(rise),green,start,.217,start+.25,.5)
  }
 }
 const p=at(f,x,-.35),w=h*((kind===4||kind===6)?.52:.34)*(.82+.33*rand()),theta=rand()*pi
 const lean=V((rand()-.5)*h*.085, h,(rand()-.5)*h*.085)
 const tint=night?0x7c97b8:desert?0xedbe85:alpine?choose([0xc5e2da,0xb2cbbf,white,0xd7e6c1]):choose([white,0xf7dcc1,0xdde9f7])
 const l=(kind%4)/4,b=(1-(kind>>2))*.5
 for(let a of [theta,theta+pi*.5]){
  const A=p.clone().add(V(w*Math.cos(a),0,w*Math.sin(a))),B=p.clone().multiplyScalar(2).sub(A);
  quad(foliage,A,B,B.clone().add(lean),A.clone().add(lean),tint,l,b,l+.25,b+.5)
 }
 const H=-.038-(Math.abs(x)-15)*.009,R=Math.min(6,h*.34)
 quad(shade,at(f,x-R,H,-R),at(f,x+R,H,-R),at(f,x+R,H,R),at(f,x-R,H,R))
}
flush()
return {length,width,sample,startLights,tower:at(sample(160),24,-.2),map:frames.filter((_,i)=>!(i%4)).map(f=>({x:f.p.x,z:f.p.z})),update(dt,camera,s){seaMap.offset.x+=dt*.009;updateWeather(dt)}}
}
