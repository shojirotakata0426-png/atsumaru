const { chromium, webkit }=require('playwright');
const { init }=require('./mock.cjs');
const fs=require('node:fs'), path=require('node:path');
const project=process.argv[2]||'chromium',base=path.resolve(__dirname,'../public');
if(!['chromium','webkit'].includes(project))throw new Error('Choose chromium or webkit');
const output=path.join(__dirname,'results',project);
fs.mkdirSync(output,{recursive:true});
const host='https://pose.test';
const cache=new Map();
async function open(browser,url='',opts={}) {
  const {width=390,height=844,reducedMotion='reduce',...params}=opts;
  const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1.5,isMobile:true,hasTouch:true,reducedMotion,serviceWorkers:'block',acceptDownloads:true,locale:'ja-JP'});
  const errors=[],blocked=[];
  await ctx.route('**/*',async route=>{
    const u=new URL(route.request().url());
    if(u.protocol==='blob:'&&u.origin===host)return route.continue();
    if(u.origin===host){
      const f=path.resolve(base,'.'+(u.pathname==='/'?'/index.html':u.pathname));
      if(f.startsWith(base+'/')&&fs.existsSync(f)&&fs.statSync(f).isFile()){
        if(!cache.has(f))cache.set(f,fs.readFileSync(f));
        const type={'.html':'text/html;charset=utf-8','.js':'application/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'}[path.extname(f)];
        if(!f.includes('supabase'))return route.fulfill({status:200,contentType:type,body:cache.get(f)});
      }
    }
    if(u.pathname.includes('supabase')&&route.request().resourceType()==='script')return route.fulfill({contentType:'application/javascript',body:'/* mock injected */'});
    if(u.pathname.includes('/rest/v1/rpc/')){
      const packet=await route.request().frame().evaluate(async ([fn,args])=>fake.rpc(fn,args),[u.pathname.split('/').pop(),route.request().postDataJSON()]);
      return route.fulfill({status:packet.error?500:200,json:packet.error??packet.data,headers:{'access-control-allow-origin':'*'}});
    }
    // Only local blob: URLs may continue. No network access. Any other remote requests are refused.
    if(['fetch','xhr','document'].includes(route.request().resourceType()))blocked.push(u.origin+u.pathname);
    return route.abort();
  });
  await ctx.addInitScript(init,params);
  const p=await ctx.newPage();p.setDefaultTimeout(6500);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('dialog',dialog=>dialog.accept());
  await p.goto(host+'/'+url,{waitUntil:'domcontentloaded'});
  const click=selector=>p.locator(selector).first().click();
  const vis=selector=>p.locator(selector).first().isVisible();
  const wait=(selector,timeout=5200)=>p.locator(selector).first().waitFor({state:'visible',timeout});
  const read=fn=>p.evaluate(fn);
  const cell=i=>'#tgrid [data-i="'+i+'"]';
  const shots=()=>read(()=>fake.shots);
  const shoot=async (i=1,ready=true)=>{
    await click(cell(i));
    await wait('#shoot');
    if(ready)await p.waitForFunction(()=>{const v=document.querySelector('#svid');return v.videoWidth&&v.readyState>=2});
  };
  const shot=async()=>{await click('#sShot');await wait('#sUse',5000)};
  const snap=name=>p.screenshot({path:path.join(output,name+'.png'),scale:'css'});
  const states=()=>read(()=>fake.tracks.map(t=>t.readyState));
  const cleanup=()=>ctx.close();
  return {ctx,p,errors,blocked,click,vis,wait,read,cell,shoot,shot,shots,snap,states,cleanup};
}
const launch=()=> (project==='webkit'?webkit:chromium).launch({
  executablePath:process.env.PM_BROWSER_PATH||undefined,headless:true
});
module.exports={project,base,open,launch,output};
