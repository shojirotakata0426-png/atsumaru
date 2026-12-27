// All test data are synthetic. Runs in a clean Playwright context with no server or network.
function init(options) {
  const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const fixedToken='dedicated-mock-token-999';
  const db=window.fake = {
    calls:[], shots:[], clips:[], shared:[], cameraCalls:[], tracks:[], rooms:{}, created:null,
    cameraDelay:0, imageDelay:0, statusDelay:0, failedImage:[], writes:0,
    ...options
  };
  const draw=(cv,index)=>{const c=cv.getContext('2d');const w=cv.width, h=cv.height;
    c.fillStyle=['#1a534c','#f3906a','#716a9a','#7ca7d9'][index%4];c.fillRect(0,0,w,h);
    c.fillStyle='#ffc342';c.fillRect(.15*w,.27*h,.35*w,.58*h);
    c.fillStyle='#0987ba';c.fillRect(.5*w,.27*h,.35*w,.58*h);
    c.fillStyle='#fff';c.beginPath();c.arc(.5*w,.37*h,34,0,2*Math.PI);c.fill();
    // distinguish different takes
    c.fillStyle='#151123';c.font='bold 21px sans-serif';c.textAlign='center';c.fillText(String(index+1),.5*w,.38*h);
  };
  const tile=i=>{const c=document.createElement('canvas');c.width=c.height=320;draw(c,i);return {idx:i,name:'テスト'+(i+1),v:10+i,img:c.toDataURL('image/jpeg',.8)}};
  function room(code='ABCDE',n=2,occupancy=1) {
    const photos=Array.from({length:occupancy},(_,i)=>tile(i));
    db.rooms[code]={code,cols:n,rows:n,title:'テスト作品'+code[0],mark:'heart',photos,ok:true,total:n*n};
  }
  room('ABCDE',db.n||2,db.occupied??1);room('F1234',2,4);room('BCDEF',3,0);
  if(db.named!==false)localStorage.setItem('pogo_name',JSON.stringify('たろう'));
  localStorage.setItem('pogo_tok',JSON.stringify(fixedToken));
  localStorage.setItem('pogo_mine2',JSON.stringify({'OLD03':[2]}));
  localStorage.setItem('pogo_recent',JSON.stringify([{c:'OLD03',t:'以前の作品',m:'star',n:3,at:123}]));
  if(db.timer!=null)localStorage.setItem('pogo_timer',JSON.stringify(db.timer));
  if(db.noAuto)localStorage.setItem('pogo_cf_F1234','1');
  async function rpc(method,p={}) {
    const record={method,code:p.p_code,idx:p.p_idx,version:p.p_v};
    db.calls.push(record);
    const r=db.rooms[p.p_code],ok=data=>({data:{ok:true,...data},error:null}),error=()=>({data:null,error:{message:'通信を確認してください'}}),bad=msg=>({data:{ok:false,msg},error:null});
    switch(method) {
      case 'pogo_status':
        if(db.statusDelay>0)await pause(db.statusDelay);
        if(db.failStatus==='throw')throw new Error('通信を確認してください');
        if(db.failStatus)return error();
        if(!r)return bad('へやがありません');
        const {photos,...meta}=r;
        return ok({...meta,filled:photos.length,tiles:photos.map(({idx,v,name})=>({idx,v,name}))});
      case 'pogo_tile_img':
        const src=r?.photos.find(t=>t.idx===p.p_idx);if(!src)return bad('空き');
        if(db.imageDelay>0)await pause(db.imageDelay);
        if(db.failedImage.includes(p.p_idx))return error();
        return ok({...src});
      case 'pogo_set_tile':
        db.shots.push({code:p.p_code,idx:p.p_idx,isJpeg:p.p_img?.startsWith('data:image/jpeg;base64,'),len:p.p_img?.length,name:p.p_name,tok:p.p_tok===fixedToken});
        if(db.writeDelay)await pause(db.writeDelay);
        if(db.failSet)return error();
        if(!r)return bad('へやがありません');
        const other=r.photos.find(t=>t.idx===p.p_idx);
        if(other&&other.tok!==p.p_tok)return bad('ほかの人が撮影しました');
        if(other)r.photos.splice(r.photos.indexOf(other),1);
        r.photos.push({idx:p.p_idx,v:99+db.writes,name:p.p_name,img:p.p_img,tok:p.p_tok});
        db.writes++;return ok({});
      case 'pogo_create':
        db.created={...p};room('NEW55',p.p_cols,0);
        Object.assign(db.rooms.NEW55,{title:p.p_title||'',mark:p.p_mark});return ok({code:'NEW55'});
      case 'am_track':return ok({});
      default:return bad('unsupported');
    }
  }
  db.rpc=rpc;
  window.supabase={createClient:()=>({rpc})};
  const getUserMedia=async constraints=>{
    db.cameraCalls.push(constraints);
    if(db.cameraDelay>0)await pause(db.cameraDelay);
    if(db.denyCamera)throw new DOMException('Not allowed','NotAllowedError');
    const c=document.createElement('canvas');c.width=640;c.height=480;
    draw(c,db.cameraCalls.length-1);
    const stream=c.captureStream(10);const track=stream.getVideoTracks()[0];db.tracks.push(track);
    const timer=setInterval(()=>{if(track.readyState==='ended'){clearInterval(timer);return}draw(c,db.cameraCalls.length-1)},80);
    return stream;
  };
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia}});
  Object.defineProperty(navigator,'share',{configurable:true,value:async o=>db.shared.push({text:o.text,url:o.url,files:o.files?.map(x=>({name:x.name,size:x.size,type:x.type}))})});
  Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>true});
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>db.clips.push(value)}});
}
module.exports={init};
