// 藍の裂地、雲霞と飾り金具。ゲーム面には触れない独立した装飾。
(()=>{
 const paper=document.getElementById('mount');
 const clouds=`<g id="wisp" stroke-width=".85" stroke-linejoin="round">
  <path fill="#162e48" stroke="url(#leaf)" d="M-8 53H73a4 4 0 0 0 0-8H53a3 3 0 0 1 0-6h48a3 3 0 0 0 0-6H82a5 5 0 0 1 0-10h11a4 4 0 1 0 0-8H49a3 3 0 0 1 0-6H63a4 4 0 0 0 0-8H-8Z"/>
  <path stroke="#e8c17d" opacity=".65" d="M-8 6H38M-8 13H28a4 4 0 0 0 0-8H17M-8 20H86M63 25H35a4 4 0 0 0 0 8H-8M-8 27H20M43 33H71M-8 39H29M-8 46H36M89 45h40M67 9h18"/>
  <path d="M118 26l3 5-5 3-3-5zM135 41l3 1-1 3-3-1zM106 13l2 3-3 2-2-3z" fill="#e8bf77"/>
 </g>`;
 const flower=Array.from({length:6},(_,i)=>`<path transform="rotate(${60*i} 17 17)" d="M17 16Q10 9 17 5Q24 9 17 16Z"/>`).join('');
 paper.innerHTML=`<svg class="fittings" width="0" height="0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="leaf" x2="1" y2=".65"><stop stop-color="#926337"/><stop offset=".23" stop-color="#ffe2a0"/><stop offset=".44" stop-color="#ad7b44"/><stop offset=".72" stop-color="#ffecb3"/><stop offset="1" stop-color="#be9051"/></linearGradient>
 <g id="fitting" fill="none" stroke="url(#leaf)" stroke-width=".95">
  <path d="M2 55V2H55M7 43V31H22Q31 31 31 22V7H43M2 37H13V27H23Q27 27 27 23V13H37V2"/>
  ${flower}<circle cx="17" cy="17" r="2.9" fill="#eac886" stroke="#52301b"/>
  <path fill="#f5cb85" d="M47 2l4-2 4 2-4 2zM2 47l2 4-2 4-2-4Z"/>
 </g>
 ${clouds}
 </defs></svg>
 <div class="rim"></div>
 ${['nw','ne','sw','se'].map(pos=>`<svg class="angle ${pos}" viewBox="0 0 56 56"><use href="#fitting"/></svg>`).join('')}`;
 const windowRing=document.getElementById('ring');
 let seed=213;
 const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
 let gold='';
 for(let i=0;i<98;i++){
  const a=rand()*6.283,r=165+rand()**1.8*42,s=rand()**2*2.5+.5;
  gold+=`<rect transform="rotate(${Math.round(a*57.3)}) translate(0 ${r.toFixed(1)}) rotate(${Math.round(rand()*90)})" width="${s}" height="${s*1.35}" fill="#f8cd78" opacity="${.22+rand()*.58}"/>`;
 }
 windowRing.innerHTML=`<svg class="sunrim" viewBox="-160 -160 320 320" fill="none">
 ${gold}
 <g stroke="url(#leaf)"><circle r="159" stroke-width="2"/><circle r="163.5" stroke-width=".9"/><circle r="155" opacity=".75" stroke-width=".7"/>
 <path d="M-168 0a168 168 0 0 1 63-131M168 0a168 168 0 0 1-63 131" stroke-width="1.4"/>
 </g></svg>
 <svg class="cloud near" viewBox="0 0 140 56" fill="none"><use href="#wisp"/></svg>
 <svg class="cloud far" viewBox="0 0 140 56" fill="none"><use href="#wisp"/></svg>`;
})();
