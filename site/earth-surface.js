/* 地球戦争 | 惑星の地図と地球儀
 * x は一周12、y は北から南へ6。州IDはサーバーと同じ行優先の 0〜71。
 * 領有・建設・移動はサーバー側。描画とタップに同じ州境と経緯度を用いる。
 */
const COLS=12,ROWS=6,COUNT=COLS*ROWS,PI=Math.PI,TWO=2*PI,RAD=PI/ROWS;
const GOLD='#ffd483',MINT='#83efd3',ICE='#83c9ff',IVORY='#fff4d7';
const TONES=['#76b6ff','#ffa367','#63e8e1','#c6deef','#be98ff'];
const FONT='"Noto Sans CJK JP","Hiragino Kaku Gothic ProN",system-ui,sans-serif';
const valid=id=>Number.isInteger(id)&&id>=0&&id<COUNT;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const wrap=x=>x-COLS*Math.floor(x/COLS);
const delta=x=>wrap(x+6)-6;
// 極で発散しないミラー図法。北端〜南端だけを地表とし、余白は選択させない。
const MILLER=RAD*.8;
const merc=y=>Math.asinh(Math.tan((y-3)*MILLER))/MILLER;
const unmerc=v=>3+Math.atan(Math.sinh(v*MILLER))/MILLER;
const LIMIT=merc(ROWS),START=1.31,FIT=START*5.55/COLS;
function mapFrame(w,h,z){
  // 初期は縦横とも画面を覆う。引いたときは一周を越えて同じ州を並べない。
  const first=Math.max(w/5.5,h*1.05/(2*LIMIT)),fit=w/COLS;
  const t=clamp((z-FIT)/(START-FIT),0,1);
  const unit=z>=START?first*z/START:first*t+fit*(1-t);
  const row=z>=START?unit:first*t+Math.min(fit,h/(2*LIMIT))*(1-t);
  return {unit,row,limit:Math.max(0,LIMIT-h/(2*row))};
}
const owner=c=>c?.mine?'home':c?.native?'native':c?.nation?'n:'+c.nation:'';
const components=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
function color(c){
  if(c?.mine)return MINT;
  if(c?.native)return '#e0a27a';
  if(!/^#[0-9a-f]{6}$/i.test(c?.color))return c?.friendly?ICE:'#fe9c87';
  const tint=c.friendly?[102,160,191]:[58,58,58];
  return '#'+components(c.color).map((n,i)=>Math.round(tint[i]+n*(c.friendly?.25:.76)).toString(16).padStart(2,'0')).join('');
}
function random(seed){
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function bitmap(w,h){
  const c=document.createElement('canvas');
  c.width=w;c.height=h;
  return c;
}
function geo(x,y){
  const lon=(x-6)*RAD,lat=(3-y)*RAD,c=Math.cos(lat);
  return {x,y,m:merc(y),a:c*Math.sin(lon),b:Math.sin(lat),c:c*Math.cos(lon)};
}
function geography(bodyID,seed){
  const rng=random((Math.imul(bodyID,57947)^Math.imul(seed|0,7907))>>>0);
  const phases=Array.from({length:8},()=>rng()*TWO),edges=[];
  // 同じ尾根を両方の州で使う。周期的に地形を曲げてから、州境に細い起伏を加える。
  function warp(x,y){
    const a=x+.26*Math.sin(1.78*y+phases[0])+.12*Math.sin(4*RAD*x+1.19*y+phases[1]);
    const b=y+Math.sin(y*RAD)*(.31*Math.sin(a*RAD*2+phases[2])+
      .16*Math.cos(a*RAD*5+phases[3])+.17*Math.sin((a+y)*RAD*3+phases[4]));
    const u=a+.22*Math.cos(2.3*b+RAD*a+phases[5])+.11*Math.sin(3*RAD*a-1.68*b+phases[6]);
    return geo(u,b);
  }
  function ridge(x,y,horizontal,left,right){
    const jitter=new Float32Array(17);
    if(left>=0&&right>=0){
      for(let span=8;span>=1;span/=2)for(let k=span;k<16;k+=2*span){
        const limit=Math.min(k,16-k)*.031;
        jitter[k]=clamp((jitter[k-span]+jitter[k+span])*.5+(rng()-.5)*span*.032,-limit,limit);
      }
    }
    const line=Array.from(jitter,(d,i)=>warp(x+(horizontal?i/16:d),y+(horizontal?d:i/16)));
    if(left>=0&&right>=0)edges.push({left,right,line});
    return line;
  }
  const rows=Array.from({length:ROWS+1},(_,j)=>Array.from({length:COLS},(_,i)=>
    ridge(i,j,true,j?j*COLS+i-COLS:-1,j<ROWS?j*COLS+i:-1)));
  const cols=Array.from({length:ROWS},(_,j)=>Array.from({length:COLS},(_,i)=>
    ridge(i,j,false,j*COLS+(i+COLS-1)%COLS,j*COLS+i)));
  const regions=Array.from({length:COUNT},(_,id)=>{
    const i=id%COLS,j=Math.floor(id/COLS);
    // 日付変更線の左右でも同じ辺を共有する。一州の内部では座標を折り返さない。
    const east=i===COLS-1?cols[j][0].map(p=>geo(p.x+COLS,p.y)):cols[j][i+1];
    const line=rows[j][i].concat(east.slice(1),rows[j+1][i].slice(0,-1).reverse(),cols[j][i].slice(1,-1).reverse());
    const xs=line.map(p=>p.x),ys=line.map(p=>p.y);
    return {id,line,center:warp(i+.5,j+.5),west:Math.min(...xs),east:Math.max(...xs),north:Math.min(...ys),south:Math.max(...ys)};
  });
  function find(x,y){
    if(!Number.isFinite(x)||!(y>=0&&y<=ROWS))return -1;
    if(y===ROWS)y=ROWS-1e-8;
    let near=0,dist=Infinity;
    for(const r of regions){
      const dx=delta(x-r.center.x),px=r.center.x+dx;
      const d=dx*dx+(y-r.center.y)**2;
      if(d<dist){dist=d;near=r.id}
      if(px<r.west||px>r.east||y<r.north||y>r.south)continue;
      let inside=false;
      const line=r.line;
      for(let i=0,j=line.length-1;i<line.length;j=i++){
        const a=line[i],b=line[j];
        if((a.y>y)!==(b.y>y)&&px<(b.x-a.x)*(y-a.y)/(b.y-a.y)+a.x)inside=!inside;
      }
      if(inside)return r.id;
    }
    return near;
  }
  return {regions,edges,find};
}


// 透視投影の交点を逆算する。球の裏側や余白を触っても州は選ばれない。
const DIST=3.85,HALF=1/DIST,FOCAL=Math.sqrt(DIST*DIST-1);
function ray(dx,dy){
  const q=1-dx*dx-dy*dy;
  if(q<0)return null;
  const t=(DIST-Math.sqrt(q))/(1+(1-q)/(FOCAL*FOCAL));
  return [dx*t/FOCAL,dy*t/FOCAL,DIST-t];
}
function camera(w,h,pose,globe){
  const cx=w/2+(globe?pose.ox||0:0),cy=h/2+(pose.oy||0),x=pose.x,z=pose.zoom;
  const {unit,row,limit}=mapFrame(w,h,z);
  const r=Math.min(w,h)*.337*z,f=r*FOCAL,v=clamp(merc(pose.y),-limit,limit);
  const top=cy-(LIMIT+v)*row,bottom=cy+(LIMIT-v)*row;
  const a=(x-6)*RAD,b=(3-pose.y)*RAD;
  const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
  const right=[ca,0,-sa],up=[-sa*sb,cb,-ca*sb],eye=[sa*cb,sb,ca*cb];
  function project(p){
    if(!globe)return {x:cx+delta(p.x-x)*unit,y:cy+(p.m-v)*row,z:1,px:Math.min(unit,row)};
    const depth=p.a*eye[0]+p.b*eye[1]+p.c*eye[2],k=f/(DIST-depth);
    return {x:cx+(p.a*ca-p.c*sa)*k,y:cy-(p.a*up[0]+p.b*cb+p.c*up[2])*k,z:depth-HALF,px:k*RAD};
  }
  function inverse(sx,sy){
    if(!globe){
      if(sy<top||sy>=bottom)return null;
      return {x:wrap(x+(sx-cx)/unit),y:clamp(unmerc(v+(sy-cy)/row),0,ROWS)};
    }
    const hit=ray((sx-cx)/r,(cy-sy)/r);
    if(!hit)return null;
    const [X,Y,Z]=hit;
    const A=X*ca+Y*up[0]+Z*eye[0],B=Y*cb+Z*sb,C=-X*sa+Y*up[2]+Z*eye[2];
    return {x:wrap(6+Math.atan2(A,C)/RAD),y:3-Math.asin(clamp(B,-1,1))/RAD};
  }
  return {w,h,cx,cy,r,f,unit,row,x,v,top:globe?0:top,bottom:globe?h:bottom,globe,right,up,eye,project,inverse};
}
// 同じ点を指先の下に保つ向きを直接解く。極をまたぐ場合は現在に近い解を使う。
function aimGlobe(target,cam,anchor,x,y){
  const hit=ray((x-cam.cx)/cam.r,(cam.cy-y)/cam.r);
  if(!hit)return;
  const [X,Y,Z]=hit,lat=(3-anchor.y)*RAD,s=Math.sin(lat),c=Math.cos(lat);
  const angle=Math.asin(clamp(X/Math.max(1e-6,c),-1,1));
  let best=Infinity,next;
  for(const a of [angle,PI-angle]){
    const lon=wrap(anchor.x-a/RAD),b=Math.atan2(s,c*Math.cos(a))-Math.atan2(Y,Z);
    const row=3-b/RAD,limited=clamp(row,.015,5.985);
    const score=Math.abs(limited-row)*100+Math.abs(delta(lon-target.x))*.5+Math.abs(limited-target.y);
    if(score<best){best=score;next={x:lon,y:limited}}
  }
  Object.assign(target,next);
}
// 日付変更線をまたぐ州の描画と、横長画面での繰り返しに共用。
function copies(cam,ref){
  if(cam.globe)return [0];
  const center=cam.cx+delta(ref-cam.x)*cam.unit,period=COLS*cam.unit;
  const shifts=[center-ref*cam.unit];
  if(center<cam.w-period+2*cam.unit)shifts.push(shifts[0]+period);
  if(center>period-2*cam.unit)shifts.push(shifts[0]-period);
  return shifts;
}

function terrain(im,id,seed){
  const w=2048,h=1024,base=bitmap(w,h),g=base.getContext('2d',{alpha:false});
  g.fillStyle=['#153450','#82402b','#164452','#394659','#49374e'][id]||'#274160';
  g.fillRect(0,0,w,h);
  if(im){
    g.save();
    if(id===4){
      const flipX=seed&1,flipY=seed&2;
      g.translate(flipX?w:0,flipY?h:0);g.scale(flipX?-1:1,flipY?-1:1);
    }
    // 画像の両端を短い範囲で重ね合わせ、経度の継ぎ目をつなぐ。
    const overlap=145,patch=bitmap(overlap,h),p=patch.getContext('2d');
    g.drawImage(im,0,0,w+overlap,h);
    p.drawImage(im,-w,0,w+overlap,h);
    const gradient=p.createLinearGradient(0,0,overlap,0);
    gradient.addColorStop(0,'#000');gradient.addColorStop(1,'#0000');
    p.globalCompositeOperation='destination-in';p.fillStyle=gradient;p.fillRect(0,0,overlap,h);
    g.drawImage(patch,0,0);
    g.restore();
  }
  const veil=g.createLinearGradient(0,0,0,h);
  veil.addColorStop(0,'#031425c9');veil.addColorStop(.12,'#0a1d324d');
  veil.addColorStop(.47,'#07131a19');veil.addColorStop(.85,'#06142140');veil.addColorStop(1,'#050f1bc7');
  g.fillStyle=veil;g.fillRect(0,0,w,h);
  if(id===4){
    const hues=['#b775f5','#6baaf9','#ed7357','#73daca','#d45893'];
    g.fillStyle=hues[Math.abs(seed|0)%hues.length]+'32';g.fillRect(0,0,w,h);
  }
  // 拡大時にも地表に微細な凹凸を残す。
  const grain=bitmap(128,128),o=grain.getContext('2d'),data=o.createImageData(128,128),rnd=random(631+id);
  for(let i=0;i<data.data.length;i+=4){
    const n=rnd()>.5?255:0;
    data.data[i]=data.data[i+1]=data.data[i+2]=n;data.data[i+3]=rnd()*17;
  }
  o.putImageData(data,0,0);g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,w,h);
  return base;
}
function paintTerritories(world,base,mesh,cells,mode){
  const g=world.getContext('2d',{alpha:false}),w=world.width,h=world.height;
  g.setTransform(1,0,0,1,0,0);g.drawImage(base,0,0);
  // 地表の明暗を抑え、どの星でも国境と勢力色が先に読めるようにする。
  g.fillStyle=mode==='ore'?'#05182789':mode==='army'?'#071d2d80':'#112a406d';
  g.fillRect(0,0,w,h);
  for(const region of mesh.regions){
    const c=cells[region.id],ore=mode==='ore'&&c?.rich;
    if(!owner(c)&&!ore)continue;
    g.fillStyle=ore?'#efb654':c.mine?'#38cba6':c.native?'#d7905f':color(c);
    g.globalAlpha=ore?.47:mode==='ore'?.15:c.mine?.54:c.native?.31:c.friendly?.48:.43;
    for(const dx of region.west<0?[0,w]:region.east>COLS?[0,-w]:[0]){
      g.beginPath();
      for(const p of region.line)g.lineTo(p.x*w/COLS+dx,p.y*h/ROWS);
      g.closePath();g.fill();
    }
  }
  g.globalAlpha=1;
}
// 地形・勢力が変わったときだけ投影する。整数の行で一枚に継ぎ、
// カメラを動かすときは見えている部分だけを切り出す。
function projectMap(world,cache){
  const w=world.width,h=Math.round(w*2*LIMIT/COLS);
  const surface=cache?.surface||bitmap(w,h),ctx=surface.getContext('2d',{alpha:false});
  let src=0;
  for(let y=0;y<h;y+=16){
    const end=Math.min(h,y+16),next=end===h?world.height:unmerc((2*end/h-1)*LIMIT)*world.height/ROWS;
    ctx.drawImage(world,0,src,w,next-src,0,y,w,end-y);
    src=next;
  }
  return {surface};
}
function drawMap(g,cam,cache,dpr){
  const {cx,w,x,unit,top,bottom}=cam;
  const image=cache.surface,period=unit*COLS,left=cx-x*unit;
  const y=Math.max(0,top),h=Math.min(cam.h,bottom)-y,sy=image.height/(bottom-top);
  // 1周が画面幅以上なので転写は最大2回。経度の切れ目を同じ物理ピクセルに合わせる。
  for(let a=left>0?left-period:left;a<w;a+=period){
    const dx=Math.max(0,Math.round(a*dpr)/dpr),end=Math.min(w,Math.round((a+period)*dpr)/dpr);
    if(end<=dx)continue;
    const sx=Math.max(0,(dx-a)/period),ex=Math.min(1,(end-a)/period);
    g.drawImage(image,sx*image.width,(y-top)*sy,(ex-sx)*image.width,h*sy,dx,y,end-dx,h);
  }
}

function glow(g,x,y,r,stops){
  const h=g.createRadialGradient(x,y,0,x,y,r);
  for(const [k,c] of stops)h.addColorStop(k,c);
  g.fillStyle=h;g.fillRect(x-r,y-r,r*2,r*2);
}
function sky(w,h,dpr){
  const c=bitmap(Math.round(w*dpr),Math.round(h*dpr)),g=c.getContext('2d');
  const rng=random(1551);
  g.scale(dpr,dpr);g.fillStyle='#030b16';g.fillRect(0,0,w,h);
  glow(g,w*.21,h*.18,w*.86,[[0,'#122d47'],[1,'#0b1d3000']]);
  glow(g,w*.78,h*.94,w*.81,[[0,'#0d2536'],[1,'#14243500']]);
  for(let i=0;i<w*h*.006;i++){
    const x=rng()*w,y=rng()*h,t=rng()**9;
    g.globalAlpha=.11+t*.61;g.fillStyle=i%6?'#b5def8':'#f9dcca';
    const s=.64+t*.93;g.fillRect(x,y,s,s);
    if(t>.94&&i%2)glow(g,x,y,8,[[0,'#ccf0ff'],[.2,'#64adff6b'],[1,'#235dbe00']]);
  }
  return c;
}

const vertex=`
  varying vec3 n, viewPos;
  varying vec2 texUV;
  void main(){
    vec4 p=modelViewMatrix*vec4(position,1.);
    n=normalMatrix*normal; viewPos=p.xyz; texUV=uv;
    gl_Position=projectionMatrix*p;
  }`;
const fragment=`
  varying vec3 n,viewPos;
  varying vec2 texUV;
  uniform sampler2D surface;
  uniform vec3 haze;
  void main(){
    vec3 N=normalize(n),V=normalize(-viewPos);
    float facing=clamp(dot(N,V),0.,1.);
    float l=dot(N,vec3(-.51,.66,.55));
    float light=.291+.53*sqrt(max(0.,l))+.334*smoothstep(-.15,.34,l);
    float rim=pow(1.-facing,3.);
    vec3 mapColor=texture2D(surface,texUV).rgb;
    vec3 c=mapColor*light+rim*(.55*haze+rim*.29)+vec3(.004,.012,.024);
    gl_FragColor=vec4(c,1.);
  }`;
function hardware(node,T,world,tone){
  if(!T?.WebGLRenderer)return;
  const options={alpha:true,antialias:true,powerPreference:'low-power'};
  const context=node.getContext('webgl2',options)||node.getContext('webgl',options);
  if(!context)return;
  const renderer=new T.WebGLRenderer({...options,canvas:node,context});
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(40,1,.1,12);
  const texture=new T.CanvasTexture(world);texture.wrapS=T.RepeatWrapping;
  const mat=new T.ShaderMaterial({uniforms:{surface:{value:texture},haze:{value:new T.Color(tone)}},
    vertexShader:vertex,fragmentShader:fragment});
  const sphere=new T.Mesh(new T.SphereGeometry(1,112,72),mat);
  sphere.rotation.y=-PI/2;scene.add(sphere);
  let previous=-1;
  return {
    paint(cam,ratio,version){
      const w=Math.round(cam.w*ratio),h=Math.round(cam.h*ratio);
      if(w!==node.width||h!==node.height)renderer.setSize(w,h,false);
      if(previous!==version){texture.needsUpdate=true;previous=version}
      eye.fov=360/PI*Math.atan(cam.h/(2*cam.f));
      eye.setViewOffset(cam.w,cam.h,cam.w/2-cam.cx,cam.h/2-cam.cy,cam.w,cam.h);
      eye.up.set(...cam.up);eye.position.set(...cam.eye).multiplyScalar(DIST);eye.lookAt(0,0,0);
      renderer.render(scene,eye);
    },
    destroy(){
      sphere.geometry.dispose();mat.dispose();texture.dispose();renderer.dispose();renderer.forceContextLoss?.();
    }
  };
}
// WebGL が使えない端末でも、球との交点を各画素で求める。操作中は一時的に解像度を落とす。
function software(world,tone){
  const haze=components(tone);
  let raw,version=-1,buffer,frame;
  return function(g,cam,dpr,stamp,moving){
    const {r,cx,cy,right,up,eye}=cam;
    const left=Math.max(0,cx-r),top=Math.max(0,cy-r);
    const width=Math.min(cam.w,cx+r)-left,height=Math.min(cam.h,cy+r)-top;
    if(!(width>0&&height>0))return;
    const scale=Math.min(dpr,(moving?262:695)/Math.max(width,height));
    const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
    if(!buffer||buffer.width!==w||buffer.height!==h){
      buffer=bitmap(w,h);frame=buffer.getContext('2d').createImageData(w,h);
    }
    const out=buffer.getContext('2d'),dest=frame.data;
    const W=world.width,H=world.height;
    if(version!==stamp){raw=world.getContext('2d').getImageData(0,0,W,H).data;version=stamp}
    for(let j=0;j<h;j++){
      const dy=(cy-top-(j+.5)/h*height)/r;
      for(let i=0;i<w;i++){
        const dx=(left-cx+(i+.5)/w*width)/r,q=1-dx*dx-dy*dy;
        if(q<0){dest[4*(j*w+i)+3]=0;continue}
        const d=(DIST-Math.sqrt(q))/(1+(1-q)/(FOCAL*FOCAL));
        const X=dx*d/FOCAL,Y=dy*d/FOCAL,Z=DIST-d;
        const a=X*right[0]+Y*up[0]+Z*eye[0],b=Y*up[1]+Z*eye[1],c=X*right[2]+Y*up[2]+Z*eye[2];
        const offset=moving?0:.5;
        const u=W*(.5+Math.atan2(a,c)/TWO)-offset,v=clamp(H*(.5-Math.asin(clamp(b,-1,1))/PI)-offset,0,H-1);
        const ix=Math.floor(u),px=ix<0?W-1:ix===W?0:ix,py=v|0,src=4*(px+py*W),k=4*(j*w+i);
        const l=-.51*X+.66*Y+.55*Z,day=clamp((l+.15)/.49,0,1);
        const light=.291+.53*Math.sqrt(Math.max(0,l))+.334*day*day*(3-2*day);
        const limb=1-Math.sqrt(q/(1+(1-q)/(FOCAL*FOCAL))),rim=limb*limb*limb;
        const next=px===W-1?src-4*px:src+4,row=py===H-1?0:W*4;
        const fx=u-ix,fy=v-py;
        for(let n=0;n<3;n++){
          const val=moving?raw[src+n]:
            (raw[src+n]*(1-fx)+raw[next+n]*fx)*(1-fy)+(raw[src+row+n]*(1-fx)+raw[next+row+n]*fx)*fy;
          dest[k+n]=val*light+rim*(.55*haze[n]+rim*74)+(n+1)*(n+2)*.5;
        }
        dest[k+3]=Math.min(255,q*r*scale*126);
      }
    }
    out.putImageData(frame,0,0);
    g.drawImage(buffer,left,top,width,height);
  };
}


// 国境・州境は両方の投影で同じ折れ線を使い、球の縁で裏側の線を切る。
function trace(g,cam,line,loop=false){
  if(!cam.globe){
    const ref=line[line.length>>1].x;
    for(const left of copies(cam,ref)){
      const ax=left+ref*cam.unit;
      if(ax< -2*cam.unit||ax>cam.w+2*cam.unit)continue;
      for(let i=0;i<line.length;i++){
        const p=line[i],x=left+p.x*cam.unit,y=cam.cy+(p.m-cam.v)*cam.row;
        if(i)g.lineTo(x,y);else g.moveTo(x,y);
      }
      if(loop)g.closePath();
    }
    return true;
  }
  let prev=cam.project(line[0]),full=prev.z>=0;
  if(full)g.moveTo(prev.x,prev.y);
  for(let i=1;i<line.length+(loop?1:0);i++){
    const cur=cam.project(line[i%line.length]);
    if((cur.z>=0)!==(prev.z>=0)){
      const t=prev.z/(prev.z-cur.z),x=prev.x+(cur.x-prev.x)*t,y=prev.y+(cur.y-prev.y)*t;
      if(cur.z>=0)g.moveTo(x,y);else g.lineTo(x,y);
    }
    if(cur.z>=0)g.lineTo(cur.x,cur.y);else full=false;
    prev=cur;
  }
  return full;
}
function stroke(g,c,w){
  g.strokeStyle=c;g.lineWidth=w;g.stroke();
}
function borders(g,cam,mesh,cells,selected,pressed){
  const states=[],countries=new Map();
  for(const edge of mesh.edges){
    const a=cells[edge.left],b=cells[edge.right];
    if(owner(a)===owner(b)){states.push(edge);continue}
    const major=a?.mine?a:b?.mine?b:a?.friendly?a:b?.friendly?b:a?.nation?a:b;
    const ink=color(major);
    if(!countries.has(ink))countries.set(ink,[]);
    countries.get(ink).push(edge);
  }
  g.lineJoin='round';g.lineCap='round';
  g.beginPath();for(const edge of states)trace(g,cam,edge.line);
  stroke(g,'#03132370',1.85);stroke(g,'#e2eeeeb5',.85);
  for(const [ink,group] of countries){
    g.beginPath();for(const edge of group)trace(g,cam,edge.line);
    const own=ink===MINT;
    stroke(g,'#071522c7',own?4.1:3);stroke(g,ink,own?2.15:1.6);
  }
  for(const id of pressed===selected?[selected]:[selected,pressed]){
    if(!valid(id))continue;
    g.beginPath();
    const complete=trace(g,cam,mesh.regions[id].line,true);
    if(complete){g.fillStyle=id===pressed?'#fff8bd55':'#ffe69d25';g.fill()}
    stroke(g,'#17212cce',5.1);stroke(g,'#ffdb77',2.7);
  }
  if(cam.globe){
    // 遠い側ほど境界線を薄くし、輪郭に線がたまらないようにする。
    const {cx,cy,r}=cam;
    const ramp=g.createRadialGradient(cx,cy,0,cx,cy,r);
    ramp.addColorStop(0,'#fff');ramp.addColorStop(.81,'#fff');ramp.addColorStop(.964,'#ffffffa3');ramp.addColorStop(1,'#fff0');
    g.save();g.fillStyle=ramp;g.globalCompositeOperation='destination-in';g.fillRect(0,0,cam.w,cam.h);g.restore();
  }
}
function shape(g,ink,outline,...points){
  g.beginPath();
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
  g.closePath();g.fillStyle=ink;g.fill();
  if(outline)stroke(g,outline,1);
}
function roundBox(g,x,y,w,h,r){
  g.beginPath();g.moveTo(x+r,y);
  g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);
  g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
}
function homeBase(g){
  // ドーム、太陽光パネル、通信塔。
  glow(g,0,0,22,[[0,'#03121a'],[1,'#04182800']]);
  shape(g,'#203848',MINT,-14,1,-6,-3,13,1,4,8,-8,5);
  shape(g,'#4886bf','#071724',-13,0,-10,-5,-3,-4,-6,1);
  g.beginPath();g.moveTo(-10,0);g.lineTo(-7,-4);stroke(g,'#cce7ee',1);
  g.beginPath();g.arc(1,0,7,PI,TWO);g.lineTo(8,2);g.lineTo(1,4);g.lineTo(-6,2);g.closePath();
  const shell=g.createLinearGradient(-5,-5,5,3);
  shell.addColorStop(0,'#fffdf3');shell.addColorStop(.48,MINT);shell.addColorStop(1,'#286676');
  g.fillStyle=shell;g.fill();stroke(g,'#081628',1.3);
  g.beginPath();g.moveTo(-5,0);g.lineTo(1,2);g.lineTo(8,0);stroke(g,'#0a3442',1.9);
  g.beginPath();g.moveTo(10,2);g.lineTo(10,-10);stroke(g,'#061824',2.4);stroke(g,IVORY,1);
  glow(g,10,-10,5,[[0,'#fff4b5'],[1,'#88ebda00']]);
  g.beginPath();g.arc(10,-10,1.5,0,TWO);g.fillStyle=IVORY;g.fill();
}
function ore(g,rich,level){
  if(rich)glow(g,0,0,16,[[0,'#f6aa43c4'],[1,'#ffb04000']]);
  shape(g,rich?'#b86924':'#196e73','#251918',-6,-2,-1,-9,5,-5,6,3,0,8,-6,3);
  shape(g,rich?'#fff6ba':'#c1fff5',null,-5,-2,-1,-8,1,-3,-1,4);
  shape(g,rich?'#ffbf51':'#76e4d8',null,1,-3,4,-4,4,2,-1,4);
  if(level){
    for(let k=0;k<level;k++){
      const x=(k-(level-1)/2)*5-1.5;
      g.fillStyle='#061421';g.fillRect(x-1,9,5,4);g.fillStyle=MINT;g.fillRect(x,10,3,2);
    }
  }
}
function garrison(g,c,overlay){
  const ink=owner(c)?color(c):'#e6d9ba';
  roundBox(g,-16,-9,32,18,5);g.fillStyle='#071a29ee';g.fill();stroke(g,ink,1.25);
  shape(g,ink,null,-12,-3,-8,-5,-4,-3,-4,1,-8,5,-12,1);
  g.font='800 12px '+FONT;g.fillStyle='#fff7db';g.fillText(String(c?.troops||0),5,.3);
  if(overlay==='army'&&c?.camp){
    for(let j=0;j<c.camp;j++){
      const x=(j-(c.camp-1)/2)*5;
      g.fillStyle='#031525';g.fillRect(x-2,7,5,4);g.fillStyle=ink;g.fillRect(x-1,8,3,2);
    }
  }
}
function condition(g,c,jammed){
  if(c&&c.defense>0&&c.hp!=null&&c.hp<c.defense){
    g.fillStyle='#051727';g.fillRect(-13,-16,26,5);
    const ratio=clamp(c.hp/c.defense,0,1);
    g.fillStyle=ratio>.4?'#ffcc71':'#ff8265';g.fillRect(-12,-15,24*ratio,3);
    if(c.regen>0){g.fillStyle=MINT;g.fillRect(14,-14.25,5,1.5);g.fillRect(15.75,-16,1.5,5)}
  }
  if(jammed){
    g.beginPath();g.arc(12,-8,6,0,TWO);g.fillStyle='#190c16';g.fill();
    g.moveTo(7.8,-3.8);g.lineTo(16.2,-12.2);stroke(g,'#ff8066',1.8);
  }
}
// 国名は同じ世界の地球地図の略称と旗を優先。州の全称は選択時に保つ。
const rosterCache=new WeakMap(),pendingFlags=new WeakMap();
function indexNations(nations){
  if(!nations||typeof nations!=='object')return null;
  if(rosterCache.has(nations))return rosterCache.get(nations);
  const rows=new Map();
  for(const n of Object.values(nations))if(n?.full)rows.set(n.full,n);
  rosterCache.set(nations,rows);
  return rows;
}
function nationText(c){
  if(!owner(c))return '';
  return c.native?'守備隊 CPU':String(c.nation||'自国');
}
function shortName(c,n,limit){
  const full=nationText(c),cpu=c.native||/(^CPU\b|[（(\s]CPU[）)]?$)/i.test(full);
  const name=(n?.name||full).replace(/^(?:CPU\s+)|[（(\s]+CPU[）)]?$/ig,'').trim()||full;
  const chars=Array.from(name);
  return (chars.length>limit?chars.slice(0,limit-2).join('')+'…'+chars.at(-1):name)+(cpu?' CPU':'');
}
function nationFlag(config,n,invalidate){
  if(!n?.flag||!config.flagBitmap)return;
  const im=config.flagBitmap(n.flag);
  if(im?.complete&&im.naturalWidth)return im;
  if(!im||im.complete||!im.addEventListener||!invalidate)return;
  if(!pendingFlags.has(im)){
    const done=()=>{const rerender=pendingFlags.get(im);pendingFlags.delete(im);rerender?.()};
    im.addEventListener('load',done,{once:true});
    im.addEventListener('error',done,{once:true});
  }
  pendingFlags.set(im,invalidate);
}

function marks(g,cam,mesh,cells,body,names,selected,mode,jammed,config={},invalidate){
  const {w,h}=cam,{bottom=0,right=0}=config.insets||{};
  const top=Math.max(0,cam.top||0),end=Math.min(cam.bottom??h,h-bottom),edge=w-right;
  if(edge<40||end-top<30)return;
  const used=[[0,0,103,62],[edge-62,56,edge,262]];
  if(!valid(selected)){
    used.push([w-(body.settled?124:177),0,w,62]);
    if(!body.settled)used.push([w/2-96,h-69,w/2+96,h]);
  }
  const labels=[],centers=[];
  const open=(id,x,y,a,b)=>x>=a+4&&y>=top+b+4&&x<=edge-a-4&&y<=end-b-4&&
    (!cam.globe||Math.hypot(Math.abs(x-cam.cx)+a,Math.abs(y-cam.cy)+b)<cam.r-3)&&
    !centers.some(p=>p.id!==id&&Math.abs(p.x-x)<a+2&&Math.abs(p.y-y)<b+2)&&
    !used.some(t=>t[0]<x+a&&t[2]>x-a&&t[1]<y+b&&t[3]>y-b);
  const reserve=(id,x,y,a,b)=>{
    used.push([x-a-2,y-b-2,x+a+2,y+b+2]);
    labels.push({id,x,y,a,b});
  };
  const dense=mode!=='normal',items=[],roster=indexNations(config.nations);
  const area=Math.min(edge*(end-top),cam.globe?cam.r*cam.r*PI:Infinity);
  g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  for(const region of mesh.regions){
    const id=region.id,c=cells[id],p=cam.project(region.center),active=selected===id;
    const home=body.settled&&id===body.home&&c?.mine;
    if(p.z<=0||p.x<0||p.x>edge||p.y<top||p.y>end)continue;
    centers.push({id,x:p.x,y:p.y});
    if(p.z<(active?.014:.08))continue;
    const score=(active?5000:0)+(home?2400:0)+(c?.mine?800:c?.friendly?360:c?.native?0:c?.nation?190:0)+
      (jammed.has(id)?550:0)+p.z*85-Math.hypot(p.x-edge/2,p.y-(top+end)/2)*.21;
    items.push({...p,id,c,home,active,score,margin:0});
  }
  items.sort((a,b)=>b.score-a.score);
  // 領土表示では国名を優先し、兵数・鉱脈は切り替えたレイヤーで読む。
  for(const item of items){
    const {id,x,y,c,home,active,px}=item;
    const jam=jammed.has(id),hurt=c?.hp!=null&&c.hp<c.defense;
    let icon='';
    if(mode==='army'&&(c?.troops||c?.camp||active||home))icon='army';
    else if(mode==='ore'&&(c?.rich||c?.mineLv))icon='ore';
    else if(home)icon='base';
    const alert=(hurt&&(mode==='army'||active||c?.mine))||(jam&&(mode==='ore'||active||c?.mine));
    if(!icon&&!alert)continue;
    const q=clamp(px/62,.94,1.12)*(item.z<.25?.9:1);
    const wide=(icon==='ore'&&!alert?11:20)*q,tall=(alert?18:13)*q;
    if(!open(id,x,y,wide,tall))continue;
    reserve(id,x,y,wide,tall);item.margin=tall;
    g.save();g.translate(x,y);g.scale(q,q);
    if(icon==='base')homeBase(g);
    else if(icon==='ore')ore(g,c.rich,c.mineLv);
    else if(icon==='army')garrison(g,c,mode);
    if(alert)condition(g,c,jam);
    g.restore();
  }
  // 札をずらす場合も、中心が州境を越えず、周囲の州の中心を塞がない位置だけを採用。
  function slot(item,a,b,nation){
    const d=item.margin?Math.ceil(item.margin+b+5):0;
    const offsets=d?(nation?[-d,d]:[d,-d]):[0,-b-5,b+5];
    const x=clamp(item.x,a+4,edge-a-4);
    if(Math.abs(x-item.x)>Math.min(24,a*.7))return;
    for(const dy of offsets){
      const y=item.y+dy;
      if(!open(item.id,x,y,a,b))continue;
      if(dy||x!==item.x){
        const p=cam.inverse(x,y);
        if(!p||mesh.find(p.x,p.y)!==item.id)continue;
      }
      reserve(item.id,x,y,a,b);return {x,y}
    }
  }
  const province=id=>names?.[id]||'第'+(id+1)+'州';
  const active=items.find(i=>i.active),roots=new Set(),placed=new Set();
  if(active){
    const text=province(active.id);
    g.font='700 13px '+FONT;
    const a=Math.ceil(g.measureText(text).width/2)+8,b=12,at=slot(active,a,b,false);
    if(at){
      const {x,y}=at;
      roundBox(g,x-a,y-b,a*2,b*2,6);g.fillStyle='#112335fa';g.fill();stroke(g,'#ffdc8b',1.2);
      g.fillStyle=GOLD;g.fillText(text,x,y+.3);
      roots.add(text.split('・')[0]);placed.add(active.id);
    }
  }
  const countries=new Set(),capacity=clamp(Math.round(area/(dense?70000:33500)),dense?1:3,dense?3:10);
  for(const item of items){
    const {c,id,px}=item,k=owner(c);
    if(!k||countries.has(k)||countries.size>=capacity)continue;
    if(c.native&&!item.active&&(dense||px<62))continue;
    const n=c.native?null:roster?.get(c.nation);
    const text=shortName(c,n,px<68?6:8);
    const fs=c.mine?13.5:12.5;
    g.font='700 '+fs+'px '+FONT;
    const hasFlag=n?.flag&&config.flagBitmap;
    const fw=hasFlag?19:8,fh=hasFlag?13:8;
    const a=Math.ceil((g.measureText(text).width+fw+19)/2),b=c.mine?13:12;
    const at=slot(item,a,b,true);if(!at)continue;
    const {x,y}=at,ink=color(c);
    roundBox(g,x-a,y-b,a*2,b*2,6);g.fillStyle=c.mine?'#063439fa':'#081d2bf3';g.fill();
    stroke(g,c.mine?MINT:ink+'cd',c.mine?1.4:1);
    const fx=x-a+7,im=nationFlag(config,n,invalidate);
    if(im)g.drawImage(im,fx,y-fh/2,fw,fh);
    else{g.fillStyle=ink;g.beginPath();g.arc(fx+fw/2,y,4,0,TWO);g.fill()}
    g.fillStyle='#fffbed';g.fillText(text,x+(fw+5)/2,y+.3);
    countries.add(k);placed.add(id)
  }
  if(dense)return labels;
  // 同じ語幹が並ぶ地図で省略形を繰り返さない。拡大時は地形まで含めた州名に戻す。
  const visible=new Set(),limit=clamp(Math.floor(area/23000),3,19);
  for(const item of items){
    if(visible.size>=limit)break;
    const {x,y,id,px}=item;
    if(placed.has(id)||item.margin||item.z<.22||px<53)continue;
    const name=province(id),root=name.split('・')[0];
    const fs=clamp(Math.round(px*.147),11.5,13);g.font='600 '+fs+'px '+FONT;
    const text=g.measureText(name).width<=px*.92?name:root;
    if(visible.has(text)||roots.has(text)||px<100&&roots.has(root))continue;
    const a=g.measureText(text).width/2+4,b=fs/2+3;
    if(a>px*.57||!open(id,x,y,a,b))continue;
    g.lineWidth=3.5;g.strokeStyle='#061829c5';g.strokeText(text,x,y);
    g.fillStyle='#f8f5e9e6';g.fillText(text,x,y);
    reserve(id,x,y,a,b);visible.add(text);roots.add(root)
  }
  return labels;
}


export function mountSurface(host,opts){
  const root=document.createElement('div');
  root.style.cssText='position:relative;width:100%;height:100%;overflow:hidden;isolation:isolate;touch-action:none;user-select:none;-webkit-user-select:none;background:#071421';
  function layer(index){
    const c=bitmap(1,1);
    c.style.cssText='position:absolute;inset:0;display:block;width:100%;height:100%;z-index:'+index+';pointer-events:none';
    return c;
  }
  const hud=layer(2),background=layer(0);
  root.append(hud,background);host.appendChild(root);
  hud.style.pointerEvents='auto';hud.style.touchAction='none';hud.style.cursor='grab';
  hud.style.outlineOffset='-3px';hud.style.webkitTapHighlightColor='transparent';hud.tabIndex=0;
  hud.setAttribute('role','slider');hud.setAttribute('aria-valuemin','0');hud.setAttribute('aria-valuemax',String(COUNT));
  const front=hud.getContext('2d'),g=background.getContext('2d');
  const world=bitmap(2048,1024),pointers=new Map();
  const shell=host.closest?.('#eaUI'),motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let config={},body,selected=-1,pressed=-1,mode='normal',globe=false,cells,mesh,jammed;
  let width=0,height=0,dpr=1,cam,pose,transition,gesture,coast,last=0;
  let src,image,pending,base,stars,signature='',meshKey='',paintKey='',version=0,dirty=true,backKey='';
  let glNode,renderer,cpu,sheet,noGL=false,tapLabels=[];
  let stopped=false,visible=true,frame=0,expiry=0;
  const now=()=>config.now?.()??Date.now();
  const blocked=()=>stopped||!visible||document.hidden||shell?.inert;
  const busy=()=>blocked()||host.closest?.('[aria-busy="true"]');
  const reduced=()=>motion?.matches||document.body?.classList.contains('no-motion');
  const initial=()=>valid(selected)?selected:valid(body.home)?body.home:32;
  function invalidate(){
    if(!frame&&!blocked())frame=requestAnimationFrame(draw);
  }
  function pause(){
    if(blocked()){
      pointers.clear();transition=coast=null;pressed=-1;hud.style.cursor='grab';
      clearTimeout(expiry);cancelAnimationFrame(frame);frame=0;
    }else{
      jamStatus();invalidate();
    }
  }
  function jamStatus(){
    clearTimeout(expiry);
    const t=now();
    let next=Infinity;
    jammed=new Set();
    for(const c of cells){
      const until=c?.jamUntil?Date.parse(c.jamUntil):0;
      if(until>t){jammed.add(c.id);next=Math.min(next,until)}
    }
    if(!blocked()&&Number.isFinite(next))expiry=setTimeout(()=>{
      jamStatus();accessible();invalidate();
    },clamp(next-t+40,120,2147483647));
  }
  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return false;
    const ratio=clamp(window.devicePixelRatio||1,1,Math.max(1,Math.min(2.25,Math.sqrt(1450000/(w*h)))));
    if(width!==w||height!==h||dpr!==ratio){
      width=w;height=h;dpr=ratio;
      for(const c of [hud,background]){
        c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);
      }
      const sx=hud.width/w,sy=hud.height/h;
      g.setTransform(sx,0,0,sy,0,0);front.setTransform(sx,0,0,sy,0,0);
      stars?.remove();stars=backKey=null;
    }
    return true;
  }
  function releaseGPU(){
    if(!glNode)return;
    glNode.removeEventListener('webglcontextlost',lost);
    renderer?.destroy();renderer=null;glNode.remove();glNode=null;
  }
  function lost(){
    noGL=true;releaseGPU();backKey=null;invalidate();
  }
  function backdrop(){
    // 星空は視点移動から独立。背景の全ピクセルを毎フレーム転写しない。
    if(!stars){
      stars=sky(width,height,dpr);
      stars.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1';
      root.appendChild(stars);
    }
    g.clearRect(0,0,width,height);
  }
  function drawGlobe(moving){
    const tone=TONES[body.id]||ICE;
    backdrop();
    glow(g,cam.cx,cam.cy,cam.r*1.32,[[0,tone+'00'],[.69,tone+'00'],[.754,tone+'bb'],[.78,tone+'47'],[.88,tone+'12'],[1,tone+'00']]);
    if(!noGL&&!renderer){
      glNode=layer(1);
      try{renderer=hardware(glNode,window.THREE,world,tone)}catch{ /* ソフト描画へ切り替える */ }
      if(renderer){
        glNode.addEventListener('webglcontextlost',lost);root.appendChild(glNode);
      }else lost();
    }
    if(renderer){
      glNode.style.display='block';
      try{renderer.paint(cam,dpr,version);return}catch{lost()}
    }
    if(!cpu)cpu=software(world,tone);
    cpu(g,cam,dpr,version,moving);
  }
  function draw(ms){
    frame=0;
    if(blocked()||!host.isConnected||!resize())return;
    const dt=Math.min(.05,Math.max(0,(ms-last)*.001));last=ms;
    if(transition){
      const {to,from,start,duration}=transition;
      const k=reduced()?1:clamp((ms-start)/duration,0,1),t=k*k*(3-2*k);
      pose.x=wrap(from.x+delta(to.x-from.x)*t);
      pose.y=from.y+(to.y-from.y)*t;pose.zoom=from.zoom*(to.zoom/from.zoom)**t;
      pose.ox=(from.ox||0)*(1-t)+(to.ox||0)*t;
      pose.oy=(from.oy||0)*(1-t)+(to.oy||0)*t;
      if(k===1)transition=null;
    }else if(coast){
      if(reduced())coast=null;
      else{
        const decay=Math.exp(-13*dt),step=(1-decay)/13;
        slide(pose,coast.x*step,coast.y*step);
        coast.x*=decay;coast.y*=decay;
        if(Math.hypot(coast.x,coast.y)<12)coast=null;
      }
    }
    if(!base){base=terrain(image,body.id,config.seed);dirty=true}
    if(dirty){paintTerritories(world,base,mesh,cells,mode);version++;dirty=false}
    cam=camera(width,height,pose,globe);
    const moving=!!(transition||coast||pointers.size&&gesture?.drag);
    const key=[version,globe,pose.x,globe?pose.y:cam.v,pose.zoom,cam.cx,cam.cy,globe&&moving].join('/');
    if(key!==backKey){
      backKey=key;
      if(globe)drawGlobe(moving);
      else{
        if(glNode)glNode.style.display='none';
        if(cam.top>0||cam.bottom<height)backdrop();
        if(sheet?.version!==version){
          sheet=projectMap(world,sheet);sheet.version=version;
        }
        drawMap(g,cam,sheet,background.width/width);
      }
    }
    front.clearRect(0,0,width,height);
    front.save();
    if(!globe&&(cam.top>0||cam.bottom<height)){
      front.beginPath();front.rect(0,cam.top,width,cam.bottom-cam.top);front.clip();
    }
    borders(front,cam,mesh,cells,selected,pressed);
    front.restore();
    tapLabels=marks(front,cam,mesh,cells,body,config.names,selected,mode,jammed,config,invalidate)||[];
    if(transition||coast)invalidate();
  }
  function accessible(){
    const c=cells[selected];
    const place=config.names?.[selected]||'第'+(selected+1)+'州';
    const text=selected<0?'未選択':place+'、'+(nationText(c)||'空き地')+
      (c?.rich?'、鉱脈あり':'')+(c?.troops?'、駐留軍'+c.troops:'')+
      (body.settled&&body.home===selected?'、自国の基地':'')+(jammed.has(selected)?'、妨害中':'');
    hud.setAttribute('aria-label',body.name+'の'+(globe?'地球儀':'地図')+'。矢印キーで州を選択、＋と－で拡大と縮小');
    hud.setAttribute('aria-valuenow',String(selected+1));hud.setAttribute('aria-valuetext',text);
  }
  function select(id){
    if(!valid(id)||busy())return;
    selected=config.selected=id;pressed=-1;
    accessible();invalidate();config.onSelect?.(id);
  }
  function update(next){
    if(stopped)return;
    const oldNations=config.nations,oldInsets=config.insets;
    config={...config,...next};body=config.body;
    const oldSelected=selected,oldGlobe=globe;
    selected=valid(config.selected)?config.selected:-1;
    globe=config.projection==='globe';mode=config.overlay||'normal';
    const seed=body.id===4?Number(config.seed)||0:0,key=body.id+':'+seed;
    const changed=key!==meshKey;
    if(changed){
      meshKey=key;mesh=geography(body.id,seed);
      const p=mesh.regions[initial()].center;
      pose={x:wrap(p.x),y:p.y,zoom:START,ox:0,oy:0};
      cpu=base=null;releaseGPU();
    }
    if(changed||oldGlobe!==globe){
      pointers.clear();coast=transition=null;pressed=-1;hud.style.cursor='grab';
      pose.ox=pose.oy=0;
      pose.zoom=clampZoom(pose.zoom);backKey=cam=null;
    }else if((oldInsets?.bottom||oldInsets?.right)&&!config.insets?.bottom&&!config.insets?.right){
      // シートを閉じるとき、極の外へ逃がした分だけ戻す。通常の視点は維持する。
      const end=transition?.to||pose;
      if(end.ox||end.oy||pose.ox||pose.oy)go({...end,ox:0,oy:0},180);
    }
    if(src!==config.texture||changed){
      src=config.texture;
      if(pending)pending.onload=null;
      image=base=null;
      if(src){
        const im=pending=new Image();im.decoding='async';
        im.onload=()=>{
          if(stopped||pending!==im)return;
          image=im;pending=null;base=null;invalidate();
        };
        im.src=src;
      }
    }
    cells=Array(COUNT);
    for(const c of body.cells||[])if(c&&valid(c.id))cells[c.id]=c;
    jamStatus();
    const style=JSON.stringify([mode,key,cells.map(c=>c&&[c.nation,c.mine,c.friendly,c.native,c.color,mode==='ore'&&c.rich])]);
    if(style!==paintKey){paintKey=style;dirty=true}
    const sig=JSON.stringify([body.id,body.name,body.home,body.settled,body.cells,config.names,...jammed]);
    if(dirty||changed||!base||oldGlobe!==globe||oldSelected!==selected||signature!==sig||
      oldNations!==config.nations||oldInsets!==config.insets){
      signature=sig;accessible();invalidate();
    }
  }


  function clampZoom(n){return clamp(n,FIT,3.65)}
  function go(to,ms){
    if(stopped)return;
    pointers.clear();pressed=-1;coast=null;hud.style.cursor='grab';
    if(reduced()){pose=to;transition=null}
    else transition={from:{...pose},to,duration:ms,start:performance.now()};
    invalidate();
  }
  function focus(id){
    if(!valid(id)||stopped)return;
    const p=mesh.regions[id].center;
    const distance=Math.hypot(delta(p.x-pose.x),p.y-pose.y);
    go({x:wrap(p.x),y:p.y,zoom:pose.zoom},Math.min(535,195+distance*65));
  }
  function ensureVisible(id,insets=config.insets){
    if(!valid(id)||stopped)return;
    const w=host.clientWidth,h=host.clientHeight;
    if(!w||!h)return;
    if(config.insets!==insets){config.insets=insets;invalidate()}
    const from=transition?.to||pose,view=camera(w,h,from,globe);
    const anchor=mesh.regions[id].center,p=view.project(anchor);
    const areaW=Math.max(1,w-(insets?.right||0)),areaH=Math.max(1,h-(insets?.bottom||0));
    const padX=Math.min(56,areaW*.3),padY=Math.min(49,areaH*.27);
    const right=Math.min(areaW*.42,areaW<w||p.y<274?123:56);
    const x=clamp(p.z>0?p.x:view.cx,padX,areaW-right);
    const top=x<157||x>areaW-195?Math.min(81,areaH*.36):padY;
    const y=clamp(p.z>0?p.y:view.cy,top,areaH-padY);
    if(p.z>0&&x===p.x&&y===p.y)return;
    const to={...from,ox:0,oy:0};
    if(globe){
      const center=camera(w,h,to,true);
      const k=Math.min(1,Math.max(0,view.r-17)/Math.max(1,Math.hypot(x-w/2,y-h/2)));
      aimGlobe(to,center,anchor,w/2+(x-w/2)*k,h/2+(y-h/2)*k);
    }else{
      to.x=wrap(anchor.x-(x-view.cx)/view.unit);
      to.y=clamp(unmerc(anchor.m-(y-h/2)/view.row),0,ROWS);
    }
    // 極付近・小さい地球儀でも操作欄の裏に選択州を残さない。倍率は変えない。
    if(areaW<w||areaH<h){
      const pos=camera(w,h,to,globe).project(anchor);
      if(globe&&pos.x>areaW-right+.5)to.ox=areaW-right-pos.x;
      if(pos.y>areaH-padY+.5)to.oy=areaH-padY-pos.y;
      else if(pos.y<top-.5)to.oy=top-pos.y;
    }
    go(to,235);
  }
  function zoom(factor){
    if(!Number.isFinite(factor)||factor<=0||stopped)return;
    const from=transition?.to||pose;
    const inset=config.insets;
    let keep=false;
    if(valid(selected)&&(inset?.bottom||inset?.right)){
      const p=camera(width,height,from,globe).project(mesh.regions[selected].center);
      keep=p.z>0&&p.x>=0&&p.x<width-(inset.right||0)&&p.y>=0&&p.y<height-(inset.bottom||0);
    }
    go({...from,zoom:clampZoom(from.zoom*factor)},180);
    if(keep)ensureVisible(selected,inset);
  }
  function slide(start,dx,dy){
    if(globe){
      const k=Math.min(width,height)*.337*start.zoom*FOCAL/(DIST-1)*RAD;
      pose.x=wrap(start.x-dx/(k*Math.max(.47,Math.sin(start.y*RAD))));
      pose.y=clamp(start.y-dy/k,.015,5.985);
    }else{
      const {unit,row,limit}=mapFrame(width,height,start.zoom);
      const v0=clamp(merc(start.y),-limit,limit)-(start.oy||0)/row;
      const v=clamp(v0-dy/row,Math.min(-limit,v0),Math.max(limit,v0));
      const centered=clamp(v,-limit,limit);
      pose.x=wrap(start.x-dx/unit);
      pose.y=unmerc(centered);
      pose.oy=(centered-v)*row;
    }
  }
  function place(e){
    const rect=hud.getBoundingClientRect();
    return {x:(e.clientX-rect.left)*width/rect.width,y:(e.clientY-rect.top)*height/rect.height};
  }
  function hit(p){
    if(!cam||!Number.isFinite(p.x)||!Number.isFinite(p.y)||p.x<0||p.y<0||
      p.x>=width-(config.insets?.right||0)||p.y>=height-(config.insets?.bottom||0))return -1;
    const point=cam.inverse(p.x,p.y);
    if(!point)return -1;
    for(const label of tapLabels){
      if(Math.abs(p.x-label.x)<=label.a&&Math.abs(p.y-label.y)<=label.b)return label.id;
    }
    return mesh.find(point.x,point.y);
  }
  function anchoredZoom(next,x,y,anchor){
    pose.zoom=clampZoom(next);
    if(!anchor)return;
    if(!globe){
      const {unit,row,limit}=mapFrame(width,height,pose.zoom);
      pose.x=wrap(anchor.x-(x-width/2)/unit);
      pose.y=unmerc(clamp(merc(anchor.y)-(y-height/2-(pose.oy||0))/row,-limit,limit));
    }else{
      const projected=camera(width,height,pose,true);
      aimGlobe(pose,projected,anchor,x,y);
    }
  }
  function begin(drag){
    const [a,b]=pointers.values();
    gesture={from:{...pose},drag,origin:a,last:a,at:performance.now(),vx:0,vy:0};
    if(b){
      gesture.span=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
      gesture.anchor=camera(width,height,pose,globe).inverse((a.x+b.x)/2,(a.y+b.y)/2);
    }
    gesture.startID=pressed=drag?-1:hit(a);
  }
  function down(e){
    if(!cam||busy()||e.button>0)return;
    hud.setPointerCapture?.(e.pointerId);hud.style.cursor='grabbing';
    transition=coast=null;pointers.set(e.pointerId,place(e));begin(pointers.size>1);invalidate();
  }
  function move(e){
    if(!pointers.has(e.pointerId))return;
    const p=place(e);pointers.set(e.pointerId,p);
    const [a,b]=pointers.values();
    if(b){
      const d=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
      anchoredZoom(gesture.from.zoom*d/gesture.span,(a.x+b.x)/2,(a.y+b.y)/2,gesture.anchor);
    }else{
      const dx=p.x-gesture.origin.x,dy=p.y-gesture.origin.y;
      if(!gesture.drag&&dx*dx+dy*dy<25)return;
      gesture.drag=true;pressed=-1;
      const at=performance.now(),dt=Math.max(8,at-gesture.at);
      gesture.vx=.6*gesture.vx+.4*(p.x-gesture.last.x)*1000/dt;
      gesture.vy=.6*gesture.vy+.4*(p.y-gesture.last.y)*1000/dt;
      gesture.last=p;gesture.at=at;
      slide(gesture.from,dx,dy);
    }
    invalidate();
  }
  function up(e){
    if(!pointers.delete(e.pointerId))return;
    if(pointers.size){begin(true);return}
    hud.style.cursor='grab';pressed=-1;
    if(e.type==='pointerup'){
      const p=place(e);
      if(!gesture.drag&&valid(gesture.startID)&&Math.hypot(p.x-gesture.origin.x,p.y-gesture.origin.y)<7)select(hit(p));
      else if(!reduced()&&performance.now()-gesture.at<60){
        const speed=Math.hypot(gesture.vx,gesture.vy),q=Math.min(1,960/speed);
        if(speed>145)coast={x:gesture.vx*q,y:gesture.vy*q};
      }
    }
    invalidate();
  }
  function wheel(e){
    if(!cam||busy())return;
    e.preventDefault();transition=coast=null;
    const p=place(e),factor=Math.exp(-clamp(e.deltaY,-180,180)*.0025);
    anchoredZoom(pose.zoom*factor,p.x,p.y,camera(width,height,pose,globe).inverse(p.x,p.y));
    invalidate();
  }
  function keyboard(e){
    if(busy())return;
    let id=initial();
    if(e.key==='Home')id=0;
    else if(e.key==='End')id=COUNT-1;
    else if(e.key==='ArrowLeft')id+=id%COLS===0?COLS-1:-1;
    else if(e.key==='ArrowRight')id+=id%COLS===COLS-1?1-COLS:1;
    else if(e.key==='ArrowUp')id-=id>=COLS?COLS:0;
    else if(e.key==='ArrowDown')id+=id<COUNT-COLS?COLS:0;
    else if(e.key==='+'||e.key==='='||e.key==='-'){
      e.preventDefault();zoom(e.key==='-'?.8:1.25);return;
    }else if(e.key!=='Enter'&&e.key!==' ')return;
    e.preventDefault();focus(id);select(id);
  }
  hud.addEventListener('pointerdown',down);hud.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(type,up);
  hud.addEventListener('wheel',wheel,{passive:false});hud.addEventListener('keydown',keyboard);
  const resizeObserver=window.ResizeObserver?new window.ResizeObserver(invalidate):null;
  if(resizeObserver)resizeObserver.observe(host);else window.addEventListener('resize',invalidate);
  const observer=window.IntersectionObserver?new window.IntersectionObserver(changes=>{
    visible=changes[changes.length-1].isIntersecting;pause();
  }):null;
  observer?.observe(host);
  const inertObserver=shell&&window.MutationObserver?new window.MutationObserver(pause):null;
  inertObserver?.observe(shell,{attributes:true,attributeFilter:['inert']});
  document.addEventListener('visibilitychange',pause);
  motion?.addEventListener?.('change',invalidate);
  update(opts);
  function destroy(){
    if(stopped)return;
    stopped=true;cancelAnimationFrame(frame);clearTimeout(expiry);pointers.clear();
    observer?.disconnect();inertObserver?.disconnect();resizeObserver?.disconnect();
    if(!resizeObserver)window.removeEventListener('resize',invalidate);
    document.removeEventListener('visibilitychange',pause);motion?.removeEventListener?.('change',invalidate);
    if(pending)pending.onload=null;
    releaseGPU();root.remove();base=image=cpu=stars=sheet=pending=null;
  }
  return {update,focus,zoom,ensureVisible,destroy};
}
