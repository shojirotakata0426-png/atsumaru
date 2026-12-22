function pmStar(n,rO,rI){let d='';for(let i=0;i<n*2;i++){const r=i%2?rI:rO,a=(-90+i*180/n)*Math.PI/180;d+=(i?'L':'M')+(50+r*Math.cos(a)).toFixed(1)+' '+(50+r*Math.sin(a)).toFixed(1)+' '}return d+'Z'}
const PM_HEART='M50 33 C44 18 25 16 17 29 C8 43 16 59 33 72 C42 80 50 89 50 91 C50 89 58 80 67 72 C84 59 92 43 83 29 C75 16 56 18 50 33 Z';
const PM_CIRC='M50 12 C73 12 90 29 90 50 C90 72 72 90 50 90 C27 90 10 71 10 50 C10 28 28 12 50 12 Z';
const PM_MARKS=[
  {id:'heart',label:'ハート',p:[PM_HEART]},
  {id:'star',label:'ほし',p:[pmStar(5,44,18)]},
  {id:'circle',label:'まる',p:[PM_CIRC]},
  {id:'smile',label:'にっこり',p:[PM_CIRC,'M36 42 a4 4 0 1 0 .1 0 Z','M64 42 a4 4 0 1 0 .1 0 Z','M33 60 Q50 78 67 60']},
  {id:'bolt',label:'いなずま',p:['M58 7 L28 55 L46 55 L40 93 L74 39 L55 39 Z']},
  {id:'moon',label:'つき',p:['M62 14 A40 40 0 1 0 62 86 A30 30 0 1 1 62 14 Z']}];
const pmMark=id=>PM_MARKS.find(m=>m.id===id)||PM_MARKS[0];
const pmMarkSVG=(m,col,w)=>'<svg viewBox="0 0 100 100"><g fill="none" stroke="'+col+'" stroke-width="'+(w||7)+'" stroke-linecap="round" stroke-linejoin="round">'+m.p.map(d=>'<path d="'+d+'"/>').join('')+'</g></svg>';

// Keep the coordinates of existing rooms. A stroke grazing a corner isn't a usable pose.
const GPX=360;
function trace(g,m,width,color,lineWidth){
  const s=width*.84/100;
  g.save();
  g.translate(width*.08,width*.08);
  g.scale(s,s);
  g.lineJoin=g.lineCap='round';
  g.strokeStyle=color;
  g.lineWidth=lineWidth;
  for(const path of m.p) g.stroke(new Path2D(path));
  g.restore();
}
// The picker and the board use the same small, photo-free layout. Read pixels only once.
const layouts=new Map();
function poseLayout(m,n){
  const key=m.id+n;
  if(layouts.has(key))return layouts.get(key);
  const size=40,w=size*n,[,sample]=cv(w,w),free=new Set(),corners=[];
  trace(sample,m,w,'#ffe04c',6.5);
  const pixels=sample.getImageData(0,0,w,w).data;
  for(let i=0;i<n*n;i++){
    const x=(i%n)*size,y=Math.floor(i/n)*size;
    const scores=[0,0,0,0];
    let count=0;
    for(let b=0;b<size;b++)for(let a=0;a<size;a++){
      if(pixels[((y+b)*w+x+a)*4+3]<100)continue;
      count++;
      if((a<16||a>23)&&(b<16||b>23))scores[Number(a>23)+2*Number(b>23)]++;
    }
    if(count<size*size*.05)free.add(i);
    corners[i]=scores.indexOf(Math.min(...scores));
  }
  const layout={free,corners};
  layouts.set(key,layout);
  return layout;
}
function guides(m,n){
  const w=n*GPX,[gR,r]=cv(w,w),[gC,c]=cv(w,w);
  trace(r,m,w,'#e85642',5.4);
  trace(c,m,w,'#ffe04c',6.5);
  return {gR,gC,...poseLayout(m,n)};
}
