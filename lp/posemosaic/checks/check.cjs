const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {open,launch,output}=require('./harness.cjs');
const tests=[];
function spec(desc,fn,url='?r=ABCDE',options={}){tests.push({desc,fn,url,options})}
spec('create-4x4',async h=>{
  await h.click('#goMake');await h.wait('#mkGrid');
  assert.equal(await h.p.locator('#mkGrid [data-m]').count(),6,'6 marks available');
  await h.click('[data-m="star"]');await h.click('[data-n="4"]');
  if(await h.vis('#mTitle'))await h.p.fill('#mTitle','テスト部屋');
  await h.click('#doMake');await h.wait(h.cell(15));
  const c=await h.read(()=>fake.created);
  assert.equal(c.p_cols,4);assert.equal(c.p_rows,4);assert.equal(c.p_mark,'star');
  assert.equal(await h.p.locator('#tgrid [data-i]').count(),16);
  assert.equal(await h.read(()=>fake.cameraCalls.length),0);
},'');
spec('manual-entry-recent',async h=>{
  if(!await h.vis('#joinCode'))await h.p.getByRole('button',{name:/参加|コード/}).first().click();
  await h.p.fill('#joinCode','ab');await h.p.press('#joinCode','Enter');
  assert.equal(await h.read(()=>fake.calls.filter(c=>c.method==='pogo_status'&&c.code==='AB').length),0);
  await h.p.fill('#joinCode','abcde');await h.p.press('#joinCode','Enter');await h.wait(h.cell(3));
  assert.equal(new URL(h.p.url()).searchParams.get('r'),'ABCDE');
  await h.click('#rmHome');await h.wait('[data-c="ABCDE"]');await h.click('[data-c="ABCDE"]');await h.wait(h.cell(3));
  const codes=await h.read(()=>JSON.parse(localStorage.pogo_recent).map(x=>x.c));
  assert.deepEqual(codes,['ABCDE','OLD03']);
},'');
spec('hash-link-3x3',async h=>{
  await h.wait(h.cell(8));assert.equal(await h.p.locator('#tgrid [data-i]').count(),9);
  assert.equal(await h.read(()=>fake.cameraCalls.length),0);assert.equal(await h.read(()=>fake.writes),0);
},'#bcdef');
spec('reserved-tile',async h=>{
  await h.wait(h.cell(0));await h.p.waitForTimeout(180);
  if(!await h.p.locator(h.cell(0)).isDisabled())await h.click(h.cell(0));
  assert.equal(await h.read(()=>fake.cameraCalls.length),0,'another participant’s tile opened camera');
  assert.equal((await h.shots()).length,0);
});
spec('capture-retake-post-safely',async h=>{
  await h.shoot();await h.shot();
  assert.equal((await h.shots()).length,0,'never post on capture');
  await h.click('#sRe');await h.wait('#sShot');await h.shot();
  assert.equal((await h.shots()).length,0,'never post on retake');
  await h.click('#sUse');
  await h.p.waitForFunction(()=>fake.writes===1&&document.querySelector('#shoot').hidden);
  const shots=await h.shots();assert.equal(shots.length,1);const s=shots[0];
  assert.equal(s.code,'ABCDE');assert.equal(s.idx,1);assert(s.isJpeg&&s.len>500&&s.tok,'existing token and photo data');
  assert.deepEqual(await h.read(()=>JSON.parse(localStorage.pogo_mine2)),{OLD03:[2],ABCDE:[1]});
  assert.equal(await h.read(()=>fake.rooms.ABCDE.photos[0].name),'テスト1');
  assert((await h.states()).every(s=>s==='ended'),'track still active after confirmation');
});
spec('anonymous-photo',async h=>{
  await h.shoot();await h.shot();await h.click('#sUse');await h.p.waitForFunction(()=>fake.writes===1);
  assert.equal((await h.shots())[0].name,null);
},'?r=ABCDE',{named:false});
spec('preview-locked',async h=>{
  await h.shoot();await h.shot();await h.snap('preview');
  const can=await h.p.locator('#sShot').evaluate(e=>{let r=e.getBoundingClientRect();return !e.disabled&&r.width>0&&r.height>0&&e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))});
  assert.equal(can,false,'review screen still accepts shutter input');
});
spec('cancel-timer-and-shoot',async h=>{
  await h.shoot();await h.click('#sTimer');assert.equal(await h.read(()=>JSON.parse(localStorage.pogo_timer)),3);
  await h.click('#sShot');await h.wait('#scount span');await h.click('#sShot');assert.equal(await h.vis('#scount span'),false,'cancel timer');
  await h.shot();assert.equal((await h.shots()).length,0);
  await h.click('#sRe');await h.wait('#sShot');await h.click('#sTimer');
  assert.equal(await h.read(()=>JSON.parse(localStorage.pogo_timer)),10);await h.click('#sShot');await h.wait('#scount span');await h.click('#sClose');
  assert.equal(await h.vis('#scount span'),false);
  assert((await h.states()).every(s=>s==='ended'));
});
spec('late-camera-permission',async h=>{
  await h.shoot(1,false);await h.p.waitForFunction(()=>fake.cameraCalls.length>0);
  await h.click('#sClose');await h.p.waitForTimeout(850);
  assert((await h.states()).every(s=>s==='ended'),'camera remained active when permission arrived after closing');
},'?r=ABCDE',{cameraDelay:600});
spec('camera-flip',async h=>{
  await h.shoot();await h.click('#sFlip');
  await h.p.waitForFunction(()=>fake.cameraCalls.length>1&&fake.tracks.length===2&&document.querySelector('#svid').readyState>=2);
  assert.deepEqual(await h.states(),['ended','live']);await h.click('#sClose');
  assert.deepEqual(await h.states(),['ended','ended']);
});
spec('camera-denied',async h=>{
  await h.shoot(1,false);await h.p.waitForTimeout(240);
  assert.equal(await h.read(()=>fake.tracks.length),0);
  assert.equal((await h.shots()).length,0);
  if(await h.vis('#sClose'))await h.click('#sClose');
  await h.wait(h.cell(1));
},'?r=ABCDE',{denyCamera:true});
spec('network-error-retry',async h=>{
  await h.shoot();await h.shot();await h.click('#sUse');await h.wait('#sUse');
  assert.equal(await h.read(()=>fake.writes),0);
  assert.deepEqual(await h.read(()=>JSON.parse(localStorage.pogo_mine2)),{OLD03:[2]});
  await h.read(()=>{fake.failSet=false});await h.click('#sUse');await h.p.waitForFunction(()=>fake.writes===1);
  assert.equal(await h.read(()=>fake.shots.length),2);assert.equal(await h.read(()=>fake.rooms.ABCDE.photos[0].name),'テスト1');
},'?r=ABCDE',{failSet:true});
spec('race-occupied-during-shoot',async h=>{
  await h.shoot();await h.shot();await h.read(()=>fake.rooms.ABCDE.photos.push({...fake.rooms.ABCDE.photos[0],name:'直前の参加者',idx:1}));
  await h.click('#sUse');await h.p.waitForTimeout(200);
  assert.equal(await h.read(()=>fake.writes),0);
  assert.deepEqual(await h.read(()=>JSON.parse(localStorage.pogo_mine2)),{OLD03:[2]});
  assert.equal(await h.read(()=>fake.rooms.ABCDE.photos[1].name),'直前の参加者');
});
spec('double-send',async h=>{
  await h.shoot();await h.shot();await h.p.locator('#sUse').evaluate(b=>{b.click();b.click()});await h.p.waitForTimeout(530);
  assert.equal(await h.read(()=>fake.writes),1);assert.equal((await h.shots()).length,1);
},'?r=ABCDE',{writeDelay:300});
spec('invite-no-public-post',async h=>{
  await h.click('#rmShare');await h.p.waitForTimeout(200);
  const x=await h.vis('[data-k="x"]');
  const copy='[data-k="copy"], #copyInvite, #copyLink';
  if(await h.vis(copy))await h.click(copy);
  else if(await h.p.getByRole('button',{name:/コピー/}).count())await h.p.getByRole('button',{name:/コピー/}).first().click();
  const links=await h.read(()=>fake.clips.concat(fake.shared.map(s=>s.url||s.text)));
  assert(links.some(x=>x?.includes('r=ABCDE')),'no private invite destination');
  assert.equal(x,false,'X button exposes a private room via a public feed');
});
const done=async h=>{
  if(!await h.vis('#vDone')){
    await h.wait('#vDone:visible, #goDone:visible');
    if(await h.vis('#goDone')&&!await h.vis('#vDone'))await h.click('#goDone');
  }await h.wait('#dnSave');
};
spec('public-links-shape-only',async h=>{
  await done(h);const refs=await h.read(()=>[...document.querySelectorAll('#publicArt a')].map(a=>decodeURIComponent(a.href)));
  assert.equal(refs.length,3);for(const ref of refs){assert(ref.includes('art=heart.2'));assert(!/F1234|テスト作品|テスト1|data:image/.test(ref),'public link contains non-public data')}
},'?r=F1234');
spec('download-png',async h=>{
  await done(h);await h.click('#dnSave');await h.wait('#imDl');
  const [download]=await Promise.all([h.p.waitForEvent('download'),h.click('#imDl')]);const buffer=fs.readFileSync(await download.path());assert.equal(buffer.toString('ascii',1,4),'PNG');
  assert(buffer.readUInt32BE(16)>=720&&buffer.readUInt32BE(20)>=720);await h.click('#imX');await h.click('#dnBack');await h.wait(h.cell(0));
},'?r=F1234');
spec('share-image-private',async h=>{
  await done(h);await h.click('#dnSave');await h.click('#imSh');
  const x=await h.read(()=>fake.shared[0]);assert.equal(x.files[0].type,'image/png');assert.equal(x.files.length,1);
  assert(!JSON.stringify(x).includes('F1234'),'shared file name or share text contains room access code');
},'?r=F1234');
spec('public-art-no-rpc',async h=>{
  await h.wait('#artPrint');assert.equal(await h.read(()=>fake.calls.filter(x=>x.method.startsWith('pogo')).length),0);
},'?art=smile.4');
spec('missing-image-incomplete',async h=>{
  await h.p.waitForFunction(()=>fake.calls.some(x=>x.method==='pogo_tile_img'));
  await h.p.waitForTimeout(1000);
  assert.equal(await h.vis('#vDone'),false,'completed picture was offered before all tiles decoded');
  assert.equal(await h.vis('#goDone'),false);
  assert.equal(await h.p.locator('#tgrid [data-i="0"].empty').count(),0,'occupied tile must not be offered for shooting');
},'?r=F1234',{failedImage:[0]});
spec('late-image-next-room',async h=>{
  await h.p.waitForFunction(()=>fake.calls.some(x=>x.method==='pogo_tile_img'));
  await h.click('#rmHome');
  if(!await h.vis('#joinCode'))await h.p.getByRole('button',{name:/参加|コード/}).first().click();
  await h.p.fill('#joinCode','BCDEF');await h.p.press('#joinCode','Enter');await h.wait(h.cell(8));
  await h.p.waitForTimeout(1300);assert.equal(new URL(h.p.url()).searchParams.get('r'),'BCDEF');
  const state=await h.read(()=>({title:ROOM.title,total:ROOM.total,filled:ROOM.filled,indices:Object.keys(PICS)}));
  assert.deepEqual(state,{title:'テスト作品B',total:9,filled:0,indices:[]},'late request from room A modified room B');
},'?r=ABCDE',{imageDelay:1000});
spec('network-status-error',async h=>{
  await h.p.waitForTimeout(430);assert.equal(await h.read(()=>fake.writes),0);
  assert.equal(await h.read(()=>JSON.parse(localStorage.pogo_recent)[0].c),'OLD03');
  assert.equal(new URL(h.p.url()).searchParams.get('r'),'ABCDE','temporary error lost room link');
  assert.equal(await h.vis('#vRoom')||await h.vis('#vHome')||await h.p.getByText(/再試行|もう一度|再読み込|やりなおし|再接続|読み直/).first().isVisible(),true,'no error recovery UI');
},'?r=ABCDE',{failStatus:true});
spec('status-throw',async h=>{
  await h.p.waitForTimeout(500);assert.deepEqual(h.errors,[],'unhandled status rejection');
  assert.equal(await h.read(()=>fake.writes),0);
},'?r=ABCDE',{failStatus:'throw'});
spec('compact-preview',async h=>{
  await h.shoot();await h.shot();await h.snap('compact');
  for(const id of ['sUse','sRe']){
    const r=await h.p.locator('#'+id).boundingBox();assert(r&&r.y>=0&&r.y+r.height<=568&&r.x>=0&&r.x+r.width<=320,'review buttons outside viewport');
    assert(await h.p.locator('#'+id).evaluate(e=>{const b=e.getBoundingClientRect();return e.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))}),'review buttons covered');
  }
},'?r=ABCDE',{width:320,height:568});
spec('free-poses-guided',async h=>{
  await h.shoot(4);const tip=await h.p.locator('#sTip').textContent();
  assert(/自由|すきな|好きな|フリー/.test(tip),'unmarked tile prompts users to follow an invisible line');
  await h.wait('#sShot');
  assert.match(await h.p.textContent('#sHint'),/指ハート/);
},'?r=BCDEF');
spec('free-count-and-moon-poses',async h=>{
  await h.click('#goMake');await h.click('[data-m="moon"]');
  assert.match(await h.p.textContent('#makeHint'),/2マス/);
  await h.click('#doMake');await h.wait(h.cell(3));
  assert.equal(await h.p.locator('#tgrid .free').count(),2);
  for(const [i,idea] of [[1,/左/],[3,/寝たふり/],[0,/線は写りません/]]){
    await h.shoot(i);await h.wait('#sShot');
    assert.match(await h.p.textContent('#sHint'),idea);
    assert(await h.read(()=>document.getElementById('sHint').getBoundingClientRect().height<26));
    await h.click('#sClose');
  }
  assert.equal(await h.read(()=>fake.writes),0);
},'',{width:320,height:568});
spec('leave-before-complete',async h=>{
  await h.wait('#goDone');await h.click('#rmHome');await h.p.waitForTimeout(1100);assert(await h.vis('#vHome'),'stale animation redirected user after leaving room');
},'?r=F1234',{reducedMotion:'no-preference'});
spec('save-dialog-focus-and-share-retry',async h=>{
  await done(h);await h.click('#dnSave');await h.wait('#imX');
  for(let i=0;i<5;i++){
    assert(await h.read(()=>document.activeElement.closest('.img-ov')!==null));
    await h.p.keyboard.press('Tab');
  }
  await h.read(()=>{Object.defineProperty(navigator,'share',{value:async()=>{throw new Error('unavailable')}})});
  await h.click('#imSh');await h.wait('.img-ov [role=alert]');
  await h.p.keyboard.press('Escape');
  assert.equal(await h.read(()=>document.activeElement.id),'dnSave');
},'?r=F1234');
spec('camera-denial-file-crop',async h=>{
  await h.shoot(1,false);await h.wait('#sPick');
  const jpeg=await h.read(()=>fake.rooms.ABCDE.photos[0].img.split(',')[1]);
  await h.p.setInputFiles('#sFile',{name:'sample.jpg',mimeType:'image/jpeg',buffer:Buffer.from(jpeg,'base64')});
  await h.wait('#sZoom');await h.p.press('#sZoom','ArrowRight');
  await h.click('#sCropDone');await h.click('#sToggle');await h.wait('#sGroup');
  await h.click('#sRe');await h.wait('#sCrop');await h.click('#sClose');
  assert.equal((await h.shots()).length,0);
  assert.equal(await h.read(()=>SH.data),null);
},'?r=ABCDE',{denyCamera:true});
(async()=>{
  const browser=await launch();let result=[];
  const q=tests.filter(t=>process.argv[3]?new RegExp(process.argv[3]).test(t.desc):true);
  async function worker(){
    while(q.length){
      const t=q.shift();let h,r={name:t.desc,ok:false};const started=Date.now();
      try{
        h=await open(browser,t.url,t.options);await t.fn(h);assert.deepEqual(h.errors,[]);assert.deepEqual(h.blocked,[]);r.ok=true
      }catch(e){r.reason=e.message.split('\n').filter(Boolean)[0];r.details=e.message.slice(0,1000);if(h){
        r.errors=h.errors;r.blocked=h.blocked;
        await h.snap('fail-'+t.desc).catch(()=>{});
      }}finally{if(h)await h.cleanup()}
      r.ms=Date.now()-started;result.push(r);console.log(r.ok?'OK':'FAIL',t.desc,r.reason||'');
    }
  }
  try{await Promise.all(Array.from({length:+process.env.JOBS||1},worker))}finally{await browser.close()}
  fs.writeFileSync(path.join(output,'report'+(process.argv[3]?'-subset':'')+'.json'),JSON.stringify(result,null,2));
  console.log(result.filter(x=>x.ok).length+'/'+result.length,'scenarios passed');process.exitCode=result.every(x=>x.ok)?0:1;
})().catch(err=>{console.error(err);process.exitCode=2});
