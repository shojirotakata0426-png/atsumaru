const url=Deno.env.get('SUPABASE_URL')!, key=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const headers={'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'authorization,apikey,content-type,x-client-info','Access-Control-Allow-Methods':'POST,OPTIONS','Cache-Control':'no-store'};
const respond=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
class Failure extends Error{status:number;constructor(msg:string,status=400){super(msg);this.status=status}}
const uuid=(v:unknown):v is string=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
async function db(table:string,params:Record<string,string>={},method='GET',body?:unknown){
 const res=await fetch(url+'/rest/v1/'+table+'?'+new URLSearchParams(params),{method,headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json',Prefer:'return=representation'},body:body===undefined?undefined:JSON.stringify(body)});
 if(!res.ok){if(res.status===409)throw new Failure('このパネルは埋まっています。更新してください。',409);throw new Failure('保存処理に失敗しました。',500)}return await res.json();
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{headers});
 if(req.method!=='POST')return respond({ok:true,service:'pose-art-api'});
 try{
 const token=req.headers.get('Authorization');if(!token?.startsWith('Bearer '))throw new Failure('ログインが必要です',401);
 const ar=await fetch(url+'/auth/v1/user',{headers:{apikey:key,Authorization:token}});if(!ar.ok)throw new Failure('ログインが必要です',401);const u=await ar.json();const uid=u.id;if(!uuid(uid))throw new Failure('ログインが必要です',401);
 const raw=await req.text();if(raw.length>460000)throw new Failure('写真が大きすぎます',413);const b=JSON.parse(raw);
 const R='pose_art_rooms',M='pose_art_members',T='pose_art_tiles',I='pose_art_invites';
 if(b.action==='list'){const pub=await db(R,{is_public:'eq.true',select:'id,shape,grid,is_public,created_at',order:'created_at.desc',limit:'50'});const own=await db(R,{owner:'eq.'+uid,select:'id,shape,grid,is_public,created_at',order:'created_at.desc',limit:'50'});const memberships=await db(M,{member:'eq.'+uid,select:'room',limit:'100'});const joined=memberships.length?await db(R,{id:'in.('+memberships.map((m:any)=>m.room).join(',')+')',select:'id,shape,grid,is_public,created_at'}):[];return respond([...new Map([...own,...joined,...pub].map((r:any)=>[r.id,r])).values()])}
 if(b.action==='create'){if(!['heart','star','smile'].includes(b.shape)||!(b.grid===2||(b.shape==='smile'&&b.grid===4)))throw new Failure('お題が無効です');const recent=await db(R,{owner:'eq.'+uid,created_at:'gte.'+new Date(Date.now()-86400000).toISOString(),select:'id',limit:'10'});if(recent.length>=10)throw new Failure('今日は作成上限に達しました',429);const [r]=await db(R,{},'POST',{owner:uid,shape:b.shape,grid:b.grid,is_public:b.is_public===true});const [i]=await db(I,{},'POST',{room:r.id});return respond({room:r,code:i.code})}
 if(b.action==='join'){if(!uuid(b.code))throw new Failure('合言葉を確認してください');const [i]=await db(I,{code:'eq.'+b.code,select:'room'});if(!i)throw new Failure('合言葉が違います',404);const [m]=await db(M,{room:'eq.'+i.room,member:'eq.'+uid});if(!m)try{await db(M,{},'POST',{room:i.room,member:uid})}catch(e){if(!(e instanceof Failure)||e.status!==409)throw e}return respond({room:i.room})}
 if(!uuid(b.room))throw new Failure('作品が見つかりません',404);const [r]=await db(R,{id:'eq.'+b.room});if(!r)throw new Failure('作品が見つかりません',404);
 const owner=r.owner===uid;const [member]=await db(M,{room:'eq.'+r.id,member:'eq.'+uid,select:'member'});if(!owner&&!member&&!r.is_public)throw new Failure('招待が必要です',403);
 if(b.action==='get'){const tiles=await db(T,{room:'eq.'+r.id,select:'slot,author,image,approved'});const visible=tiles.map((t:any)=>({slot:t.slot,mine:t.author===uid,approved:t.approved,image:!r.is_public||owner||t.author===uid||t.approved?t.image:null}));const [i]=owner?await db(I,{room:'eq.'+r.id}):[];return respond({room:{id:r.id,shape:r.shape,grid:r.grid,is_public:r.is_public},owner,code:i?.code||null,tiles:visible})}
 if(!Number.isInteger(b.slot)||b.slot<0||b.slot>=r.grid*r.grid)throw new Failure('パネルが無効です');
 const filters={room:'eq.'+r.id,slot:'eq.'+b.slot};
 if(b.action==='upload'){if(typeof b.image!=='string'||b.image.length>450000||!/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(b.image))throw new Failure('JPEG写真を選択してください');await db(T,{},'POST',{room:r.id,slot:b.slot,author:uid,image:b.image,approved:!r.is_public});return respond({ok:true})}
 if(b.action==='delete'){const [t]=await db(T,filters);if(!t||(!owner&&t.author!==uid))throw new Failure('削除権限がありません',403);await db(T,filters,'DELETE');return respond({ok:true})}
 if(b.action==='approve'){if(!owner)throw new Failure('承認権限がありません',403);await db(T,filters,'PATCH',{approved:true});return respond({ok:true})}
 throw new Failure('操作が無効です');
 }catch(e){return respond({error:e instanceof Failure?e.message:'処理できませんでした。'},e instanceof Failure?e.status:400)}
});