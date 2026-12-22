/* Run with node extended.cjs chromium. No external network calls or device access.
   Each case uses one or two brand new Chromium contexts with synthetic data. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const {open,launch,output}=require('./harness.cjs');
const tests=[];
const add=(name,fn)=>tests.push({name,fn});
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const ready=h=>h.p.waitForFunction(()=>typeof ROOM!=='undefined'&&ROOM&&!ROOM.pending&&document.getElementById('vRoom').classList.contains('on'),null,{timeout:5000});
const filled=(h,i)=>h.p.waitForFunction(index=>PICS[index]?.el?.complete&&document.querySelector('[data-i="'+index+'"] .lab'),i,{timeout:7200});
const waitCamera=h=>h.p.waitForFunction(()=>document.querySelector('#shoot').dataset.mode==='live'&&document.querySelector('#svid').readyState>=2);
const take=async(h,i,name)=>{await h.shoot(i);await waitCamera(h);await h.shot();if(name)await h.p.fill('#sName',name)};
const submit=async h=>{await h.click('#sUse');await h.p.waitForFunction(()=>document.querySelector('#shoot').hidden);await ready(h)};
const retake=async(h,i)=>{await h.click(h.cell(i));await h.wait('#replaceTile');await h.click('#replaceTile');await waitCamera(h);await h.shot()};
const counts=h=>h.read(()=>Object.fromEntries(['pogo_status','pogo_tile_img','pogo_set_tile'].map(fn=>[fn,fake.calls.filter(r=>r.method===fn).length])));
function createStore(){
  const store={photos:new Map(),log:[],writes:[],delay:0,sameVersion:false};
  store.run=async (client,fn,p)=>{
    const result=data=>({data:{ok:true,...data},error:null}),bad=msg=>({data:{ok:false,msg},error:null});
    if(fn==='am_track')return result({});
    if(p?.p_code!=='ABCDE')return bad('テスト用のへやを指定してください');
    const point=store.photos.get(p.p_idx);
    store.log.push({client,fn,idx:p.p_idx});
    if(fn==='pogo_status'){
      const tiles=[...store.photos.values()].map(({idx,v})=>({idx,v}));
      return result({code:'ABCDE',cols:2,rows:2,total:4,mark:'heart',title:'合成写真のみ',filled:tiles.length,tiles});
    }
    if(fn==='pogo_tile_img'){
      if(!point)return bad('空きマス');
      const {idx,v,img,name}=point;
      return result({idx,v,img,name});
    }
    if(fn==='pogo_set_tile'){
      if(store.delay)await delay(store.delay);
      const current=store.photos.get(p.p_idx);
      if(current&&current.tok!==p.p_tok)return bad('先に別の人が撮りました');
      const v=store.sameVersion&&current?current.v:store.writes.length+101;
      store.photos.set(p.p_idx,{idx:p.p_idx,v,tok:p.p_tok,name:p.p_name,img:p.p_img});
      store.writes.push({client,idx:p.p_idx,v});
      return result({});
    }
    return bad('未知のリクエスト');
  };
  return store;
}
async function pair(env,store){
  const contexts=await Promise.all(['A','B'].map(async id=>{
    const h=await env.make('',{width:id==='A'?390:360,height:790});
    await h.p.exposeFunction('sendToMock',(method,params)=>store.run(id,method,params));
    // Use isolated storage. Server ownership is checked by a token unique to each context.
    await h.p.addInitScript(key=>{localStorage.pogo_tok=JSON.stringify('mock-independent-device-'+key);},id);
    await h.p.reload({waitUntil:'domcontentloaded'});await h.wait('#joinOpen');
    assert.equal(await h.read(()=>PM_TOK),'mock-independent-device-'+id);
    await h.read(()=>{sb.rpc=(fn,p)=>window.sendToMock(fn,p)});
    await h.click('#joinOpen');await h.p.fill('#joinCode','ABCDE');await h.click('#goJoin');await ready(h);
    return h;
  }));
  assert.notEqual(await contexts[0].read(()=>PM_TOK),await contexts[1].read(()=>PM_TOK));
  return contexts;
}
add('two-devices-auto-sync',async env=>{
  const s=createStore(),[a,b]=await pair(env,s);
  await take(a,0,'あるふぁ');await submit(a);await filled(a,0);
  const t=Date.now();await filled(b,0);
  assert.equal(await b.read(()=>PICS[0].name),'あるふぁ');
  assert.equal(await b.read(()=>PICS[0].el.src),s.photos.get(0).img);
  assert.equal(await b.p.locator(b.cell(0)).textContent(),'あるふぁ');
  await b.click(b.cell(0));assert(!await b.vis('#shoot'));assert(!await b.vis('#replaceTile'));
  await take(b,1,'べーた');await submit(b);await filled(a,1);
  assert.equal(await a.read(()=>PICS[1].name),'べーた');
  assert.deepEqual(await a.read(()=>mine()),[0]);assert.deepEqual(await b.read(()=>mine()),[1]);
  assert.equal(s.writes.length,2);
  return {twoWaySyncMs:Date.now()-t,writes:s.writes,requests:s.log.length};
});
add('retake-cancel-replace-and-propagate',async env=>{
  const s=createStore(),[a,b]=await pair(env,s);
  await take(a,2,'あお');await submit(a);await filled(a,2);await filled(b,2);const original=s.photos.get(2);
  await a.click(a.cell(2));await a.click('#retake button.btn.sub[data-close]');
  assert.equal(s.writes.length,1);assert(!await a.vis('#shoot'));
  await retake(a,2);await a.click('#sClose');await ready(a);
  assert.equal(s.writes.length,1);assert.equal(s.photos.get(2).img,original.img);
  assert.equal(await a.read(()=>PICS[2].el.src),original.img);
  await retake(a,2);await a.p.fill('#sName','そら');await submit(a);await filled(a,2);
  assert.equal(s.writes.length,2);assert.equal(s.photos.size,1);assert.notEqual(s.photos.get(2).img,original.img);
  assert.equal(await a.read(()=>PICS[2].el.src),s.photos.get(2).img);
  await b.p.waitForFunction(()=>PICS[2]?.name==='そら',null,{timeout:6500});
  assert.equal(await b.read(()=>PICS[2].el.src),s.photos.get(2).img);
  assert.deepEqual(await a.read(()=>mine()),[2]);assert.deepEqual(await b.read(()=>mine()),[]);
  return {writes:s.writes,retainedOriginalOnCancel:true};
});
add('same-slot-race-before-submit',async env=>{
  const s=createStore(),[a,b]=await pair(env,s);await Promise.all([take(a,0,'あか'),take(b,0,'あお')]);
  await submit(a);await b.click('#sUse');await b.wait('#sError:not(:empty)');
  assert.equal(s.writes.length,1);assert.equal(s.log.filter(x=>x.fn==='pogo_set_tile').length,1);
  assert.deepEqual(await b.read(()=>mine()),[]);assert.equal(s.photos.get(0).name,'あか');
  assert(await b.vis('#sImg'));const msg=await b.p.locator('#sError').textContent();
  await b.click('#sClose');await filled(b,0);assert.equal(await b.read(()=>PICS[0].name),'あか');
  return {msg,writes:s.writes};
});
add('same-slot-race-atomic-rejection',async env=>{
  const s=createStore(),[a,b]=await pair(env,s);s.delay=650;
  await Promise.all([take(a,3,'あか'),take(b,3,'あお')]);await Promise.all([a.click('#sUse'),b.click('#sUse')]);
  await delay(1050);assert.equal(s.writes.length,1);
  assert.equal(s.log.filter(x=>x.fn==='pogo_set_tile').length,2);
  const loser=s.writes[0].client==='A'?b:a;assert(await loser.vis('#sError:not(:empty)'));assert(await loser.vis('#sImg'));
  assert.deepEqual(await loser.read(()=>mine()),[]);
  await loser.click('#sClose');await filled(loser,3);assert.equal(await loser.read(()=>PICS[3].el.src),s.photos.get(3).img);
  return {writes:s.writes,attempts:2};
});
add('same-second-retake-invalidate-own-tile',async env=>{
  const s=createStore(),[a,b]=await pair(env,s);s.sameVersion=true;
  await take(a,1,'はる');await submit(a);await filled(a,1);const before=s.photos.get(1);
  await retake(a,1);await submit(a);await filled(a,1);
  assert.notEqual(s.photos.get(1).img,before.img);assert.equal(s.photos.get(1).v,before.v);
  assert.equal(await a.read(()=>PICS[1].el.src),s.photos.get(1).img);
  return {writes:s.writes};
});
add('retry-room-after-outage',async env=>{
  const h=await env.make('?r=ABCDE',{failStatus:true});await h.wait('#retryRoom');assert(!await h.vis('#vRoom'));
  assert.equal(new URL(h.p.url()).searchParams.get('r'),'ABCDE');
  await h.read(()=>{fake.failStatus=false});await h.click('#retryRoom');await ready(h);await filled(h,0);
  assert.equal((await counts(h)).pogo_set_tile,0);assert.equal(await h.p.locator('#pgNum').textContent(),'1/4');
  return await counts(h);
});
add('retry-only-missing-images',async env=>{
  const h=await env.make('?r=F1234',{failedImage:[1,3]});await ready(h);await h.wait('#retryTiles');
  assert(!await h.vis('#goDone'));assert.equal(await h.p.locator('.tcell.failed').count(),2);
  assert.equal((await counts(h)).pogo_tile_img,4);
  await h.read(()=>{fake.failedImage=[3]});await h.click('#retryTiles');await ready(h);
  assert.equal((await counts(h)).pogo_tile_img,6);assert.equal(await h.p.locator('.tcell.failed').count(),1);
  await h.read(()=>{fake.failedImage=[]});await h.click(h.cell(3));await h.wait('#dnSave');
  assert.equal((await counts(h)).pogo_tile_img,7);assert.equal(await h.read(()=>fake.cameraCalls.length),0);
  return await counts(h);
});
add('offline-during-poll-preserve-data',async env=>{
  const h=await env.make('?r=ABCDE');await ready(h);const original=await h.read(()=>PICS[0].el.src);
  await h.read(()=>{fake.failStatus=true});await h.wait('#retryTiles',6500);
  assert.equal(await h.read(()=>PICS[0].el.src),original);assert.equal((await counts(h)).pogo_tile_img,1);
  await h.read(()=>{fake.failStatus=false});await h.click('#retryTiles');await ready(h);
  assert(!await h.vis('#netIssue'));assert.equal((await counts(h)).pogo_tile_img,1);
  return await counts(h);
});
add('idle-12-seconds',async env=>{
  const h=await env.make('?r=ABCDE',{n:4,occupied:15});await ready(h);await filled(h,14);
  const before=await counts(h);
  const start=Date.now();
  await h.read(()=>{fake.idle={draw:0,drawImage:0,paint:0};
    const old=drawMosaic;drawMosaic=(...args)=>{fake.idle.draw++;return old(...args)};
    const ctx=$('mcv').getContext('2d'),img=ctx.drawImage;ctx.drawImage=function(...args){fake.idle.drawImage++;return img.apply(this,args)};
    new MutationObserver(()=>fake.idle.paint++).observe($('tgrid'),{subtree:true,childList:true,attributes:true});
  });await h.p.waitForTimeout(12000);const after=await counts(h);
  const result={ms:Date.now()-start,...await h.read(()=>fake.idle),status:after.pogo_status-before.pogo_status,images:after.pogo_tile_img-before.pogo_tile_img,writes:after.pogo_set_tile-before.pogo_set_tile};
  assert(result.status>=2&&result.status<=4);assert.equal(result.images,0);assert.equal(result.draw,0);assert.equal(result.paint,0);assert.equal(result.drawImage,0);assert.equal(result.writes,0);
  return result;
});
const download=async h=>{
  await h.click('#dnSave');await h.wait('#imDl',5000);
  const [dl]=await Promise.all([h.p.waitForEvent('download',{timeout:10000}),h.click('#imDl')]);
  const png=fs.readFileSync(await dl.path());assert.equal(dl.suggestedFilename(),'posemosaic.png');
  assert(!png.includes('F1234'));assert(!png.includes('テスト作品'));assert(!png.includes('テスト1'));
  const chunks=[];for(let off=8;off<png.length;off+=png.readUInt32BE(off)+12)chunks.push(png.toString('ascii',off+4,off+8));
  assert(!chunks.some(c=>['tEXt','zTXt','iTXt','eXIf'].includes(c)));
  await h.click('#imSh');await h.click('#imX');
  const msg=await h.read(()=>fake.shared.at(-1));assert.equal(msg.files[0].name,'posemosaic.png');assert.equal(msg.files[0].size,png.length);assert.equal(msg.text,undefined);assert(!msg.url);
  return PNG.sync.read(png);
};
add('download-and-validate-pixels',async env=>{
  const h=await env.make('?r=F1234');await h.wait('#dnSave');
  const plain=await download(h);await h.click('.traceSwitch');const marked=await download(h);
  assert.equal(plain.width,plain.height);assert(plain.width>=1120);
  const w=plain.width;assert.equal(w,marked.width);
  const colors=[];let diff=0,bright=0;
  for(let i=0;i<4;i++){
    const u=w/2,x=(i%2)*u+Math.round(.1*u),y=Math.floor(i/2)*u+Math.round(.1*u),o=(w*y+x)*4;
    const pix=Array.from(plain.data.subarray(o,o+3));colors.push(pix.join('/'));
    const expected=[[26,83,76],[243,144,106],[113,106,154],[124,167,217]][i];
    assert(pix.every((v,j)=>Math.abs(v-expected[j])<5),'tile order or content wrong');
  }
  for(let i=0;i<plain.data.length;i+=4){
    if(Math.max(...[0,1,2].map(j=>Math.abs(plain.data[i+j]-marked.data[i+j])))>10)diff++;
    if(marked.data[i]===255&&marked.data[i+1]===245&&marked.data[i+2]===218)bright++;
    assert.equal(plain.data[i+3],255);assert.equal(marked.data[i+3],255);
  }
  assert(diff>0.01*w*w&&diff<0.12*w*w);assert(bright>0.01*w*w);
  await h.click('.traceSwitch');const plainAgain=await download(h);assert(plainAgain.data.equals(plain.data));
  return {w,colors,diff,bright,samePixelsAfterToggle:true};
});
add('public-private-share-boundary',async env=>{
  const h=await env.make('?r=F1234');await h.wait('#dnSave');await h.click('#publicArt summary');
  const links=await h.read(()=>[...document.querySelectorAll('#publicArt a')].map(a=>({url:a.href,rel:a.rel})));assert.equal(links.length,3);
  for(const l of links){
    const u=new URL(l.url);assert.equal(u.searchParams.get('u'),'https://posemosaic.pages.dev/?art=heart.2');
    assert(!/F1234|テスト作品|テスト1|data:image|pogo_|dedicated-mock|たろう/.test(decodeURIComponent(l.url)));assert(l.rel.includes('noreferrer'));
  }
  await h.click('#dnShare');await h.click('#nativeInvite');await h.click('#copyInvite');
  assert.equal(await h.read(()=>fake.clips.at(-1)),'https://pose.test/?r=F1234');
  assert.equal(await h.read(()=>fake.shared.at(-1).url),'https://pose.test/?r=F1234');
  assert.equal(await h.read(()=>fake.shared.at(-1).files),undefined);
  await h.read(()=>{navigator.clipboard.writeText=()=>Promise.reject(new Error('denied'))});await h.click('#copyInvite');await h.wait('#copyText');
  assert.equal(await h.p.inputValue('#copyText'),'https://pose.test/?r=F1234');
  return {publicLinks:links.length,codeOnlyOnExplicitInvite:true,clipboardFallback:true};
});
add('pause-countdown-on-background',async env=>{
  const h=await env.make('?r=ABCDE',{timer:3});await h.shoot(2);await waitCamera(h);await h.click('#sShot');await h.wait('#scount span');
  await h.read(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))});
  assert.deepEqual(await h.states(),['ended']);await delay(3250);
  assert.equal((await h.shots()).length,0);assert.equal(await h.read(()=>SH.data),null);
  await h.read(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
  await h.click('#sRetry');await waitCamera(h);await h.click('#sClose');
  assert.deepEqual(await h.states(),['ended','ended']);return {stoppedStreams:2};
});
add('invalid-photo-then-recover',async env=>{
  const h=await env.make('?r=ABCDE',{occupied:0});await ready(h);await h.read(()=>{
    const entry={...fake.rooms.F1234.photos[0],img:'data:image/jpeg;base64,YWJj'};fake.rooms.ABCDE.photos.push(entry);window.dispatchEvent(new Event('online'));
  });await h.wait('#retryTiles');
  assert.equal(await h.p.locator('.tcell.failed').count(),1);
  await h.read(()=>fake.rooms.ABCDE.photos[0].img=fake.rooms.F1234.photos[0].img);await h.click('#retryTiles');await filled(h,0);
  assert(!await h.vis('#netIssue'));return await counts(h);
});
add('ack-lost-after-write-recover',async env=>{
  const h=await env.make('?r=ABCDE');await ready(h);
  await h.read(()=>{
    const rpc=sb.rpc;let first=true;
    sb.rpc=async(fn,params)=>{
      const result=await rpc(fn,params);
      if(fn==='pogo_set_tile'&&first){first=false;throw new Error('Saved but acknowledgement lost')}
      return result;
    };
  });
  await take(h,1,'ふゆ');await h.click('#sUse');
  await h.p.waitForFunction(()=>$('shoot').hidden||$('sError').textContent);
  if(await h.vis('#sUse'))await h.click('#sUse');
  await h.p.waitForFunction(()=>$('shoot').hidden||$('sError').textContent);
  if(await h.vis('#sClose'))await h.click('#sClose');await filled(h,1);await ready(h);
  assert.equal(await h.read(()=>fake.writes),1,'a saved photo was re-posted');
  assert.deepEqual(await h.read(()=>mine()),[1],'successful write lost local retake rights');
  assert.equal(await h.p.locator(h.cell(1)).textContent(),'あなた');
  return await counts(h);
});
add('ack-lost-other-writer-not-mine',async env=>{
  const h=await env.make('?r=ABCDE');await ready(h);
  await h.read(()=>{
    const rpc=sb.rpc;
    sb.rpc=async(fn,params)=>{
      if(fn==='pogo_set_tile'){
        fake.rooms.ABCDE.photos.push({...fake.rooms.F1234.photos[1],idx:1,name:'ふゆ'});
        throw new Error('no acknowledgement');
      }
      return rpc(fn,params);
    };
  });
  await take(h,1,'ふゆ');await h.click('#sUse');
  await h.p.waitForFunction(()=>$('shoot').hidden||$('sError').textContent);
  assert.deepEqual(await h.read(()=>mine()),[],'another picture with same nickname was incorrectly marked as own');
  assert.equal(await h.read(()=>fake.writes),0);return await counts(h);
});
add('finished-while-polling-return-room',async env=>{
  const h=await env.make('?r=F1234',{noAuto:true});await ready(h);await h.wait('#goDone');
  await h.read(()=>{fake.statusDelay=700;window.dispatchEvent(new Event('online'))});
  assert(await h.read(()=>ROOM.pending));
  await h.click('#goDone');await h.wait('#dnBack');await h.click('#dnBack');await ready(h);
  assert(!await h.read(()=>ROOM.pending));assert(await h.read(()=>!!ROOM.poll));
  await h.read(()=>{fake.statusDelay=0;fake.rooms.F1234.photos[1].name='追加の更新';fake.rooms.F1234.photos[1].v=5000});
  await h.p.waitForFunction(()=>PICS[1]?.name==='追加の更新',null,{timeout:7000});
  return await counts(h);
});
add('large-16-png',async env=>{
  const h=await env.make('?r=ABCDE',{n:4,occupied:16});await h.wait('#dnSave',6000);
  const png=await download(h);assert.equal(png.width,png.height);assert(png.width>=2240);
  const step=png.width/4;
  for(let i=0;i<16;i++){
    const x=i%4*step+Math.floor(step/10),y=Math.floor(i/4)*step+Math.floor(step/10);
    const k=(y*png.width+x)*4,c=[...png.data.slice(k,k+3)];
    assert(c.every((x,j)=>Math.abs(x-[[26,83,76],[243,144,106],[113,106,154],[124,167,217]][i%4][j])<6));
  }
  return {size:png.width,tiles:16};
});
(async()=>{
  const browser=await launch(),result=[];
  const q=tests.filter(t=>!process.argv[3]||new RegExp(process.argv[3]).test(t.name));
  const worker=async()=>{
    while(q.length){
      const t=q.shift(),devices=[],started=Date.now(),r={name:t.name,ok:false};
      try{
        const make=async(...args)=>{const h=await open(browser,...args);devices.push(h);h.p.setDefaultTimeout(5600);return h};
        r.metrics=await t.fn({make});
        for(const h of devices){assert.deepEqual(h.errors,[]);assert.deepEqual(h.blocked,[])}
        r.ok=true;
      }catch(e){
        r.reason=e.message.slice(0,320);r.details=e.stack.slice(0,1500);
        r.errors=devices.map(h=>h.errors);
        await Promise.all(devices.map((h,i)=>h.snap('extended-'+t.name+'-'+i).catch(()=>{})));
      }finally{await Promise.all(devices.map(h=>h.cleanup()))}
      r.ms=Date.now()-started;result.push(r);console.log(r.ok?'Pass':'FAIL',t.name,r.ok?JSON.stringify(r.metrics):r.reason);
    }
  };
  try{await Promise.all(Array.from({length:+process.env.JOBS||1},worker))}finally{await browser.close()}
  fs.writeFileSync(path.join(output,'extended'+(process.argv[3]?'-subset':'')+'.json'),JSON.stringify(result,null,2));
  console.log(result.filter(x=>x.ok).length+'/'+result.length,'passed');process.exitCode=result.every(x=>x.ok)?0:1;
})().catch(e=>{console.error(e);process.exitCode=2});
