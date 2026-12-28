import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html = name=>readFileSync(new URL('../lp/'+name+'/public/index.html',import.meta.url),'utf8');
const koi=html('koi'),mado=html('mado');
const fn=(s,k)=>s.split('\n').find(l=>l.startsWith('function '+k+'('));
test('恋のしるべの相性が診断の順番に依存しない',()=>{
 const codes=Array.from(new Set([...koi.matchAll(/^\s*([PW][TA][CF][RS]):/gm)].map(m=>m[1])));
 assert.equal(codes.length,16);
 const compat=runInNewContext([fn(koi,'hash'),fn(koi,'compat'),'compat'].join('\n'));
 for(const a of codes)for(const b of codes){
  const n=compat(a,b,'そら','ゆう');
  assert.ok(Number.isInteger(n)&&n>=0&&n<=100);
  assert.equal(n,compat(b,a,'ゆう','そら'));
 }
});
test('前世診断の月末と、年を入力しない2月29日',()=>{
 const days=runInNewContext(fn(mado,'daysFor')+'\ndaysFor');
 assert.deepEqual(Array.from({length:12},(_,i)=>days(i+1)),[31,29,31,30,31,30,31,31,30,31,30,31]);
});
test('診断の初期HTMLと本体の誘導経路が対応している',()=>{
 const app=readFileSync(new URL('../site/index.html',import.meta.url),'utf8');
 for(const [name,s] of [['koi',koi],['mado',mado]]){
  const initial=s.split('<script')[0];
  assert.match(initial,/<h1\b/);assert.match(initial,/よくある質問/);
  for(const pos of name==='mado'?['home','result','group']:['home','result']){
   const from="'"+name+'_'+pos+"'";
   assert.ok(s.includes(from)&&app.includes(from),from);
  }
 }
});
