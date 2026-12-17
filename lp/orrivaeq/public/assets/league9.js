/* Q47 Open. Local, monthly skill estimate, separate from Atsumaru account scores. */
window.season9=(()=>{
 const $=id=>document.getElementById(id),d=new Date(Date.now()+9*3600000)
 const month=d.toISOString().slice(0,7),key='orrivaeq.open.'+month
 let data={rating:1000,runs:0,wins:0,streak:0,best:1000}
 try{const old=JSON.parse(localStorage.getItem(key));if(old&&Object.keys(data).every(k=>Number.isFinite(old[k])&&old[k]>=0))data=old}catch{}
 const title=r=>r>=1350?'頂点の覇者':r>=1190?'サーキットの星':r>=1100?'紅の疾走者':r>=1040?'追い抜きの名手':r>=950?'ルーキー':'挑戦者'
 const panel=document.createElement('details')
 panel.id='league9'
 panel.innerHTML='<summary><span></span><strong></strong></summary><article><div></div>自由参加レースで相手のレートと順位に応じて変動。月ごとに1000からスタート。称号は1040・1100・1190・1350で昇格。招待限定・鬼ごっこは対象外。<br>この端末だけの記録です。</article>'
 $('openBrowse').after(panel)
 const ribbon=document.createElement('div');ribbon.id='score9';$('times').after(ribbon)
 function draw(){
   panel.querySelector('span').textContent=month.slice(5)+'月シーズン　/　'+title(data.rating)
   panel.querySelector('strong').textContent=data.rating+' RP ＋'
   panel.querySelector('article div').textContent=data.runs+' 戦　'+data.wins+' 勝　最高 '+data.best+' RP'
 }
 function score(rows,me,err){
   ribbon.hidden=true
   if(err||!window.openGrid.rated||!rows.some(r=>r.time))return
   let total=0
   const self=rows[me].time||Infinity
   rows.forEach((r,i)=>{
    if(i===me)return
    const other=r.time||Infinity
    const expected=1/(1+10**(((r.rating||1000)-data.rating)/400))
    total+= (self<other?1:self===other?.5:0)-expected
   })
   const change=Math.round(40*total/(rows.length-1))
   const win=self<Infinity&&rows.every((r,i)=>i===me||!r.time||r.time>self)
   const before=data.rating
   data.rating=Math.min(3000,Math.max(100,before+change));data.runs++
   data.streak=win?data.streak+1:0;data.wins+=+win;data.best=Math.max(data.rating,data.best)
   try{localStorage.setItem(key,JSON.stringify(data))}catch{}
   ribbon.hidden=false
   ribbon.textContent=title(data.rating)+'　'+data.rating+' RP　'+(data.rating>=before?'+':'')+(data.rating-before)+(data.streak>1?' ｜ '+data.streak+'連勝':'')
   draw()
 }
 draw()
 return {get rating(){return data.rating},score}
})()
