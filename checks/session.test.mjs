import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

// 実際の起動と登録のハンドラを読み込む。外部通信・実アカウントは使わない。
const html=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
function section(a,b){
  const start=html.indexOf(a),end=html.indexOf(b,start+1);
  assert.ok(start!==-1&&end>start,'index.html の対象範囲を確認: '+a);
  return html.slice(start,end);
}
const src=section('// 読み取りだけを再試行する。','// あそびば経由でも、通常どおり')
  +section("$('onbGo').onclick=async", 'function issuePassport()');

function app(){
  const values=new Map(),timers=new Map(),events={},nodes=new Map(),calls=[];
  let index=0;
  const el=id=>{
    if(!nodes.has(id))nodes.set(id,{
      id,value:'sample',textContent:'',classList:{add(){},remove(){}},
      remove(){nodes.delete(this.id)},querySelector:sel=>el(id+sel)
    });
    return nodes.get(id);
  };
  const listen=(name,fn)=>{(events[name]??=[]).push(fn)};
  const fake={
    AtsumaruRuntime:{guardIdentity(){}},window:null,document:{hidden:false,addEventListener:listen,body:{appendChild:b=>nodes.set(b.id,b)},
      createElement:()=>el('element'+(++index))},
    navigator:{onLine:true},addEventListener:listen,
    $:id=>nodes.get(id),esc:v=>v,requestAnimationFrame:fn=>fn(),
    localStorage:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)},
    XF_AUTH:'session',location:{search:'',replace:url=>calls.push('redirect'+url)},URLSearchParams,
    AbortController,setTimeout:(fn,delay)=>{timers.set(++index,{fn,delay});return index},
    setInterval:()=>{},clearTimeout:id=>timers.delete(id),
    loadPop:()=>calls.push('pop'),renderMe:()=>calls.push('render'),updateChrome(){},
    goOnline:()=>calls.push('join'),showOnb:()=>calls.push('signup'),
    editMode:false,obStep:2,obValid1:()=>true,me:null,selEmoji:'av:0',pendingPhoto:null,
    issuePassport:async()=>{},afterSignup:()=>calls.push('invite'),sfx:{win(){}},track(){},toast(){},
    account:null,profile:null,claims:null,error:null,
    sb:{auth:{
      getSession:async()=>{calls.push('get');return {data:{session:fake.account?{user:{id:fake.account}}:null},error:fake.error}},
      getClaims:async()=>({data:{claims:{sub:fake.claims??fake.account}}}),
      signInAnonymously:async()=>{calls.push('anonymous');fake.account='new';return {data:{session:{user:{id:'new'}}}}}
    },from(name){
      assert.equal(name,'profiles');
      return {select(){return this},eq(_field,val){this.id=val;return this},
        abortSignal(signal){fake.signal=signal;return this},
        maybeSingle(){calls.push('read');return fake.response??{data:fake.profile}},
        insert(row){calls.push('insert');this.id=row.id;return this},update(){calls.push('update');return this},
        single(){return {data:{id:this.id,handle:'sample'}}}
      }
    }}
  };
  fake.window=fake;
  for(const id of ['onbGo','onbName','onbHandle','onbBio','onbErr','onb'])el(id);
  runInNewContext(src,fake);
  // sync() の定期実行はタイマー一覧から除く。
  timers.clear();
  return Object.assign(fake,{values,timers,calls,submit:()=>el('onbGo').onclick(),
    event:name=>Promise.all(events[name].map(fn=>fn({persisted:true}))),
    tick:delay=>{
      const record=[...timers.entries()].find(([,v])=>v.delay===delay);
      assert.ok(record,'timer '+delay);timers.delete(record[0]);return record[1].fn()
    }
  });
}
const flush=()=>new Promise(resolve=>setImmediate(resolve));

test('古い端末記録を表示せず、現在の本人とプロフィールが一致した後だけ入室する', async()=>{
  const a=app();
  a.values.set('am_me1',JSON.stringify({id:'old',handle:'old'}));a.values.set('session','1');
  a.account='current';a.profile={id:'current',handle:'current',bio:'test'};
  const p=a.boot();
  assert.equal(a.me,null);
  await p;
  assert.equal(a.me.id,'current');
  assert.deepEqual(JSON.parse(a.values.get('am_me1')),{id:'current',handle:'current'});
  assert.equal(a.timers.size,0);
  await a.boot();await a.event('online');
  assert.equal(a.calls.filter(c=>c==='join').length,1);
});

test('本人確認とプロフィールの不一致・確認中の別タブ切替を拒否', async()=>{
  for(const reason of ['claims','profile','tab']){
    const a=app();
    a.account='one';a.profile={id:reason==='profile'?'two':'one',handle:'one'};
    if(reason==='claims')a.claims='two';
    if(reason==='tab'){
      let deliver;
      a.response=new Promise(resolve=>{deliver=resolve});
      const task=a.boot();await flush();a.account='two';deliver({data:a.profile});await task;
    }else await a.boot();
    assert.equal(a.me,null);assert.ok(a.$('bootErr'));
    assert.ok(!a.calls.includes('join')&&!a.calls.includes('signup'));assert.ok(!a.values.has('am_me1'));
  }
});

test('認証エラーや未確定のセッションでは新規登録せず、再試行回数に上限がある', async()=>{
  for(const reason of ['network','token']){
    const a=app();
    if(reason==='network')a.error=Error('offline');else a.values.set('session','1');
    await a.boot();
    for(const t of [1500,3000,6000,10000,15000,20000])await a.tick(t);
    assert.equal(a.timers.size,0);assert.ok(a.$('bootErr'));
    assert.ok(!a.calls.includes('signup'));
    a.error=null;a.account='me';a.profile={id:'me',handle:'sample'};
    await a.$('bootErr').querySelector('button').onclick();await flush();
    assert.equal(a.me.id,'me');assert.ok(!a.$('bootErr'));
  }
});

test('オフライン時に送信せず、接続復帰と画面復帰が重なっても再試行は一回',async()=>{
  const a=app();a.navigator.onLine=false;
  await a.boot();assert.deepEqual(a.calls,[]);assert.equal(a.timers.size,0);
  a.navigator.onLine=true;a.account='one';a.profile={id:'one',handle:'a'};
  await Promise.all([a.event('online'),a.event('pageshow'),a.boot(true)]);await flush();
  assert.equal(a.calls.filter(c=>c==='read').length,1);assert.equal(a.timers.size,0);
});

test('遅いプロフィールの取得を中断し、期限後に古い値を返しても採用しない',async()=>{
  const a=app();a.account='one';let finish;
  a.response=new Promise(resolve=>{finish=resolve});
  const task=a.boot();await flush();a.tick(8000);await task;
  assert.ok(a.signal.aborted);assert.equal(a.timers.size,1);
  a.response={data:{id:'one',handle:'new'}};await a.boot(true);
  finish({data:{id:'one',handle:'late'}});await flush();
  assert.equal(a.me.handle,'new');assert.equal(a.timers.size,0);assert.equal(a.calls.filter(c=>c==='join').length,1);
});

test('アカウントの復旧案内と招待制の導線は維持',async()=>{
  const a=app();a.values.set('am_me1',JSON.stringify({id:'former',handle:'former'}));
  await a.boot();assert.ok(a.$('lostOv'));assert.ok(!a.calls.includes('signup'));
  await a.submit();assert.ok(!a.calls.includes('anonymous'));
  a.$('lostOv').querySelector('#loNew').onclick();assert.ok(a.calls.includes('signup'));
  const b=app();b.earlyUser='account';await b.boot();assert.ok(b.calls.includes('redirect/early'));
  assert.ok(!b.calls.includes('signup'));
});

test('プロフィール編集時の通信失敗・失効・別アカウントで匿名ユーザーを作らない',async()=>{
  for(const user of [null,'other','network']){
    const a=app();a.editMode=true;a.me={id:'original'};a.account=user;
    if(user==='network')a.error=Error('offline');
    await a.submit();
    assert.equal(a.me.id,'original');assert.ok(a.$('onbErr').textContent);
    assert.ok(!a.calls.some(c=>['anonymous','insert','update'].includes(c)));
  }
});

test('新規・発行途中・既存プロフィールに合わせて保存し、招待処理を一度だけ通す',async()=>{
  for(const initial of ['new','pending','existing']){
    const a=app();if(initial!=='new')a.account=initial;
    if(initial==='existing'){a.me={id:initial};a.editMode=true}else await a.boot();
    await a.submit();
    assert.equal(a.me.id,initial);
    const count=name=>a.calls.filter(c=>c===name).length;
    assert.equal(count('anonymous'),initial==='new'?1:0);
    assert.equal(count('invite'),initial==='existing'?0:1);
    assert.equal(count('insert'),initial==='existing'?0:1);
    assert.equal(count('update'),initial==='existing'?1:0);
  }
});
