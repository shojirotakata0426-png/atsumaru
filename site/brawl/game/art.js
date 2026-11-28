/* BRAWL: SMALL WORLD — 絵の用意
   本番の画像（brawl/assets/<キャラ>/head.png など）があればそれを使い、なければドット絵の仮パーツをコードで描く。
   パーツ：head（頭） body（胴） arm（腕） leg（脚） wpn（武器） shot（弾）。すべて右向き。 */
(function(){
// 低解像度のキャンバスにドットを打ち、最後に1pxの黒ふちをつける
function Pix(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');const d=x.createImageData(w,h);
  const hex=s=>{const n=parseInt(s.slice(1),16);return [n>>16&255,n>>8&255,n&255]};
  const P={c,w,h,
    px(i,j,col){i=Math.round(i);j=Math.round(j);if(i<0||j<0||i>=w||j>=h)return;const k=(j*w+i)*4,[r,g,b]=hex(col);d.data[k]=r;d.data[k+1]=g;d.data[k+2]=b;d.data[k+3]=255},
    ell(cx,cy,rx,ry,col){for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=(i+.5-cx)/rx,b=(j+.5-cy)/ry;if(a*a+b*b<=1)P.px(i,j,col)}},
    rect(x0,y0,ww,hh,col){for(let j=y0;j<y0+hh;j++)for(let i=x0;i<x0+ww;i++)P.px(i,j,col)},
    outline(col){const o=new Uint8ClampedArray(d.data);const [r,g,b]=hex(col||'#21140c');
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;if(o[k+3])continue;
        const n=[[1,0],[-1,0],[0,1],[0,-1]].some(([a,bb])=>{const ii=i+a,jj=j+bb;return ii>=0&&jj>=0&&ii<w&&jj<h&&o[(jj*w+ii)*4+3]});
        if(n){d.data[k]=r;d.data[k+1]=g;d.data[k+2]=b;d.data[k+3]=255}}},
    done(){x.putImageData(d,0,0);return c}};
  return P}

function shotFor(ch){const col=(PAL[ch]||PAL.piko);const p=Pix(7,7);p.ell(3.5,3.5,3,3,col.acc);p.px(2,2,'#ffffff');p.outline(col.dark);return p.done()}
// 仮パーツ：ピコ（ハムスター）。ほかのキャラは色だけ変えた同じ形で代用する
function drawParts(col){
  const O=col.main,D=col.dark,L=col.light;const out={};
  let p=Pix(14,12);p.ell(6.5,6.5,6,5.3,O);p.ell(4.2,1.8,2,1.8,O);p.ell(9.2,1.8,2,1.8,O);p.px(4,1,'#ff9fb0');p.px(9,1,'#ff9fb0');
  p.ell(8.6,8,4,3,L);p.px(9,5,'#1b1b1b');p.px(9,4,'#1b1b1b');p.px(10,4,'#ffffff');p.px(12,7,'#ff7f9a');p.px(11,9,'#e56b80');
  p.ell(3.5,8,1.6,1.4,D);p.outline();out.head=p.done();
  p=Pix(10,9);p.ell(5,4.5,4.3,4,O);p.ell(5.6,5,2.6,3,L);p.rect(1,0,8,2,col.acc);p.rect(2,2,2,3,col.acc2||col.acc);p.ell(1.5,5,1.3,2.2,'#8b5a2b');p.outline();out.body=p.done();
  p=Pix(4,7);p.rect(1,0,2,5,O);p.ell(2,5.5,1.6,1.3,L);p.outline();out.arm=p.done();
  p=Pix(5,6);p.rect(1,0,3,4,D);p.ell(2.6,4.6,2.1,1.2,L);p.outline();out.leg=p.done();
  p=Pix(9,9);p.rect(3,4,2,5,'#8b5a2b');p.rect(1,1,2,4,'#8b5a2b');p.rect(5,1,2,4,'#8b5a2b');p.rect(1,4,6,1,'#6b4220');p.px(2,0,'#a9744a');p.px(6,0,'#a9744a');p.outline();out.wpn=p.done();
  p=Pix(6,7);p.ell(3,4.3,2.4,2.6,'#c98a4b');p.rect(1,1,4,2,'#7a4f26');p.px(3,0,'#5c3a1b');p.px(2,4,'#e4b07a');p.outline();out.shot=p.done();
  return out}

const PAL={
  piko:{main:'#ff9a3c',dark:'#d9762a',light:'#ffe7c2',acc:'#3fb36a',acc2:'#2b8a4f'},
  gabu:{main:'#3d6bd6',dark:'#2a4ca0',light:'#9fc0ff',acc:'#e04848',acc2:'#a83030'},
  kero:{main:'#4cc76a',dark:'#2f9a4c',light:'#f4e27a',acc:'#3a7bd5',acc2:'#2a5aa0'},
  pon:{main:'#b07a4a',dark:'#7f5531',light:'#f0d8b0',acc:'#3a4aa0',acc2:'#283478'},
  haya:{main:'#8fd14a',dark:'#5f9f2a',light:'#e4f7b0',acc:'#e04040',acc2:'#a82c2c'},
  mofu:{main:'#f2ede0',dark:'#c9c2b0',light:'#ffffff',acc:'#7fc4ff',acc2:'#4f9ad8'},
  pika:{main:'#2e8f8a',dark:'#1f6662',light:'#e8ff70',acc:'#d8f04a',acc2:'#a8c030'},
  kage:{main:'#8a6e52',dark:'#5e4a36',light:'#d8c4a8',acc:'#2a3550',acc2:'#1a2238'},
  neji:{main:'#9aa3ad',dark:'#6f7780',light:'#e8ecf0',acc:'#ff8a2a',acc2:'#c8641a'},
  yuki:{main:'#f4f8ff',dark:'#c8d4e6',light:'#ffffff',acc:'#e03a3a',acc2:'#a82828'}
};
const FILTER={mint:'hue-rotate(95deg) saturate(1.1)',sakura:'hue-rotate(300deg) saturate(1.25) brightness(1.05)',me:'',foe:'hue-rotate(150deg) saturate(1.1)',shadow:'hue-rotate(210deg) saturate(1.2) brightness(.85)',gold:'sepia(1) saturate(3.2) hue-rotate(-8deg) brightness(1.08)'};
const SKINS=[{k:'me',n:'ふつう',lv:1},{k:'shadow',n:'ナイト',lv:3},{k:'gold',n:'ゴールド',lv:6},{k:'mint',n:'ミント',shop:1},{k:'sakura',n:'サクラ',shop:1}];
// UI 用のドットのアイコン（dataURL）
const ICON={};
const REAL_ICON={coin:1,trophy:1,box:1,bigbox:1,token:1,gift:1,xp:1,crown:1};
function icon(k){if(REAL_ICON[k])return 'brawl/assets/ui/'+k+'.png?v=1';if(ICON[k])return ICON[k];let p;
  if(k==='coin'){p=Pix(12,12);p.ell(6,6,5.5,5.5,'#f5b820');p.ell(6,6,3.8,3.8,'#ffd84a');p.rect(5,3,2,6,'#e09a10');p.px(3,3,'#fff6c0');p.px(4,2,'#fff6c0');p.outline('#6a4300')}
  else if(k==='trophy'){p=Pix(14,14);p.rect(3,1,8,6,'#ffc928');p.ell(7,6,4,3,'#ffc928');p.rect(1,2,2,3,'#ffc928');p.rect(11,2,2,3,'#ffc928');p.rect(6,9,2,2,'#e0a010');p.rect(4,11,6,2,'#c47a10');p.px(4,2,'#fff2a0');p.px(4,3,'#fff2a0');p.outline('#5a3600')}
  else if(k==='box'){p=Pix(18,15);p.rect(1,5,16,9,'#a8642c');p.rect(1,1,16,5,'#c47a38');p.rect(1,5,16,1,'#6a3a14');p.rect(7,1,4,13,'#ffcf3a');p.rect(8,6,2,3,'#a86a00');p.rect(1,1,16,1,'#e09a58');p.outline('#3a1e08')}
  else if(k==='bigbox'){p=Pix(20,16);p.rect(1,6,18,9,'#6a3aa8');p.rect(1,1,18,6,'#8a5ad0');p.rect(1,6,18,1,'#3a1a6a');p.rect(8,1,4,14,'#ffcf3a');p.rect(9,7,2,3,'#a86a00');p.rect(1,1,18,1,'#b890f0');p.px(3,3,'#fff');p.px(16,9,'#fff');p.outline('#1e0a3a')}
  else if(k==='token'){p=Pix(13,13);const pts=[[6,0],[8,4],[12,5],[9,8],[10,12],[6,10],[2,12],[3,8],[0,5],[4,4]];for(let j=0;j<13;j++)for(let i=0;i<13;i++){let c=false;for(let a=0,b=pts.length-1;a<pts.length;b=a++){const [xi,yi]=pts[a],[xj,yj]=pts[b];if(((yi>j+.5)!==(yj>j+.5))&&(i+.5<(xj-xi)*(j+.5-yi)/(yj-yi)+xi))c=!c}if(c)p.px(i,j,'#5ab8ff')}p.px(5,4,'#d8f0ff');p.px(6,3,'#d8f0ff');p.outline('#123a6a')}
  else if(k==='gift'){p=Pix(14,14);p.rect(1,5,12,8,'#e84848');p.rect(0,3,14,3,'#ff6a6a');p.rect(6,3,2,10,'#ffd84a');p.px(4,1,'#ffd84a');p.px(5,2,'#ffd84a');p.px(9,1,'#ffd84a');p.px(8,2,'#ffd84a');p.outline('#5a1010')}
  else if(k==='xp'){p=Pix(12,12);p.ell(6,6,5.5,5.5,'#7cf05a');p.rect(3,4,2,4,'#1e5a10');p.rect(7,4,2,4,'#1e5a10');p.px(5,6,'#1e5a10');p.px(6,6,'#1e5a10');p.outline('#123a08')}
  else{p=Pix(8,8);p.ell(4,4,3,3,'#fff');p.outline('#000')}
  return ICON[k]=p.done().toDataURL()}

// 本番画像の一覧（届いた画像を処理したら、ここに true を入れる）
const REAL=window.BRAWL_ART_REAL||{};
const PH_RIG={scale:2,legB:[-2,-6,.5,0],legF:[1.5,-6,.5,0],armB:[-2.5,-11,.5,.1],armF:[1.5,-11,.5,.1],body:[0,-4,.5,1],head:[1,-11,.5,.9],armLen:6,legSwing:.7,bar:-50,shadow:26,shot:2};
const GARDEN=['stone','pebble','match','bush','water','leaf','mushroom','cap'];

const A={
  // Phaser のシーンに、キャラのテクスチャを登録する。key は '<キャラ>_<変種>_<パーツ>'
  register(scene,ch,variant){
    variant=FILTER[variant]!=null?variant:'me';const pre=ch+'_'+variant+'_';if(scene.textures.exists(pre+'head'))return pre;
    let base;if(REAL[ch]){base={};REAL[ch].parts.forEach(k=>{base[k]=scene.textures.get(ch+'_real_'+k).getSourceImage()})}
    else{base=drawParts(PAL[ch]||PAL.piko);base.shot=shotFor(ch)}
    Object.entries(base).forEach(([k,src])=>{const c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');if(FILTER[variant])x.filter=FILTER[variant];x.drawImage(src,0,0);scene.textures.addCanvas(pre+k,c)});
    return pre},
  skins:()=>SKINS,icon,filter:k=>FILTER[k]||'',
  // ボス・ザコ・ドローン・羽などの仮の絵
  extras(scene){if(scene.textures.exists('bx_ant'))return;
    let p=Pix(52,34);p.ell(12,20,10,8,'#6a2a1c');p.ell(26,18,9,7,'#7a3220');p.ell(41,16,10,9,'#8a3a24');p.px(44,13,'#ffe14a');p.px(45,13,'#ffe14a');p.rect(48,18,4,2,'#3a1810');p.rect(48,13,4,2,'#3a1810');
    for(let i=0;i<3;i++){p.rect(16+i*8,26,2,7,'#3a1810');p.rect(18+i*8,5,2,8,'#3a1810')}p.ell(10,17,4,2,'#9a4a34');p.ell(38,12,4,2,'#b0604a');p.outline('#1a0a06');scene.textures.addCanvas('bx_ant',p.done());
    p=Pix(54,40);p.ell(27,24,13,11,'#3a4252');p.ell(40,15,8,7,'#4a5466');p.rect(46,14,8,3,'#ffb020');p.px(42,12,'#ff3a3a');p.px(43,12,'#ff3a3a');
    p.ell(14,16,12,5,'#2a303c');p.ell(38,28,9,4,'#2a303c');p.rect(18,32,2,6,'#ffb020');p.rect(30,32,2,6,'#ffb020');p.rect(20,20,10,2,'#8a96aa');p.rect(22,26,8,2,'#8a96aa');p.outline('#0e1118');scene.textures.addCanvas('bx_crow',p.done());
    p=Pix(18,12);p.ell(4,7,3.5,3,'#6a2a1c');p.ell(10,6,3,2.6,'#7a3220');p.ell(14.5,5,3,3,'#8a3a24');p.px(15,4,'#ffe14a');p.rect(6,10,1,2,'#3a1810');p.rect(10,9,1,3,'#3a1810');p.outline('#1a0a06');scene.textures.addCanvas('bx_minion',p.done());
    p=Pix(16,14);p.ell(8,9,5,3.5,'#9aa3ad');p.rect(2,3,12,1,'#5a6066');p.rect(7,3,2,3,'#5a6066');p.px(8,9,'#ff5a2a');p.outline('#22262a');scene.textures.addCanvas('bx_turret',p.done());
    p=Pix(10,6);p.rect(1,2,8,2,'#2a303c');p.rect(6,1,3,1,'#8a96aa');p.px(0,3,'#ffb020');p.outline('#0e1118');scene.textures.addCanvas('bx_feather',p.done());
    p=Pix(8,8);p.ell(4,4,3.5,3.5,'#ffffff');p.outline('#88aacc');scene.textures.addCanvas('bx_puff',p.done())},
  // 小物のテーマ（本番の絵がないマップは庭の絵の色を変えて使う）
  theme(scene,map){const th=map.theme;if(th==='garden')return 'bt_';const pre='bt_'+th+'_';if(scene.textures.exists(pre+'stone'))return pre;
    const F=th==='kitchen'?{stone:'grayscale(1) brightness(1.75)',pebble:'sepia(1) saturate(1.6) hue-rotate(-12deg) brightness(1.05)',match:'',bush:'hue-rotate(-25deg) saturate(1.4) brightness(1.15)',water:'grayscale(1) brightness(1.9)',leaf:'',cap:''}
      :{stone:'brightness(.8)',pebble:'brightness(.8)',match:'brightness(.8)',bush:'brightness(.8) saturate(.9)',water:'brightness(.85)',leaf:'brightness(.8)',cap:'brightness(.8)'};
    Object.keys(F).forEach(k=>{if(!scene.textures.exists('bt_'+k))return;const src=scene.textures.get('bt_'+k).getSourceImage(),c=document.createElement('canvas');c.width=src.width;c.height=src.height;const x=c.getContext('2d');if(F[k])x.filter=F[k];x.drawImage(src,0,0);scene.textures.addCanvas(pre+k,c)});
    return pre},
  ground(scene,map){const key='bt_ground_'+map.theme;if(scene.textures.exists(key))return key;const g=map.ground,p=Pix(32,32);
    for(let j=0;j<32;j++)for(let i=0;i<32;i++){let v=Math.abs((Math.sin(i*12.9898+j*78.233)*43758.5453)%1);if(map.theme==='kitchen'&&j%8===0)v=.95;p.px(i,j,v<.6?g[0]:v<.8?g[1]:v<.93?g[2]:g[3])}
    scene.textures.addCanvas(key,p.done());return key},
  preload(scene,chars){chars.forEach(ch=>{if(REAL[ch])REAL[ch].parts.forEach(k=>scene.load.image(ch+'_real_'+k,'brawl/assets/'+ch+'/'+k+'.png?v=2'))});
    GARDEN.forEach(k=>{if(!scene.textures.exists('bt_'+k))scene.load.image('bt_'+k,'brawl/assets/garden/'+k+'.png?v=1');['kitchen','park'].forEach(th=>{if(!scene.textures.exists('bt_'+th+'_'+k))scene.load.image('bt_'+th+'_'+k,'brawl/assets/'+th+'/'+k+'.png?v=1')})})},
  rig:ch=>REAL[ch]?Object.assign({real:true},REAL[ch].rig):Object.assign({real:false},PH_RIG),
  // ロビー用：パーツを組み立てた立ち姿（本番の立ち絵が届くまでの代わり）
  portrait(ch,scale,skin){if(REAL[ch]){const im=new Image();im.src='brawl/assets/'+ch+'/portrait.png?v=2';im.alt='';im.className='bw-pix';if(skin&&FILTER[skin])im.style.filter=FILTER[skin];return im}scale=scale||8;const col=PAL[ch]||PAL.piko,p=drawParts(col);const W=24,Hh=26,c=document.createElement('canvas');c.width=W*scale;c.height=Hh*scale;const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.scale(scale,scale);
    const fx=12,fy=24,put=(im,ox,oy,ax,ay,dark)=>{x.save();if(dark)x.filter='brightness(.75)';x.drawImage(im,Math.round(fx+ox-im.width*ax),Math.round(fy+oy-im.height*ay));x.restore()};
    put(p.arm,-2.5,-11,.5,.1,1);put(p.leg,-2,-6,.5,0,1);put(p.leg,1.5,-6,.5,0);put(p.body,0,-4,.5,1);put(p.head,1,-11,.5,.9);put(p.arm,1.5,-11,.5,.1);put(p.wpn,2,-3,.5,.85);if(skin&&FILTER[skin])c.style.filter=FILTER[skin];return c},
  hasReal:ch=>!!REAL[ch],
  // 地面・壁などのマップ用テクスチャ
  tiles(scene,map){
    const has=k=>scene.textures.exists(k);if(has('bt_ground')&&has('bt_stone'))return;
    const g=map.ground;let p=Pix(32,32);
    for(let j=0;j<32;j++)for(let i=0;i<32;i++){const n=(Math.sin(i*12.9898+j*78.233)*43758.5453)%1;const v=Math.abs(n);p.px(i,j,v<.6?g[0]:v<.8?g[1]:v<.93?g[2]:g[3])}
    if(!has('bt_ground'))scene.textures.addCanvas('bt_ground',p.done());
    p=Pix(16,16);p.rect(0,0,16,16,'#9aa0a8');p.rect(0,0,16,3,'#c3c8cf');p.rect(0,13,16,3,'#6f747c');p.rect(7,3,1,10,'#7f858d');p.rect(0,8,16,1,'#7f858d');p.outline();if(!has('bt_stone'))scene.textures.addCanvas('bt_stone',p.done());
    p=Pix(16,16);p.ell(5,10,4.5,4,'#a6a29a');p.ell(11,7,4.5,4.4,'#bdb8ae');p.px(10,5,'#e2ded5');p.px(4,8,'#d0ccc3');p.outline();if(!has('bt_pebble'))scene.textures.addCanvas('bt_pebble',p.done());
    p=Pix(16,16);p.rect(1,3,14,11,'#d8463c');p.rect(1,3,14,3,'#f2efe6');p.rect(3,7,10,5,'#f6d64a');p.rect(5,8,6,3,'#d8463c');p.rect(1,13,14,1,'#a5302a');p.outline();if(!has('bt_match'))scene.textures.addCanvas('bt_match',p.done());
    p=Pix(16,16);for(let k=0;k<9;k++){const x0=1+k*1.7;for(let j=0;j<12;j++)p.px(x0+Math.sin(j*.4+k)*.6,15-j-(k%3),j>8?'#9be36a':k%2?'#3f9a3a':'#4fb246')}p.outline('#24521f');if(!has('bt_bush'))scene.textures.addCanvas('bt_bush',p.done());
    p=Pix(16,16);p.ell(8,8.5,7.4,6,'#5aa6e0');p.ell(6,6.5,3,1.5,'#9fd3f7');p.outline('#2f6a99');if(!has('bt_water'))scene.textures.addCanvas('bt_water',p.done());
  }
};
window.BRAWL_ART=A;
})();
