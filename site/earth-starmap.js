/* 地球戦争 | 星図
 * 天体の大きさ・距離は操作のために縮尺を変えてある。航行時間と行先はサーバーのものを使う。
 * WebGL とソフト描画でカメラ・軌道・艦体の三角形・照明とタップ座標を共有する。
 */
const TAU = Math.PI * 2, MINT = '#7fe7d1', GOLD = '#f4c076';
const clamp = (x,a,b) => Math.min(b,Math.max(a,x));
const mul = (a,s) => [a[0]*s,a[1]*s,a[2]*s];
const add = (a,b) => [a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub = (a,b) => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const unit = a => mul(a,1/(Math.sqrt(dot(a,a))||1));
const rgb = n => [n>>16,(n>>8)&255,n&255];
function random(seed){
  return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
function canvas(w,h){
  const c=document.createElement('canvas');
  c.width=w; c.height=h;
  return c;
}

const SUN=unit([-.79,.86,.51]);
const PLANET=[
  {p:[-2.09,-.89,2.68],r:.99, tint:0x409fff, spin:-3.21, color:'#2e78b7'},
  {p:[.62,1.41,-.65],r:.67, tint:0xf48551, spin:-.8, color:'#c06138'},
  {p:[4.22,3.55,-3.25],r:.92, tint:0x46e7ea, spin:-1.2, color:'#10797f'},
  {p:[1.84,-1.59,2.12],r:.338, tint:0xc8d7e4, spin:-1.1, color:'#9197a1'},
  {p:[-2.63,3.09,-2.85],r:.77, tint:0xb792fe, spin:-1.05, color:'#9066ae'}
];
function camera(w,h,yaw,pitch,zoom,focus){
  const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const x=[ca,0,-sa],z=[sa*cp,sp,ca*cp],y=cross(z,x);
  const eye=add(focus,mul(z,10)),f=10*Math.min(w/10,h/8.45)*zoom;
  function project(p){
    const d=sub(p,eye), depth=-dot(d,z),k=f/depth;
    return {x:w/2+k*dot(d,x),y:h/2-k*dot(d,y),k,depth};
  }
  return {x,y,z,eye,focus,w,h,f,yaw,pitch,zoom,project};
}

// 艦首を +X、背を +Y とする。各断面の角を落とし、装甲の稜線を面で出す。
function shipModel(combat){
  const positions=[],normals=[],colors=[];
  const plate=0xc2cfe0, edge=0xe3ebf1, panel=0x92a5be, grey=0x56667e,
    base=0x374862, dark=0x1b2b40, glass=0x183752, black=0x0a1525,
    copper=0xf4a547, hot=0x5cffff, cold=0x00b9e2;
  function face(a,b,c,d,color,glow=false){
    const n=unit(cross(sub(b,a),sub(c,a))),col=rgb(color);
    for(const v of d?[a,b,c,a,c,d]:[a,b,c]){
      positions.push(...v);normals.push(...n);
      colors.push(col[0]/255,col[1]/255,col[2]/255,glow?1:0);
    }
  }
  // 断面 [x, 左右の中心, 半幅, 底面, 天面]。配色は天・肩・側面・底の順。
  function hull(rows,palette,bevel=.36,glow=false){
    let prev;
    const ink=Array.isArray(palette)?palette:[palette];
    for(const [x,z,w,b,t] of rows){
      const dy=(t-b)*bevel/2,dz=w*bevel;
      const ring=[[x,t,z-w+dz],[x,t,z+w-dz],[x,t-dy,z+w],[x,b+dy,z+w],
        [x,b,z+w-dz],[x,b,z-w+dz],[x,b+dy,z-w],[x,t-dy,z-w]];
      if(prev){
        for(let i=0;i<8;i++){
          const j=(i+1)&7;
          face(prev[i],prev[j],ring[j],ring[i],ink[Math.min(i,8-i,ink.length-1)],glow);
        }
      }else cap(-1);
      if(x===rows[rows.length-1][0])cap(1);
      prev=ring;
      function cap(sign){
        const center=[x,(b+t)/2,z];
        for(let i=0;i<8;i++)face(center,ring[i],ring[(i+sign)&7],null,ink[ink.length-1],glow);
      }
    }
  }
  function bar(x,len,z,w,b,t,col,glow){
    hull([[x,z,w,b,t],[x+len,z,w,b,t]],col,.3,glow);
  }
  // 共通の竜骨、楔形のノーズ、船橋。
  hull([[-.89,0,.284,-.192,.111],[-.33,0,.387,-.224,.168],[.16,0,.267,-.186,.13],
    [.64,0,.142,-.112,.06],[1.1,0,.015,-.03,.005]],[grey,base,dark,black,base]);
  hull([[-.23,0,.21,.078,.173],[.21,0,.195,.051,.155],[.45,0,.144,.011,.094],
    [.92,0,.045,-.008,.023],[1.106,0,.008,-.019,-.004]],[edge,plate,panel,grey],.54);
  hull([[-.49,0,.112,.135,.244],[-.1,0,.145,.13,.235],[.196,0,.097,.104,.18]],
    [panel,grey,base,dark]);
  hull([[-.28,0,.099,.198,.246],[-.09,0,.11,.183,.255],[.156,0,.081,.143,.177]],
    [glass,0x275172,dark],.57);
  bar(-.13,.022,0,.106,.213,.255,base);
  bar(1.103,.006,0,.006,-.019,-.005,hot,true);
  for(const s of [-1,1]){
    // 主機とカウル、二段の噴射口。
    const z=s*.222;
    hull([[-.979,z,.146,-.19,.111],[-.65,z,.167,-.21,.158],[-.22,s*.24,.155,-.18,.145]],
      [panel,grey,base,dark],.55);
    bar(-1.01,.047,z,.131,-.176,.102,black);
    for(const y of [-.105,.028]){
      bar(-1.024,.022,z,.089,y-.034,y+.034,cold,true);
      bar(-1.028,.01,z,.075,y-.016,y+.016,hot,true);
    }
    hull([[-1,z,.08,.08,.21],[-.76,z,.091,.093,.246],[-.4,z,.09,.129,.16]],
      [grey,base,dark],.49);
    hull([[-1.004,z,.019,.196,.213],[-.764,z,.019,.236,.249]],cold,.2,true);
    // 舷側の装甲、推進器、識別帯。
    const flank=[[-.84,.441,.084,-.12,.094],[-.615,.46,.194,-.156,.127],
      [-.347,.478,.19,-.138,.148],[.07,.415,.135,-.102,.092],[.149,.36,.068,-.09,.031]];
    hull(flank.map(([x,cz,...v])=>[x,s*cz,...v]),[plate,panel,grey,base,dark],.64);
    hull([[-.877,s*.44,.083,-.096,.065],[-.666,s*.505,.13,-.132,.108],
      [-.54,s*.501,.158,-.133,.108]],[base,dark,black]);
    for(const u of [.46,.6]){
      hull([u,u+.075].map(t=>[-.347+.417*t,s*(.478-.063*t),.193-.055*t,-.139+.036*t,.15-.056*t]),
        [panel,copper,copper,base],.64);
    }
    hull([[-.09,s*.216,.053,-.081,.081],[.177,s*.204,.059,-.075,.064],
      [.577,s*.126,.024,-.063,-.013]],[base,panel,grey,base]);
    hull([[.557,s*.15,.006,-.036,-.024],[.675,s*.121,.004,-.039,-.028]],copper,.2,true);
    hull([[.146,s*.25,.015,-.106,-.061],[.29,s*.211,.018,-.104,-.037],
      [.49,s*.172,.008,-.084,-.046]],[plate,panel,grey]);
    hull([[-.386,s*.129,.02,.182,.213],[-.13,s*.128,.015,.22,.234],
      [.19,s*.084,.011,.154,.177]],[panel,grey,base]);
    bar(-1.017,.02,s*.222,.102,.119,.148,base);
    bar(-1.018,.02,s*.222,.074,.121,.139,dark);
    if(combat){
      // 旋回砲の架台、照準器と二本の砲身。
      hull([[-.46,s*.344,.097,.12,.158],[-.19,s*.332,.119,.118,.171],
        [.063,s*.279,.045,.083,.115]],[edge,plate,grey,base]);
      bar(-.339,.172,s*.342,.075,.155,.181,dark);
      bar(-.326,.145,s*.342,.052,.178,.229,[grey,base,dark]);
      bar(-.26,.053,s*.39,.007,.196,.21,copper,true);
      for(const dz of [-.021,.021]){
        bar(-.19,.186,s*.342+dz,.013,.188,.217,grey);
        bar(-.008,.029,s*.342+dz,.016,.186,.219,dark);
      }
    }else{
      // 輸送型は砲塔の代わりに固定フレームと外付けの貨物庫を積む。
      for(let i=0;i<3;i++){
        const x=-.704+.249*i;
        bar(x,.237,s*.381,.121,.105,.257,[0xe59c50,0xc67331,0x9b5229,base]);
        bar(x+.033,.025,s*.381,.125,.11,.26,dark);
        bar(x+.178,.025,s*.381,.125,.11,.26,dark);
      }
    }
  }
  return {pos:new Float32Array(positions),normal:new Float32Array(normals),color:new Float32Array(colors)};
}


// ソフト描画の船も同じ頂点を透視投影し、深度バッファで隠面を消す。
function hullRaster(size){
  const surface=canvas(size,size),g=surface.getContext('2d');
  const depth=new Float32Array(size*size),img=g.createImageData(size,size);
  return {surface,g,depth,img};
}
function rasterShip(cache,model,ship,cam,px){
  const {surface,g,depth,img}=cache,{pos,normal,color}=model,{axes,s}=ship;
  const w=surface.width,data=img.data;
  const local=v=>axes.map(a=>dot(a,v));
  const X=local(cam.x),Y=local(cam.y),Z=local(cam.z),L=local(SUN);
  const eye=unit(sub(cam.eye,ship.p)),V=local(eye),H=local(unit(add(SUN,eye)));
  const ratio=ship.k*s*px,dx=(ship.x-cam.w/2)/cam.f,dy=(cam.h/2-ship.y)/cam.f;
  for(let j=0;j<3;j++){
    X[j]=(X[j]+Z[j]*dx)*ratio;Y[j]=-(Y[j]+Z[j]*dy)*ratio; Z[j]*=s/ship.depth;
  }
  data.fill(0);depth.fill(0);
  const x=new Float32Array(3),y=new Float32Array(3),z=new Float32Array(3);
  for(let i=0,j=0;i<pos.length;i+=9,j+=12){
    const nx=normal[i],ny=normal[i+1],nz=normal[i+2];
    const facing=nx*V[0]+ny*V[1]+nz*V[2];
    if(facing<-.09)continue;
    for(let a=0;a<3;a++){
      const k=i+a*3,u=pos[k],v=pos[k+1],q=pos[k+2];
      z[a]=1/(1-Z[0]*u-Z[1]*v-Z[2]*q);
      x[a]=w*.5-.5+(X[0]*u+X[1]*v+X[2]*q)*z[a];
      y[a]=w*.5-.5+(Y[0]*u+Y[1]*v+Y[2]*q)*z[a];
    }
    const minX=Math.max(0,Math.ceil(Math.min(x[0],x[1],x[2]))),
          maxX=Math.min(w-1,Math.floor(Math.max(x[0],x[1],x[2]))),
          minY=Math.max(0,Math.ceil(Math.min(y[0],y[1],y[2]))),
          maxY=Math.min(w-1,Math.floor(Math.max(y[0],y[1],y[2])));
    if(maxX<minX||maxY<minY)continue;
    const dx1=x[1]-x[0],dx2=x[2]-x[0],dy1=y[1]-y[0],dy2=y[2]-y[0];
    const area=dy1*dx2-dx1*dy2;
    if(area<=0)continue;
    const nL=nx*L[0]+ny*L[1]+nz*L[2],nH=nx*H[0]+ny*H[1]+nz*H[2];
    const light=color[j+3]?255:126+154*Math.max(0,nL);
    const edge=color[j+3]?0:Math.pow(1-Math.max(0,facing),3)*53+Math.pow(Math.max(0,nH),18)*69;
    const r=color[j]*light+edge*.66,b=color[j+2]*light+edge,green=color[j+1]*light+edge*.9;
    for(let iy=minY;iy<=maxY;iy++){
      for(let ix=minX;ix<=maxX;ix++){
        const u=((iy-y[0])*dx2-(ix-x[0])*dy2)/area,v=((ix-x[0])*dy1-(iy-y[0])*dx1)/area;
        if(u<-.00001||v<-.00001||u+v>1.00001)continue;
        const k=ix+iy*w,zz=z[0]*(1-u-v)+z[1]*u+z[2]*v;
        if(depth[k]>zz)continue;
        depth[k]=zz;data[k*4]=r;data[k*4+1]=green;data[k*4+2]=b;data[k*4+3]=255;
      }
    }
  }
  g.putImageData(img,0,0);
}

function sphereImage(obj,cam,size){
  const {atlas,spin,p,id}=obj;
  const {pixels,width,height}=atlas,tint=rgb(PLANET[id].tint);
  const c=canvas(size,size),g=c.getContext('2d'),img=g.createImageData(size,size);
  const z=unit(sub(cam.eye,p)),x=unit(cross(cam.y,z)),y=cross(z,x);
  const o=img.data,angle=spin/TAU;
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const dx=(2*i+1)/size-1,dy=1-(2*j+1)/size,t=1-dx*dx-dy*dy;
    if(t<0)continue;
    const dz=Math.sqrt(t),nx=x[0]*dx+y[0]*dy+z[0]*dz,ny=x[1]*dx+y[1]*dy+z[1]*dz,nz=x[2]*dx+y[2]*dy+z[2]*dz;
    const u=Math.atan2(nz,-nx)/TAU-angle,v=.5-Math.asin(clamp(ny,-1,1))/Math.PI;
    const fx=(u-Math.floor(u))*width,fy=v*(height-1),u0=fx|0,v0=fy|0;
    const k=4*(u0+v0*width),k2=u0===width-1?k-4*u0:k+4,next=v0<height-1?width*4:0;
    const fu=fx-u0,fv=fy-v0,a=(1-fu)*(1-fv),b=fu*(1-fv),cc=(1-fu)*fv,dd=fu*fv;
    const l=SUN[0]*nx+SUN[1]*ny+SUN[2]*nz,day=clamp(l*2.7+.5,0,1),limb=(1-dz)**3;
    const shade=.173+.35*day+.75*Math.sqrt(Math.max(0,l));
    const rim=limb*(.20+.62*day)+limb*limb*.21;
    const spec=(id===0||id===2)?(.35*255*Math.pow(Math.max(0,2*l*dz-dot(SUN,z)),22)):0;
    const index=(i+j*size)*4;
    for(let n=0;n<3;n++){
      const texel=pixels[k+n]*a+pixels[k2+n]*b+pixels[k+next+n]*cc+pixels[k2+next+n]*dd;
      o[index+n]=texel*shade+tint[n]*rim+spec+(n===2?9:n*3);
    }
    o[index+3]=Math.min(255,t*size*60);
  }
  g.putImageData(img,0,0);
  return c;
}
function software(target,models){
  const g=target.getContext('2d'),maps=[];
  const hulls=new Map();
  return {
    draw(cam,bodies,ships,dpr,moving){
      g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,cam.w,cam.h);
      const active=new Set(ships.map(obj=>obj.flight.id));
      let spun=false;
      for(const id of hulls.keys())if(!active.has(id))hulls.delete(id);
      for(const obj of [...bodies,...ships].sort((a,b)=>b.depth-a.depth)){
        const {x,y,r}=obj;
        if(obj.flight){
          const id=obj.flight.id,view=unit(sub(cam.eye,obj.p));
          let hull=hulls.get(id);
          if(!hull||hull.combat!==obj.combat||Math.abs(r-hull.r)>.4||
             dot(hull.view,view)<.9997||dot(hull.z,cam.z)<.9999||
             dot(hull.axes[0],obj.axes[0])<.9998||dot(hull.axes[2],obj.axes[2])<.9998){
            const scale=clamp(Math.ceil(70/r),2,5);
            const w=Math.min(320,Math.ceil(r*2.4*scale/32)*32);
            if(!hull||hull.surface.width<w)hull=hullRaster(w);
            Object.assign(hull,{scale,r,combat:obj.combat,view,z:cam.z,axes:obj.axes});
            hulls.set(id,hull);
            rasterShip(hull,models[+obj.combat],obj,cam,scale);
          }
          const size=hull.surface.width/hull.scale;
          g.drawImage(hull.surface,x-size/2,y-size/2,size,size);
        }else{
          const {id,atlas,spin,p}=obj;
          const angle=spin-Math.atan2(cam.eye[0]-p[0],cam.eye[2]-p[2]);
          const size=clamp(Math.ceil(r*2*(moving?Math.min(dpr,1.25):dpr)),44,moving?190:320);
          let map=maps[id];
          // 視点が止まっている間の自転用の再計算は1フレームに1天体ずつ分散。
          const rebuild=!map||map.atlas!==atlas||Math.abs(map.size-size)>5||dot(cam.z,map.view)<.99996;
          if(rebuild||((moving||!spun)&&Math.abs(map.spin-angle)>.012)){
            spun=true;
            map=maps[id]={atlas,size,spin:angle,view:cam.z,image:sphereImage(obj,cam,size)};
          }
          g.drawImage(map.image,x-r,y-r,2*r,2*r);
        }
      }
    },
    dispose(){maps.length=0;hulls.clear()}
  };
}

const planetVertex=`
  varying vec2 texUv;
  varying vec3 normalW, posW;
  void main(){
    texUv=uv;
    vec4 p=modelMatrix*vec4(position,1.);
    posW=p.xyz;
    normalW=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*p;
  }`;
const planetFragment=`
  varying vec2 texUv;
  varying vec3 normalW, posW;
  uniform sampler2D surface;
  uniform vec3 sun, tint;
  uniform float water;
  void main(){
    vec3 N=normalize(normalW),V=normalize(cameraPosition-posW);
    float l=dot(N,sun),day=clamp(l*2.7+.5,0.,1.);
    float limb=pow(clamp(1.-dot(N,V),0.,1.),3.);
    float shade=.173+.35*day+.75*sqrt(max(0.,l));
    float rim=limb*(.2+.62*day)+limb*limb*.21;
    float spec=water*.35*pow(max(0.,dot(reflect(-sun,N),V)),22.);
    vec3 c=texture2D(surface,texUv).rgb*shade+tint*rim+spec;
    gl_FragColor=vec4(c+vec3(0.,.012,.035),1.);
  }`;
const shipVertex=`
  attribute vec4 metal;
  varying vec3 lit;
  uniform vec3 sun;
  void main(){
    vec4 p=modelMatrix*vec4(position,1.);
    vec3 N=normalize(mat3(modelMatrix)*normal);
    vec3 V=normalize(cameraPosition-p.xyz);
    float light=.494+.604*max(0.,dot(N,sun));
    float rim=.208*pow(clamp(1.-dot(N,V),0.,1.),3.);
    float spec=.271*pow(max(0.,dot(N,normalize(V+sun))),18.);
    lit=mix(metal.rgb*light+(rim+spec)*vec3(.66,.9,1.),metal.rgb,metal.a);
    gl_Position=projectionMatrix*viewMatrix*p;
  }`;

function hardware(target,T,models){
  if(!T?.WebGLRenderer)return null;
  const flags={alpha:true,antialias:true,powerPreference:'low-power'};
  const context=target.getContext('webgl2',flags)||target.getContext('webgl',flags);
  if(!context)return null;
  const renderer=new T.WebGLRenderer({...flags,context,canvas:target});
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(50,1,.1,50);
  const globe=new T.SphereGeometry(1,64,40);
  const hulls=models.map(model=>{
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(model.pos,3));
    geo.setAttribute('normal',new T.BufferAttribute(model.normal,3));
    geo.setAttribute('metal',new T.BufferAttribute(model.color,4));
    return geo;
  });
  const sun={value:new T.Vector3(...SUN)};
  const paint=new T.ShaderMaterial({
    uniforms:{sun},vertexShader:shipVertex,fragmentShader:'varying vec3 lit; void main(){gl_FragColor=vec4(lit,1.);}'
  });
  const fleet=[],spheres=[];
  function sphere(id){
    const uniforms={sun,tint:{value:new T.Color(PLANET[id].tint)},surface:{value:null},water:{value:+(id===0||id===2)}};
    const m=new T.Mesh(globe,new T.ShaderMaterial({uniforms,vertexShader:planetVertex,fragmentShader:planetFragment}));
    scene.add(m);
    return m;
  }
  return {
    draw(cam,bodies,ships,dpr){
      if(target.width!==Math.floor(cam.w*dpr)||target.height!==Math.floor(cam.h*dpr)){
        renderer.setSize(Math.floor(cam.w*dpr),Math.floor(cam.h*dpr),false);
      }
      eye.fov=360/Math.PI*Math.atan(cam.h/(2*cam.f));eye.aspect=cam.w/cam.h;
      eye.position.set(...cam.eye);eye.lookAt(...cam.focus);eye.updateProjectionMatrix();
      for(const m of scene.children)m.visible=false;
      for(const obj of bodies){
        const {id,atlas,p,spin}=obj;
        const m=spheres[id]||(spheres[id]=sphere(id));
        const tex=m.material.uniforms.surface;
        if(tex.value?.image!==atlas.image){
          tex.value?.dispose();
          tex.value=new T.CanvasTexture(atlas.image);
          tex.value.wrapS=T.RepeatWrapping;
        }
        m.position.set(...p);m.scale.setScalar(PLANET[id].r);m.rotation.y=spin;m.visible=true;
      }
      ships.forEach(({p,s,axes,combat},i)=>{
        let m=fleet[i];
        if(!m){m=fleet[i]=new T.Mesh(hulls[+combat],paint);m.matrixAutoUpdate=false;scene.add(m)}
        m.geometry=hulls[+combat];m.visible=true;
        const [a,b,c]=axes;
        m.matrix.set(a[0]*s,b[0]*s,c[0]*s,p[0],a[1]*s,b[1]*s,c[1]*s,p[1],
          a[2]*s,b[2]*s,c[2]*s,p[2],0,0,0,1);
        m.matrixWorldNeedsUpdate=true;
      });
      renderer.render(scene,eye);
    },
    dispose(){
      for(const m of spheres){
        if(m){m.material.uniforms.surface.value?.dispose();m.material.dispose()}
      }
      for(const hull of hulls)hull.dispose();
      globe.dispose();paint.dispose();renderer.dispose();
      renderer.forceContextLoss?.();
    }
  };
}


// 共用の地表画像を正距円筒図として球に巻く。継ぎ目をつなぎ、地球には雲を重ねる。
function cloudLayer(){
  const rnd=random(637);
  const width=512,height=256,noise=new Float32Array(width*height);
  function octave(k,scale){
    const a=Float32Array.from({length:k*k},rnd);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const u=x*k/width,v=y*k/height,i=u|0,j=v|0,b=(i+1)%k,c=((j+1)%k)*k;
      const s=(u-i)**2*(3-2*(u-i)),t=(v-j)**2*(3-2*(v-j));
      noise[x+y*width]+=scale*((1-t)*((1-s)*a[i+j*k]+s*a[b+j*k])+t*((1-s)*a[i+c]+s*a[b+c]));
    }
  }
  octave(9,.38);octave(20,.28);octave(54,.22);octave(97,.12);octave(170,.05);
  return noise;
}
const atlases=new Map();
function texture(id,image,seed=0){
  const width=image?512:4,height=width/2,c=canvas(width,height),g=c.getContext('2d');
  g.fillStyle=PLANET[id].color;g.fillRect(0,0,width,height);
  if(image)g.drawImage(image,0,0,width,height);
  const map=g.getImageData(0,0,width,height),d=map.data;
  const clouds=image&&id===0?cloudLayer():null;
  const discovery=id===4?Math.sin(Number(seed)||0)*.45:0;
  if(image)for(let j=0;j<height;j++){
    for(let i=0;i<width;i++){
      const k=4*(i+j*width);
      if(id&&i<24){
        const t=.5*(1-i/24),z=4*(width-i-1+j*width);
        for(let u=0;u<3;u++){
          const v=t*(d[z+u]-d[k+u]);
          d[k+u]+=v;d[z+u]-=v;
        }
      }
      if(clouds){
        const q=clouds[i+(j<<9)],warp=(q-.5)*48;
        const n=clouds[((i+warp)&511)+(((j+warp)&255)<<9)];
        const alpha=clamp((.66*n+.34*q-.495)*3.9,0,.88);
        const sea=d[k+2]>d[k]+38&&d[k+2]>d[k+1]+18;
        d[k]=(sea?d[k]*.58:d[k]*1.03)*(1-alpha)+alpha*240;
        d[k+1]=(sea?d[k+1]*1.13:d[k+1]*1.1)*(1-alpha)+alpha*247;
        d[k+2]=(sea?d[k+2]*1.38:d[k+2]*1.07)*(1-alpha)+alpha*255;
      }else if(discovery){
        d[k]*=1+discovery;d[k+1]*=1-discovery;d[k+2]*=1-discovery*.5;
      }
    }
  }
  g.putImageData(map,0,0);
  return {width,height,pixels:d,image:c};
}
function loadAtlas(id,url,seed){
  let entry=atlases.get(id);
  if(entry&&entry.url===url&&entry.seed===seed)return entry;
  entry={url,seed,atlas:texture(id)};
  if(url){
    entry.ready=new Promise(resolve=>{
      const img=new Image();
      img.decoding='async';
      img.onload=()=>{
        try{entry.atlas=texture(id,img,seed)}catch{ /* 読めない画像では惑星色を保持 */ }
        resolve();
      };
      img.onerror=()=>{if(atlases.get(id)===entry)atlases.delete(id);resolve()};
      img.src=url;
    });
  }
  atlases.set(id,entry);
  return entry;
}


// 出発・到着は天体の表面。弧長を使って等速にし、艦首は航路の接線に合わせる。
function route(from,to,lane){
  const a=PLANET[from],b=PLANET[to],d=sub(b.p,a.p),l=Math.sqrt(dot(d,d));
  // 航路の平面に対する傾きを一定に保つ。途中で上方向の基準を変えると機体が跳ねる。
  let path,normal,rollCos=1,rollSin=0;
  if(from===to){
    const R=a.r+.7+.18*lane;
    normal=unit([0,.866,-.5]);
    path=t=>add(a.p,mul([Math.cos(TAU*t),.5*Math.sin(TAU*t),.866*Math.sin(TAU*t)],R));
  }else{
    const angle=lane===0?1:lane%2?-1:1;
    const up=unit(cross([0,0,from>to?-1:1],unit(d)));
    const offset=add(mul(up,l*(.19+.073*lane)*angle),[0,0,.5]);
    normal=unit(cross(d,offset));
    const middle=unit(d),side=unit(cross(middle,[0,.53,.85]));
    rollCos=dot(normal,side);rollSin=dot(cross(normal,middle),side);
    path=t=>add(add(a.p,mul(d,t)),mul(offset,4*t*(1-t)));
  }
  const points=[],dist=[];
  let length=0;
  for(let i=0;i<=40;i++){
    const p=path(i/40);points.push(p);
    if(i){const delta=sub(p,points[i-1]);length+=Math.sqrt(dot(delta,delta))}
    dist.push(length);
  }
  function at(t){
    const u=from===to?t*length:a.r+.24+(length-a.r-b.r-.48)*t;
    let i=1;
    while(i<40&&dist[i]<u)i++;
    const v=(i-1+(u-dist[i-1])/(dist[i]-dist[i-1]))/40;
    const p=path(v),x=unit(sub(path(v+.001),path(v-.001)));
    const z=add(mul(normal,rollCos),mul(cross(normal,x),rollSin));
    return {p,axes:[x,cross(z,x),z],index:v*40};
  }
  return {points,at};
}
function flightRoutes(state,now,lanes=new Map()){
  const used=new Map(),paths=[],candidates=[];
  for(const f of state.flights||[]){
    if(f.kind==='attack'&&f.source>=0)continue; // 同じ天体の州間を進軍する部隊
    const start=Date.parse(f.start),end=Date.parse(f.arrival);
    if(!PLANET[f.from]||!PLANET[f.to]||!(end>start&&end>now))continue;
    const from=Number(f.from),to=Number(f.to);
    const key=Math.min(from,to)*5+Math.max(from,to);
    const id=from+':'+to+':'+start+':'+f.id;
    candidates.push({from,to,start,end,key,id,lane:lanes.get(id),flight:f,combat:['raid','attack','launch','missile'].includes(f.kind)});
  }
  // 表示は自国優先。コースは先に飛んでいた便を優先し、往復で枠を共有する。
  const byStart=(a,b)=>a.start-b.start||(a.id<b.id?-1:a.id>b.id?1:0);
  candidates.sort((a,b)=>Number(!!b.flight.mine)-Number(!!a.flight.mine)||
    Number(b.lane!=null)-Number(a.lane!=null)||byStart(a,b));
  lanes.clear();
  for(const p of candidates){
    if(paths.length===12)break;
    if(!used.has(p.key))used.set(p.key,{count:0,slots:new Set()});
    const group=used.get(p.key);
    if(!p.flight.mine&&group.count>=3)continue;
    group.count++;
    if(p.lane!=null)group.slots.add(p.lane);
    paths.push(p);
  }
  for(const p of [...paths].sort(byStart)){
    const {slots}=used.get(p.key);
    if(p.lane==null){
      let i=0;
      while(slots.has(i))i++;
      p.lane=i;slots.add(i);
    }
    lanes.set(p.id,p.lane);
    Object.assign(p,route(p.from,p.to,p.lane));
  }
  for(const b of state.bodies){
    const to=Number(b.id),from=to===2?1:0,key=from*5+to;
    if(to&&PLANET[to]&&!used.has(key)&&paths.length<8)paths.push({from,to,lane:0,...route(from,to,0)});
  }
  return paths;
}
function projectScene(cam,opts,paths,entries,time,now,flightTime=now){
  const {w,h,project}=cam;
  const ids=opts.state.bodies.map(b=>Number(b.id)).filter(id=>PLANET[id]);
  const probe=!ids.includes(4)&&paths.some(t=>t.flight?.kind==='scan'&&t.end>now);
  if(probe)ids.push(4);
  const bodies=[],ships=[],routes=[];
  for(const id of ids){
    const p=PLANET[id].p,obj=project(p),{depth,k}=obj;
    const r=PLANET[id].r*k,ratio=1/(1-(r/cam.f)**2);
    obj.x=w/2+(obj.x-w/2)*ratio;
    obj.y=h/2+(obj.y-h/2)*ratio;
    if(depth<1||obj.x< -r*1.3||obj.y< -r*1.3||obj.x>w+r*1.3||obj.y>h+r*1.3)continue;
    const unknown=probe&&id===4;
    const spin=PLANET[id].spin-time*(id===0?.045:.027)-(id===4?(Number(opts.state.discovery?.seed)||0)%271*.023:0);
    const name=unknown?'探査中':opts.state.bodies.find(b=>+b.id===id).name;
    bodies.push({...obj,id,p,r:r*Math.sqrt(ratio),spin,unknown,name,atlas:entries[id]?.atlas});
  }
  bodies.sort((a,b)=>a.depth-b.depth);
  for(const p of paths){
    const {start,end,from,to,flight,combat}=p;
    if(!ids.includes(from)||!ids.includes(to)||(flight&&(now<start||now>=end)))continue;
    if(p.view!==cam){p.view=cam;p.screen=p.points.map(project)}
    const route={from,to,lane:p.lane,points:p.screen,flight,active:opts.selected===to||opts.selected===from};
    routes.push(route);
    if(!flight)continue;
    const at=p.at(clamp((flightTime-start)/(end-start),0,1));
    const pos=project(at.p),{x,y,depth,k}=pos;
    const r=clamp(.39*k,10,30);
    if(depth<.5||x< -r||x>w+r||y< -r||y>h+r)continue;
    const blocked=(a,margin)=>Math.hypot(x-a.x,y-a.y)<a.r+margin;
    if(bodies.some(b=>b.depth<depth&&blocked(b,-r*.08)))continue;
    if(!flight.mine&&ships.some(s=>blocked(s,r*.8)))continue;
    const s=r/1.15/k;
    const exhaust=project(sub(at.p,mul(at.axes[0],s)));
    const ship={...at,...pos,r,s,combat,exhaust,flight};
    ships.push(ship);route.ship=ship;
  }
  return {bodies,ships,routes};
}


function glow(g,x,y,r,stops){
  const gradient=g.createRadialGradient(x,y,0,x,y,r);
  for(const [pos,color] of stops)gradient.addColorStop(pos,color);
  g.fillStyle=gradient;g.fillRect(x-r,y-r,r*2,r*2);
}
function circle(g,x,y,r,color){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
}
function sky(w,h,scale){
  // 一枚絵は星雲だけ。恒星のフレアや近景の光点は視点に追従する。
  const rnd=random(87281),c=canvas(w*scale,h*scale),g=c.getContext('2d'),s=Math.min(w,h);
  g.scale(scale,scale);
  g.fillStyle='#020914';g.fillRect(0,0,w,h);
  glow(g,.12*w,.31*h,.97*h,[[0,'#1d3246'],[1,'rgba(7,27,37,0)']]);
  glow(g,.68*w,.85*h,.93*s,[[0,'#092738'],[1,'rgba(2,15,30,0)']]);
  g.globalCompositeOperation='lighter';
  for(let i=0;i<155;i++){
    const t=rnd(),x=w*t,y=h*(.94-t*.9-.11*Math.sin(t*4)+(rnd()+rnd()-1)*.35);
    const radius=(.02+rnd()*.12)*s;
    g.globalAlpha=.016+rnd()*.024;
    glow(g,x,y,radius,[[0,i%3?'#406cb9':'#8c6491'],[1,'rgba(30,55,140,0)']]);
  }
  for(let i=0;i<Math.floor(w*h*.012);i++){
    const x=rnd()*w,y=rnd()*h,bright=rnd()**8;
    g.globalAlpha=(.08+rnd()*.42)*(.5+.69*bright);
    g.fillStyle=i%5?'#bae0ff':'#ffe1d0';
    const px=.44+bright*.83;
    g.fillRect(x,y,px,px);
  }
  for(let i=0;i<24;i++){
    const x=rnd()*w,y=rnd()*h,r=.44+1.04*rnd()**3;
    g.globalAlpha=.43+rnd()*.5;
    glow(g,x,y,r*9,[[0,'#e7f8ff'],[.09,'#a4d0ff'],[.27,'rgba(61,161,237,.24)'],[1,'rgba(17,61,142,0)']]);
    if(r>1.19){
      g.fillStyle='#91c8f9';g.globalAlpha=.45;
      g.fillRect(x-.3,y-r*4,.6,r*8);g.fillRect(x-r*4,y-.3,r*8,.6);
    }
  }
  return c;
}
function corona(size){
  const c=canvas(size*2,size*2),g=c.getContext('2d'),rnd=random(11226);
  const x=size,y=size;
  glow(g,x,y,size,[[0,'#fffaca'],[.213,'#fff4bc'],[.25,'#ffc987'],[.35,'rgba(244,125,52,.64)'],[.64,'rgba(214,112,58,.19)'],[1,'rgba(216,95,37,0)']]);
  g.globalCompositeOperation='lighter';
  for(let i=0;i<290;i++){
    const a=rnd()*TAU,c=Math.cos(a),s=Math.sin(a),q=size*.203,beam=q*(1.2+rnd()**8*1.43);
    g.strokeStyle='rgba(247,130,56,'+(.05+rnd()*.29)+')';g.lineWidth=.45+rnd()*.67;
    g.beginPath();g.moveTo(x+c*q,y+s*q);
    g.bezierCurveTo(x+c*beam,y+s*beam,x+c*beam-s*8,y+s*beam+c*8,x+c*q-s*10,y+s*q+c*10);
    g.stroke();
  }
  g.globalCompositeOperation='source-over';
  glow(g,x,y,size*.222,[[0,'#ffebaf'],[.72,'#fca14c'],[.933,'#ef8832'],[.983,'#fff9c6'],[1,'rgba(255,249,218,0)']]);
  for(let i=0;i<900;i++){
    const a=rnd()*TAU,t=rnd()**.44*size*.218;
    g.globalAlpha=rnd()*.37;
    circle(g,x+Math.cos(a)*t,y+Math.sin(a)*t,.4+1.4*rnd(),'#ffffbf');
  }
  return c;
}
function chartLines(cam,scene,g){
  const {project}=cam;
  g.lineWidth=.78;
  for(const [p,u,v] of [
    [PLANET[0].p,sub(PLANET[3].p,PLANET[0].p),[.67,2.65,2.94]],
    [[-.93,.08,.52],[5.3,.95,-2.22],[-.17,2.74,4.19]]
  ]){
    g.beginPath();
    for(let i=0;i<=96;i++){
      const t=TAU*i/96,q=project(add(p,add(mul(u,Math.cos(t)),mul(v,Math.sin(t)))));
      g.lineTo(q.x,q.y);
    }
    g.strokeStyle='rgba(130,191,217,.215)';g.stroke();
  }
  for(const {points,flight,ship,active} of scene.routes){
    const own=flight?.mine;
    const color=own?MINT:GOLD;
    g.beginPath();
    for(const p of points)g.lineTo(p.x,p.y);
    g.strokeStyle=flight?color:active?'#ebc792':'#a7c8e3';
    g.lineWidth=flight?1.12:.85;
    g.globalAlpha=flight?(own?.96:.73):active?.58:.32;
    if(!flight)g.setLineDash([2,3.75]);
    g.stroke();g.setLineDash([]);g.globalAlpha=1;

  }
  for(const {x,y,r,id,unknown} of scene.bodies){
    if(unknown)continue;
    const h='#'+PLANET[id].tint.toString(16).padStart(6,'0');
    glow(g,x,y,r*1.58,[[0,h+'00'],[.61,h+'99'],[.67,h+'44'],[.84,h+'0d'],[1,h+'00']]);
  }
}

function plumes(scene,g,time){
  for(const {points,flight,ship} of scene.routes){
    if(ship){
      const own=flight.mine,color=own?MINT:GOLD;
      const {exhaust,x,y,r}=ship;
      const gradient=g.createLinearGradient(exhaust.x,exhaust.y,x,y);
      gradient.addColorStop(0,color);gradient.addColorStop(1,'#fffdcb');
      g.strokeStyle=gradient;g.lineWidth=1.5;
      g.beginPath();
      const tail=Math.max(0,ship.index-5),i=Math.floor(tail),u=tail-i;
      const a=points[i],b=points[i+1]||a;
      g.moveTo(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u);
      for(let k=i+1;k<ship.index;k++)g.lineTo(points[k].x,points[k].y);
      g.lineTo(x,y);g.stroke();
      const trail=own||!ship.combat?'#58fff2':'#ffac5b';
      g.save();g.translate(exhaust.x,exhaust.y);
      g.rotate(Math.atan2(exhaust.y-y,exhaust.x-x));
      g.scale(1,.23);
      glow(g,r*.32,0,r*1.11*(1+.04*Math.sin(time*7)),[[0,'#fffde1'],[.16,trail],[1,trail+'00']]);
      g.restore();
    }
  }
}


function annotations(cam,scene,selected,g,reset,keyFocus){
  const {w,h}=cam,hits=[];
  const bodies=[...scene.bodies].sort((a,b)=>(b.id===selected)-(a.id===selected));
  const boxes=reset?[{x:w-25,y:h-25,a:21,b:21}]:[];
  for(const p of bodies){
    boxes.push({x:p.x,y:p.y,a:p.r+2,b:p.r+2});
  }
  for(const obj of bodies){
    const {r,x,y,id,unknown,name}=obj;
    if(x<0||x>w||y<0||y>h)continue;
    if(bodies.some(b=>b.depth<obj.depth&&Math.hypot(x-b.x,y-b.y)<b.r-r*.25))continue;
    const active=id===selected;
    if(active||unknown||keyFocus===obj){
      g.save();g.translate(x,y);
      const color=keyFocus===obj?'#ffffff':unknown?MINT:GOLD;
      g.strokeStyle=color;g.lineWidth=1.35;
      const radius=r+5;
      if(unknown){
        g.setLineDash([2,4]);g.beginPath();g.arc(0,0,radius,0,TAU);g.stroke();g.setLineDash([]);
        g.textAlign='center';g.textBaseline='middle';g.font='600 17px system-ui';
        g.fillStyle=color;g.fillText('?',0,0);
      }else{
        for(let i=0;i<4;i++){
          g.beginPath();g.arc(0,0,radius,.08,1.26);g.lineTo(Math.cos(1.26)*(radius+3.4),Math.sin(1.26)*(radius+3.4));
          g.stroke();g.rotate(Math.PI/2);
        }
      }
      g.restore();
    }
    const fontSize=clamp(Math.round(w*.034)+(active?1:0),12,15);
    g.font='700 '+fontSize+'px "Noto Sans CJK JP",system-ui,sans-serif';
    const text=String(name).slice(0,12),a=Math.min(g.measureText(text).width/2,w*.165)+4,b=fontSize*.65;
    const left=w*.5<x?-1:1;
    let best=Infinity,tx=x,ty=y;
    const dirs=id===4?[[0,-1],[-1,-.5],[1,-.5],[0,1]]:[[0,1],[left,.38],[-left,.38],[0,-1],[left,-.57],[-left,-.57]];
    for(const [i,[dx,dy]] of dirs.entries()){
      const ox=x+dx*(a+r*.93+6),oy=y+dy*(r+b+9);
      const sx=clamp(ox,a+5,w-a-5),sy=clamp(oy,b+4,h-b-4);
      let score=i+Math.abs(sx-ox)+Math.abs(sy-oy);
      for(const box of boxes){
        const a1=a+box.a+3-Math.abs(sx-box.x),b1=b+box.b+1-Math.abs(sy-box.y);
        if(a1>0&&b1>0)score+=a1*b1*2;
      }
      if(score<best){tx=sx;ty=sy;best=score}
      if(score===0)break;
    }
    hits.push({obj,x:tx,y:ty,a:a+5,b:b+5});boxes.push({x:tx,y:ty,a,b});
    if(scene.ships.some(s=>Math.abs(s.x-tx)<a+s.r&&Math.abs(s.y-ty)<b+s.r))g.globalAlpha=.36;
    g.fillStyle=active?'#ffdb92':unknown?MINT:'#f5f4e9';
    g.textAlign='center';g.textBaseline='middle';g.strokeStyle='rgba(1,9,18,.86)';
    g.lineJoin='round';g.lineWidth=3.5;
    g.strokeText(text,tx,ty,a*2-8);
    g.fillText(text,tx,ty,a*2-8);g.globalAlpha=1;
  }
  for(const ship of scene.ships){
    if(!ship.flight.mine&&ship!==keyFocus)continue;
    g.beginPath();g.strokeStyle=ship===keyFocus?'white':MINT;g.lineWidth=1.5;
    for(let i=0;i<4;i++){
      const angle=i*Math.PI/2;
      g.moveTo(ship.x+Math.cos(angle-.28)*(ship.r+4),ship.y+Math.sin(angle-.28)*(ship.r+4));
      g.arc(ship.x,ship.y,ship.r+4,angle-.28,angle+.28);
    }
    g.stroke();
  }
  return (x,y)=>{
    for(const ship of scene.ships){if(Math.hypot(x-ship.x,y-ship.y)<ship.r)return ship}
    for(const hit of hits){
      if(Math.abs(x-hit.x)<hit.a&&Math.abs(y-hit.y)<hit.b)return hit.obj;
    }
    let best,dist=Infinity;
    for(const item of [...scene.ships,...scene.bodies]){
      const r=item.flight?Math.max(16,item.r*1.16):Math.max(18,item.r+4);
      const d=Math.hypot(x-item.x,y-item.y);
      if(d<=r&&d<dist){dist=d;best=item}
    }
    return best;
  };
}


// まだ遠い星が開いていない世界では、行ける天体を中央に大きく収める。
function framing(state){
  const ids=new Set(state.bodies.map(b=>Number(b.id)));
  if(ids.has(2)||ids.has(4)||state.flights?.some(f=>f.kind==='scan'))return {focus:[0,0,0],zoom:1};
  if(ids.has(1))return {focus:[0,-.34,.8],zoom:1.11};
  if(ids.has(3))return {focus:[0,-1.22,.7],zoom:1.18};
  return {focus:PLANET[0].p,zoom:1.65};
}
let builtModels;
export function mountStarMap(host,opts){
  const T=window.THREE,models=builtModels||(builtModels=[shipModel(false),shipModel(true)]);
  const root=document.createElement('div');
  root.style.cssText='position:absolute;inset:0;overflow:hidden;isolation:isolate;touch-action:none;user-select:none;-webkit-user-select:none;background:#020914';
  function layer(){
    const node=canvas(1,1);
    node.style.cssText='display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
    return node;
  }
  const bg=layer(),fx=layer(),hud=layer(),effects=fx.getContext('2d'),back=bg.getContext('2d'),front=hud.getContext('2d');
  let target=layer(),renderer,gl=false;
  hud.tabIndex=0;
  hud.style.pointerEvents='auto';hud.style.cursor='grab';hud.style.touchAction='none';
  hud.setAttribute('role','group');
  hud.setAttribute('aria-label','星図。左右キーで天体や船を選び、Enter で開きます。＋と－で拡大・縮小、0 で視点を戻します。');
  function useCanvas(){
    const c=layer(),mounted=!!target.parentNode;
    target.removeEventListener('webglcontextlost',useCanvas);
    if(mounted)target.replaceWith(c);
    renderer?.dispose();target=c;
    renderer=software(target,models);gl=false;
    if(mounted)invalidate();
  }
  try{renderer=hardware(target,T,models)}catch{ /* WebGL の初期化に失敗した端末はソフト描画へ */ }
  if(!renderer)useCanvas();
  else{gl=true;target.addEventListener('webglcontextlost',useCanvas)}
  const home=document.createElement('button');
  home.type='button';home.title='視点を戻す';home.setAttribute('aria-label',home.title);
  home.style.cssText='display:none;position:absolute;right:6px;bottom:6px;width:38px;height:38px;padding:0;align-items:center;justify-content:center;border-radius:50%;color:#e2f4f2;background:#061627de;border:1px solid #76aec466;cursor:pointer';
  home.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"><path d="M3 4v5h5M4 8a9 9 0 1 1 .5 9"/><circle cx="12" cy="12" r="3"/></svg>';
  root.append(bg,fx,target,hud,home);host.append(root);
  const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let frame=0,timer=0,closed=false,visible=true,w=0,h=0,dpr=1,skyMap,sun,projection;
  let yaw=0,pitch=0,zoom=1,targetYaw=0,targetPitch=0,targetZoom=1,vy=0,vp=0;
  let base=framing(opts.state),frameZoom=base.zoom,focus=base.focus,aim=focus,cam,keys=[],keyID='',hit,paths=[],entries=[];
  let t=0,last=0,offset=0,gesture,flightTime;
  const pointers=new Map(),lanes=opts.lanes||new Map();
  const shell=host.closest?.('#eaUI');
  const suspended=()=>closed||!visible||document.hidden||shell?.inert;
  function visibility(){
    if(suspended()){
      cancelAnimationFrame(frame);clearTimeout(timer);frame=timer=0;
      pointers.clear();vy=vp=0;hud.style.cursor='grab';
    }else{
      last=performance.now();flightTime=undefined;invalidate();
    }
  }
  const serverNow=()=>opts.now?.()??(performance.now()+offset);
  function invalidate(){
    if(suspended()||frame)return;
    clearTimeout(timer);
    frame=requestAnimationFrame(paint);
  }
  function paint(ms){
    frame=0;
    if(suspended()||!host.isConnected)return;
    const width=host.clientWidth,height=host.clientHeight,ratio=clamp(window.devicePixelRatio||1,1,2);
    if(!width||!height)return;
    if(!skyMap||w!==width||h!==height||ratio!==dpr){
      w=width;h=height;dpr=ratio;
      for(const c of [bg,hud,fx]){c.width=Math.floor(w*dpr);c.height=Math.floor(h*dpr)}
      projection=null;effects.setTransform(dpr,0,0,dpr,0,0);
      back.setTransform(dpr,0,0,dpr,0,0);front.setTransform(dpr,0,0,dpr,0,0);
      skyMap=sky(w*1.14,h*1.14,dpr);
      sun=corona(256);
    }
    const still=!!motion?.matches,elapsed=ms-last,dt=clamp(elapsed*.001,0,.16);
    last=ms;
    if(!still)t+=dt;
    if(!pointers.size&&!still){
      targetYaw+=vy*dt;targetPitch=clamp(targetPitch+vp*dt,-1.11,1.11);
      vy*=Math.exp(-dt*8);vp*=Math.exp(-dt*8);
    }
    const mix=still||pointers.size?1:1-Math.exp(-dt*16);
    yaw+=(targetYaw-yaw)*mix;pitch+=(targetPitch-pitch)*mix;zoom+=(targetZoom-zoom)*mix;
    const weight=Math.max(0,1-1/targetZoom**1.6);
    const focusDest=add(mul(base.focus,1-weight),mul(aim,weight));
    frameZoom+=(base.zoom-frameZoom)*mix;
    focus=add(focus,mul(sub(focusDest,focus),mix));
    const moving=pointers.size||Math.abs(yaw-targetYaw)+Math.abs(pitch-targetPitch)+Math.abs(zoom-targetZoom)+Math.abs(frameZoom-base.zoom)>.0008||
      Math.abs(vy)+Math.abs(vp)>.004||dot(sub(focusDest,focus),sub(focusDest,focus))>.0001;
    const changed=Math.abs(yaw)+Math.abs(pitch)+Math.abs(zoom-1)>.045;
    const display=changed?'flex':'none';
    if(home.style.display!==display)home.style.display=display;
    if(!cam||cam.w!==w||cam.h!==h||cam.yaw!==yaw||cam.pitch!==pitch||
       cam.zoom!==zoom*frameZoom||focus.some((v,i)=>v!==cam.focus[i])){
      cam=camera(w,h,yaw,pitch,zoom*frameZoom,focus);
    }
    // フレームの基準時刻で前進し、通信の揺らぎは描画位置だけ少しずつ補正する。
    const now=serverNow(),sample=now-clamp(performance.now()-ms,0,64);
    const predicted=flightTime+elapsed;
    flightTime=(!still&&elapsed>0&&elapsed<200&&Math.abs(sample-predicted)<300)
      ?predicted+clamp(sample-predicted,-elapsed*.12,elapsed*.12):sample;
    const scene=projectScene(cam,opts,paths,entries,t,now,flightTime);
    const bodies=scene.bodies.filter(b=>!b.unknown);
    keys=[...bodies,...scene.ships];
    const keyFocus=keys.find(obj=>identifier(obj)===keyID);
    // カメラの静止中は星・軌道線や大気を描き直さず、発光する航跡だけを更新。
    const key=scene.routes.map(p=>p.from+'-'+p.to+'-'+p.lane+'-'+(p.flight?.mine?'m':p.flight?'f':'r')).join(',');
    if(!projection||projection.key!==key||projection.sel!==opts.selected||
       Math.abs(projection.f-cam.f)>.01||dot(projection.z,cam.z)<.99999999||
       dot(sub(projection.eye,cam.eye),sub(projection.eye,cam.eye))>.000001){
      projection={key,sel:opts.selected,f:cam.f,z:cam.z,eye:cam.eye};
      const parallax=Math.sin(yaw);
      back.drawImage(skyMap,-w*(.07+.05*parallax),-h*(.07-.05*pitch),w*1.14,h*1.14);
      const r=Math.min(w,h)*.55;
      back.save();back.globalCompositeOperation='lighter';
      back.drawImage(sun,-r*(1.103+parallax*.18),-r*(1.055-pitch*.16),2*r,2*r);
      back.restore();
      chartLines(cam,scene,back);
    }
    effects.clearRect(0,0,w,h);
    plumes(scene,effects,t);
    function drawScene(){
      if(!gl&&(target.width!==bg.width||target.height!==bg.height)){
        target.width=bg.width;target.height=bg.height;
      }
      renderer.draw(cam,bodies,scene.ships,dpr,moving);
    }
    try{drawScene()}catch(error){
      if(!gl)throw error;
      useCanvas();drawScene();
    }
    front.clearRect(0,0,w,h);
    hit=annotations(cam,scene,opts.selected,front,changed,keyFocus);
    // 航行中はブラウザのフレームに同期する。タイマーを挟むと次の描画に間に合わない。
    const flying=scene.routes.some(r=>r.flight);
    if(moving||(!still&&flying))invalidate();
    else if(!still||flying)timer=setTimeout(invalidate,still?1000:105);
  }
  function identifier(obj){return obj.flight?'s'+obj.flight.id:'p'+obj.id}
  function select(obj){
    if(obj?.flight){
      if(Date.parse(obj.flight.arrival)>serverNow())opts.onFlight?.(obj.flight);
    }else if(obj&&!obj.unknown)opts.onSelect?.(obj.id);
  }
  function reset(){
    vy=vp=targetYaw=targetPitch=0;targetZoom=1;aim=[0,0,0];keyID='';invalidate();
  }
  function place(e){
    const r=hud.getBoundingClientRect();
    return {x:(e.clientX-r.left)*w/r.width,y:(e.clientY-r.top)*h/r.height};
  }
  function focusAt(x,y){
    const target=hit?.(x,y);
    if(target)return target.p;
    if(!cam)return [0,0,0];
    return add(focus,add(mul(cam.x,(x-w/2)*10/cam.f),mul(cam.y,(h/2-y)*10/cam.f)));
  }
  function begin(drag){
    const [a,b]=pointers.values();
    gesture={drag,time:performance.now(),start:a,last:a,yaw:targetYaw=yaw,pitch:targetPitch=pitch,zoom};
    if(b){
      gesture.span=Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
      aim=focusAt((a.x+b.x)/2,(a.y+b.y)/2);
    }
  }
  function down(e){
    if(e.button!==0||!w)return;
    hud.setPointerCapture?.(e.pointerId);
    hud.style.cursor='grabbing';keyID='';vy=vp=0;
    pointers.set(e.pointerId,place(e));begin(pointers.size>1);
    invalidate();
  }
  function move(e){
    if(!pointers.has(e.pointerId))return;
    const p=place(e);pointers.set(e.pointerId,p);
    const [a,b]=pointers.values();
    if(b){
      targetZoom=clamp(gesture.zoom*Math.hypot(a.x-b.x,a.y-b.y)/gesture.span,.62,3);
    }else{
      const dx=p.x-gesture.start.x,dy=p.y-gesture.start.y;
      if(!gesture.drag&&dx*dx+dy*dy<25)return;
      gesture.drag=true;
      const at=performance.now(),dt=Math.max(8,at-gesture.time),k=3/Math.min(w,h);
      targetYaw=gesture.yaw-dx*k;
      targetPitch=clamp(gesture.pitch+dy*k,-1.11,1.11);
      vy=clamp((gesture.last.x-p.x)*k*1000/dt,-2,2);
      vp=clamp((p.y-gesture.last.y)*k*1000/dt,-2,2);
      gesture.time=at;gesture.last=p;
    }
    invalidate();
  }
  function release(e){
    if(!pointers.delete(e.pointerId))return;
    if(pointers.size){begin(true);return}
    hud.style.cursor='grab';
    if(motion?.matches||performance.now()-gesture.time>65||e.type!=='pointerup')vy=vp=0;
    if(!gesture.drag&&e.type==='pointerup'){
      const p=place(e);
      if(Math.hypot(p.x-gesture.start.x,p.y-gesture.start.y)<7)select(hit?.(p.x,p.y));
    }
    invalidate();
  }
  function wheel(e){
    e.preventDefault();
    const p=place(e);
    if(targetZoom<=1.01)aim=focusAt(p.x,p.y);
    targetZoom=clamp(targetZoom*Math.exp(-clamp(e.deltaY,-160,160)*.0027),.62,3);
    invalidate();
  }
  function key(e){
    if(e.key==='0'||e.key==='Escape'){reset();return}
    if(!keys.length)return;
    const i=keys.findIndex(k=>identifier(k)===keyID);
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      const index=i===-1?0:(i+keys.length+(e.key==='ArrowLeft'?-1:1))%keys.length;
      const obj=keys[index];
      keyID=identifier(obj);
      const f=obj.flight;
      hud.setAttribute('aria-label',(f?f.nation+' の船':obj.name)+'、Enter で開く');
    }else if(e.key==='Enter'||e.key===' '){select(keys[Math.max(i,0)])}
    else if(e.key==='+'||e.key==='='||e.key==='-'){
      aim=(keys[i]||keys.find(p=>p.id===opts.selected)||keys[0]).p;
      targetZoom=clamp(targetZoom*(e.key==='-'?.8:1.25),.62,3);
    }else return;
    e.preventDefault();invalidate();
  }
  home.addEventListener('click',reset);
  hud.addEventListener('pointerdown',down);hud.addEventListener('pointermove',move);
  for(const name of ['pointerup','pointercancel','lostpointercapture'])hud.addEventListener(name,release);
  hud.addEventListener('wheel',wheel,{passive:false});hud.addEventListener('keydown',key);
  const resize=window.ResizeObserver?new ResizeObserver(invalidate):null;
  const observer=window.IntersectionObserver?new IntersectionObserver(changes=>{
    visible=changes[changes.length-1].isIntersecting;visibility();
  }):null;
  resize?.observe(host);observer?.observe(host);
  const inertObserver=shell&&window.MutationObserver?new window.MutationObserver(visibility):null;
  inertObserver?.observe(shell,{attributes:true,attributeFilter:['inert']});
  document.addEventListener('visibilitychange',visibility);
  motion?.addEventListener?.('change',invalidate);
  function update(next){
    if(closed)return;
    opts={...opts,...next};
    base=framing(opts.state);
    offset=(Date.parse(opts.state.now)||Date.now())-performance.now();
    paths=flightRoutes(opts.state,serverNow(),lanes);
    for(const body of opts.state.bodies){
      const id=+body.id;
      if(!PLANET[id])continue;
      const entry=loadAtlas(id,opts.textures?.[id],id===4?opts.state.discovery?.seed:0);
      if(entries[id]!==entry){entries[id]=entry;entry.ready?.then(invalidate)}
    }
    invalidate();
  }
  function destroy(){
    if(closed)return;
    closed=true;cancelAnimationFrame(frame);clearTimeout(timer);pointers.clear();
    resize?.disconnect();observer?.disconnect();inertObserver?.disconnect();
    document.removeEventListener('visibilitychange',visibility);
    motion?.removeEventListener?.('change',invalidate);
    target.removeEventListener('webglcontextlost',useCanvas);
    renderer.dispose();root.remove();
  }
  update(opts);
  return {update,destroy};
}
