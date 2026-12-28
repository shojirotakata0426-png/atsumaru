/* ===== 恋のしるべ：キャラクター（SVG） ===== */
const INK='#3a2a33';
function face(o){o=o||{};const ink=o.ink||INK,ey=o.ey||112,ex=o.ex||22,cx=100,L=cx-ex,R=cx+ex;let s='';
  const eye=(x,t)=>{if(t==='happy')return '<path d="M'+(x-7)+' '+(ey+3)+'q7-10 14 0" fill="none" stroke="'+ink+'" stroke-width="4.2" stroke-linecap="round"/>';
    if(t==='sleepy')return '<path d="M'+(x-7)+' '+(ey+1)+'q7 5 14 0" fill="none" stroke="'+ink+'" stroke-width="4" stroke-linecap="round"/>';
    if(t==='sparkle')return '<circle cx="'+x+'" cy="'+ey+'" r="8.5" fill="'+ink+'"/><circle cx="'+(x+3)+'" cy="'+(ey-3)+'" r="3.2" fill="#fff"/><circle cx="'+(x-3)+'" cy="'+(ey+3.5)+'" r="1.6" fill="#fff"/>';
    if(t==='cool')return '<path d="M'+(x-9)+' '+(ey-4)+'h18" stroke="'+ink+'" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="'+x+'" cy="'+(ey+2)+'" rx="5.5" ry="4.5" fill="'+ink+'"/>';
    return '<circle cx="'+x+'" cy="'+ey+'" r="6.5" fill="'+ink+'"/><circle cx="'+(x+2.2)+'" cy="'+(ey-2.2)+'" r="2.2" fill="#fff"/>'};
  const et=o.eye||'dot';s+=eye(L,et==='wink'?'sparkle':et)+eye(R,et==='wink'?'happy':et);
  if(o.blush!==false)s+='<ellipse cx="'+(L-11)+'" cy="'+(ey+15)+'" rx="8.5" ry="5" fill="#ff8fa3" opacity=".55"/><ellipse cx="'+(R+11)+'" cy="'+(ey+15)+'" rx="8.5" ry="5" fill="#ff8fa3" opacity=".55"/>';
  let my=o.my||ey+20;
  if(o.nose)s+='<ellipse cx="'+cx+'" cy="'+(ey+13)+'" rx="'+(o.nose===2?9:6)+'" ry="'+(o.nose===2?6:4.5)+'" fill="'+(o.noseC||'#5a3a32')+'"/>';
  const m=o.mouth||'smile',st='fill="none" stroke="'+ink+'" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"';
  if(m==='smile')s+='<path d="M'+(cx-7)+' '+my+'q7 7.5 14 0" '+st+'/>';
  else if(m==='open')s+='<path d="M'+(cx-9)+' '+(my-2)+'h18q0 12-9 12t-9-12z" fill="#c8414f"/><path d="M'+(cx-5)+' '+(my+7)+'q5-4 10 0" fill="#ff8a97"/>';
  else if(m==='cat')s+='<path d="M'+(cx-10)+' '+my+'q5 6 10 0q5 6 10 0" '+st+'/>';
  else if(m==='o')s+='<ellipse cx="'+cx+'" cy="'+(my+2)+'" rx="4" ry="5" fill="'+ink+'"/>';
  else if(m==='flat')s+='<path d="M'+(cx-6)+' '+(my+2)+'h12" '+st+'/>';
  return s}
const C=(x,y,r,f,ex)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(ex||'')+'/>';
const E=(x,y,rx,ry,f,rot)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(rot?' transform="rotate('+rot+' '+x+' '+y+')"':'')+'/>';
const Pth=(d,f,ex)=>'<path d="'+d+'" fill="'+f+'"'+(ex||'')+'/>';
const mir=s=>'<g transform="translate(200 0) scale(-1 1)">'+s+'</g>';
/* --- 動物 --- */
const ANIMAL={
 lion(){let m='';for(let i=0;i<16;i++){const a=i/16*Math.PI*2;m+=C((100+Math.cos(a)*68).toFixed(1),(112+Math.sin(a)*68).toFixed(1),24,'#d9822b')}
   return m+C(100,112,70,'#e8953a')+C(62,64,13,'#ffd27a')+C(138,64,13,'#ffd27a')+C(100,112,56,'#ffd27a')+E(100,134,25,17,'#fff1d6')+face({eye:'sparkle',nose:1,mouth:'open',my:138})},
 dog(){return C(100,112,58,'#f3c886')+E(47,112,16,32,'#c98a45',18)+E(153,112,16,32,'#c98a45',-18)+E(100,136,23,16,'#fff3dd')+face({eye:'sparkle',nose:1,mouth:'open',my:140})},
 fox(){const ear=Pth('M50 84L58 28L94 62Z','#ff9447')+Pth('M58 72L62 42L82 62Z','#fff1e2');
   return ear+mir(ear)+C(100,112,58,'#ff9447')+Pth('M44 116Q70 168 100 168Q130 168 156 116Q132 140 100 140Q68 140 44 116Z','#fff6ec')+face({eye:'happy',nose:1,mouth:'smile',my:138})},
 tiger(){const st='stroke="#4a2c1a" stroke-width="5" stroke-linecap="round" fill="none"';
   return C(64,64,15,'#ffad33')+C(136,64,15,'#ffad33')+C(64,64,7,'#fff3dd')+C(136,64,7,'#fff3dd')+C(100,112,58,'#ffad33')+'<path d="M100 58v14M86 60l4 12M114 60l-4 12M44 104h14M46 118h12M156 104h-14M154 118h-12" '+st+'/>'+E(100,136,26,17,'#fff6e6')+face({eye:'dot',nose:1,noseC:'#e8728a',mouth:'cat',my:140})},
 squirrel(){return Pth('M146 168C206 160 206 52 150 66C178 92 172 132 138 146Z','#b8743f')+Pth('M58 78L62 34L86 64Z','#c98a55')+Pth('M142 78L138 34L114 64Z','#c98a55')+C(100,112,56,'#d69a60')+E(100,134,30,19,'#fbe3c4')+face({eye:'sparkle',nose:1,mouth:'smile',my:136})+'<rect x="96" y="143" width="8" height="7" rx="2" fill="#fff" stroke="'+INK+'" stroke-width="1.5"/>'},
 bear(){return C(58,64,19,'#9a6440')+C(142,64,19,'#9a6440')+C(58,64,9,'#d9a77c')+C(142,64,9,'#d9a77c')+C(100,112,60,'#a8714a')+E(100,134,27,20,'#e7c39b')+face({eye:'dot',nose:2,noseC:'#3a2420',mouth:'smile',my:142})},
 wolf(){const ear=Pth('M54 86L62 20L96 64Z','#7d8aa3')+Pth('M62 74L66 38L86 62Z','#c9d1df');
   return ear+mir(ear)+C(100,112,58,'#8f9bb0')+Pth('M50 120Q100 176 150 120Q128 146 100 146Q72 146 50 120Z','#e6eaf0')+face({eye:'cool',nose:1,noseC:'#2b2f3a',mouth:'flat',my:138,blush:false})},
 panda(){return C(60,62,18,'#2b2b30')+C(140,62,18,'#2b2b30')+C(100,112,60,'#fff','stroke="#ececec" stroke-width="2"'.replace(/^/,' '))+E(78,113,13,16,'#2b2b30',-20)+E(122,113,13,16,'#2b2b30',20)+face({eye:'dot',ink:'#fff',nose:1,noseC:'#2b2b30',blush:true,mouth:'none'})+'<path d="M93 133q7 7.5 14 0" fill="none" stroke="#2b2b30" stroke-width="3.6" stroke-linecap="round"/>'},
 rabbit(){return E(78,44,13,40,'#fff',-8)+E(122,44,13,40,'#fff',8)+E(78,46,6,29,'#ffc2cf',-8)+E(122,46,6,29,'#ffc2cf',8)+C(100,114,56,'#fff')+face({eye:'sparkle',nose:1,noseC:'#ff8fa3',mouth:'cat',ey:114,my:134})},
 sheep(){let w='';for(let i=0;i<14;i++){const a=i/14*Math.PI*2;w+=C((100+Math.cos(a)*56).toFixed(1),(114+Math.sin(a)*56).toFixed(1),22,'#fff8ec',' stroke="#eadfcb" stroke-width="2"')}
   return w+C(100,114,58,'#fff8ec')+E(50,116,17,9,'#e9c49c',22)+E(150,116,17,9,'#e9c49c',-22)+E(100,122,40,42,'#f6d9b8')+C(84,80,15,'#fff8ec')+C(100,74,16,'#fff8ec')+C(116,80,15,'#fff8ec')+face({eye:'happy',ey:120,ex:18,mouth:'smile',my:140})},
 penguin(){return C(100,112,62,'#2d3448')+Pth('M100 82C80 62 46 76 52 110C56 142 80 160 100 160C120 160 144 142 148 110C154 76 120 62 100 82Z','#fff')+face({eye:'dot',ey:110,ex:20,mouth:'none'})+Pth('M89 126Q100 119 111 126Q100 140 89 126Z','#ffb03b')},
 owl(){return Pth('M46 74L52 34L80 58Z','#7d5d42')+Pth('M154 74L148 34L120 58Z','#7d5d42')+C(100,114,60,'#9c7a5a')+E(100,150,30,20,'#c9a989')+C(78,108,21,'#fff2dc')+C(122,108,21,'#fff2dc')+face({eye:'sparkle',ey:108,mouth:'none',blush:false})+Pth('M93 124L107 124L100 136Z','#f2a541')},
 hamster(){return C(64,62,13,'#f0b06a')+C(136,62,13,'#f0b06a')+C(64,62,7,'#ffd4c4')+C(136,62,7,'#ffd4c4')+C(100,112,60,'#f6c48a')+E(100,138,40,28,'#fff6ea')+E(62,128,14,10,'#ffb3b3')+E(138,128,14,10,'#ffb3b3')+face({eye:'sparkle',nose:1,noseC:'#ff8fa3',mouth:'cat',my:136,blush:false})},
 cat(){const ear=Pth('M48 88L54 34L92 66Z','#fbe3c6')+Pth('M56 76L59 46L80 64Z','#ffc2cf');
   return mir(Pth('M48 88L54 34L92 66Z','#4a3a33'))+ear+C(100,112,58,'#fbe3c6')+Pth('M58 70Q78 56 98 60Q90 80 66 90Q54 84 58 70Z','#e0954a')+'<path d="M36 124h22M38 134l20-4M164 124h-22M162 134l-20-4" stroke="#b9a08c" stroke-width="2.5" stroke-linecap="round"/>'+face({eye:'happy',nose:1,noseC:'#ff8fa3',mouth:'cat',my:134})},
 otter(){return C(54,86,11,'#8a6142')+C(146,86,11,'#8a6142')+C(100,112,58,'#a9805c')+E(100,134,32,21,'#f0dcc4')+'<g fill="#8a6142"><circle cx="78" cy="136" r="2"/><circle cx="72" cy="130" r="2"/><circle cx="122" cy="136" r="2"/><circle cx="128" cy="130" r="2"/></g>'+face({eye:'dot',nose:2,noseC:'#3a2420',mouth:'smile',my:142})},
 capybara(){return C(58,64,10,'#a3764d')+C(142,64,10,'#a3764d')+'<rect x="40" y="58" width="120" height="114" rx="52" fill="#b98a5e"/>'+'<rect x="60" y="114" width="80" height="50" rx="25" fill="#a3764d"/>'+E(88,128,4,3,'#5a3a2a')+E(112,128,4,3,'#5a3a2a')+face({eye:'sleepy',ey:100,ex:26,mouth:'none'})+'<path d="M92 146q8 5 16 0" fill="none" stroke="#5a3a2a" stroke-width="3" stroke-linecap="round"/>'}};
/* --- ひと --- */
const HAIR={
 long:{b:'M40 112Q38 56 100 50Q162 56 160 112L164 180Q132 190 100 186Q68 190 36 180Z',f:'M46 110Q44 54 100 52Q156 54 154 110Q144 86 122 80Q112 98 90 98Q100 86 96 78Q68 84 46 110Z'},
 wavy:{b:'M40 112Q36 56 100 50Q164 56 160 112L166 168Q172 180 158 186Q146 194 134 186Q120 194 106 186Q92 194 80 186Q66 194 52 186Q36 180 40 166Z',f:'M46 110Q44 54 100 52Q156 54 154 110Q146 84 126 80Q114 92 100 90Q86 92 74 80Q54 84 46 110Z'},
 short:{b:'',f:'M44 114Q38 52 100 48Q162 52 156 114Q152 90 138 82Q122 94 96 88Q78 86 64 84Q48 92 44 114Z'},
 bob:{b:'M38 120Q34 54 100 50Q166 54 162 120L160 152Q140 160 134 142L66 142Q60 160 40 152Z',f:'M46 106Q48 56 100 54Q152 56 154 106L150 98Q130 90 118 92L112 102L104 92Q80 90 70 92L60 100Z'},
 spiky:{b:'',f:'M42 112L38 72L62 80L64 46L86 68L100 38L114 68L136 46L138 80L162 72L158 112Q144 86 100 86Q56 86 42 112Z'},
 bun:{b:'',f:'M44 114Q38 52 100 48Q162 52 156 114Q152 90 138 82Q122 94 96 88Q78 86 64 84Q48 92 44 114Z',x:(c)=>C(100,46,20,c)},
 twin:{b:'',f:'M44 114Q38 52 100 48Q162 52 156 114Q152 90 138 82Q122 94 96 88Q78 86 64 84Q48 92 44 114Z',x:(c)=>C(50,66,21,c)+C(150,66,21,c)},
 pony:{b:'',f:'M44 114Q38 52 100 48Q162 52 156 114Q152 90 138 82Q122 94 96 88Q78 86 64 84Q48 92 44 114Z',x:(c)=>E(164,118,16,36,c,-10)}};
function acc(k,col){if(k==='ribbon')return '<g transform="translate(140 64) rotate(15)">'+Pth('M0 0L-22-12L-20 12Z',col)+Pth('M0 0L22-12L20 12Z',col)+C(0,0,6,col)+'</g>';
 if(k==='glasses')return '<g fill="none" stroke="#2b2b30" stroke-width="3.2"><circle cx="78" cy="112" r="13"/><circle cx="122" cy="112" r="13"/><path d="M91 111h18"/></g>';
 if(k==='headphones')return '<path d="M42 112Q40 40 100 40Q160 40 158 112" fill="none" stroke="#2b2b30" stroke-width="8"/>'+'<rect x="30" y="98" width="20" height="34" rx="9" fill="'+col+'"/><rect x="150" y="98" width="20" height="34" rx="9" fill="'+col+'"/>';
 if(k==='beret')return E(98,54,52,18,col,-8)+C(98,36,5,col);
 if(k==='cap')return Pth('M46 82Q48 38 100 38Q152 38 154 82Z',col)+Pth('M100 78Q150 70 178 84Q150 92 100 86Z',col)+C(100,40,4,'#fff');
 if(k==='headband')return '<path d="M46 92Q100 62 154 92" fill="none" stroke="'+col+'" stroke-width="9" stroke-linecap="round"/>';
 if(k==='flower'){let p='';for(let i=0;i<5;i++){const a=i/5*Math.PI*2;p+=C((58+Math.cos(a)*8).toFixed(1),(74+Math.sin(a)*8).toFixed(1),7,col)}return p+C(58,74,5,'#ffe066')}
 if(k==='star'){let d='';for(let i=0;i<10;i++){const r=i%2?5:11,a=-Math.PI/2+i*Math.PI/5;d+=(i?'L':'M')+(138+Math.cos(a)*r).toFixed(1)+' '+(72+Math.sin(a)*r).toFixed(1)}return Pth(d+'Z',col)}
 if(k==='hat')return E(100,64,74,16,'#e8c46a')+Pth('M62 62Q64 26 100 26Q136 26 138 62Z','#f2d27a')+'<path d="M63 56Q100 64 137 56" stroke="'+col+'" stroke-width="7" fill="none"/>';
 return ''}
function human(h){const hc=h[1],col=h[5],st=HAIR[h[0]];return (st.b?Pth(st.b,hc):'')+(st.x?st.x(hc):'')+'<rect x="90" y="160" width="20" height="18" fill="#f7cdb0"/>'+C(100,114,54,'#ffe2cc')+Pth(st.f,hc)+(h[2]!=='glasses'?acc(h[2],col):'')+face({eye:h[3],mouth:h[4],ey:116,ex:20})+(h[2]==='glasses'?acc('glasses'):'')}
/* --- オリジナル --- */
const BLOB='M100 50C146 50 168 86 168 126C168 162 140 180 100 180C60 180 32 162 32 126C32 86 54 50 100 50Z';
function orig(k,c1,c2,id){const g='url(#'+id+')';let back='',front='',body=Pth(k==='drop'?'M100 30C120 70 164 96 164 132C164 166 136 182 100 182C64 182 36 166 36 132C36 96 80 70 100 30Z':BLOB,g);
 const star=(x,y,R,f)=>{let d='';for(let i=0;i<10;i++){const r=i%2?R*.45:R,a=-Math.PI/2+i*Math.PI/5;d+=(i?'L':'M')+(x+Math.cos(a)*r).toFixed(1)+' '+(y+Math.sin(a)*r).toFixed(1)}return Pth(d+'Z',f)};
 if(k==='flame')front=Pth('M100 6C114 28 132 32 122 58C116 70 106 68 100 54C94 68 84 70 78 58C68 32 86 28 100 6Z','#ff7a3d')+Pth('M100 28C106 40 114 44 108 58C104 64 100 60 100 54C96 62 92 62 90 56C86 44 96 40 100 28Z','#ffd166');
 if(k==='rays'){for(let i=0;i<12;i++){const a=i/12*Math.PI*2;back+='<path d="M'+(100+Math.cos(a)*78).toFixed(1)+' '+(118+Math.sin(a)*78).toFixed(1)+'L'+(100+Math.cos(a)*96).toFixed(1)+' '+(118+Math.sin(a)*96).toFixed(1)+'" stroke="#ffc94a" stroke-width="9" stroke-linecap="round"/>'}}
 if(k==='star')front=star(100,38,24,'#ffd84a')+star(150,56,8,'#fff')+star(46,70,6,'#fff');
 if(k==='light')front=Pth('M74 58L126 58L112 22L88 22Z','#fff')+'<path d="M80 44h40" stroke="#e8505b" stroke-width="10"/>'+Pth('M86 22Q100 6 114 22Z','#e8505b')+Pth('M112 18L190 0L190 40Z','#fff6a0',' opacity=".6"');
 if(k==='petal'){for(let i=0;i<14;i++){const a=i/14*Math.PI*2;back+=E((100+Math.cos(a)*76).toFixed(1),(118+Math.sin(a)*76).toFixed(1),12,24,'#ffcd3c',(a*180/Math.PI+90).toFixed(0))}}
 if(k==='blanket')front='<path d="M34 142Q100 128 166 142L166 162Q140 186 100 184Q60 186 34 162Z" fill="#fff3e0"/><path d="M50 140v40M80 134v50M110 132v52M140 136v46M36 156h128M40 172h120" stroke="#f2a9a0" stroke-width="3" opacity=".7"/>';
 if(k==='wind')back='<path d="M8 96h40a12 12 0 1 0-12-12M4 124h30M160 70h30a10 10 0 1 1-10 10M166 150h30" fill="none" stroke="#9fe0d8" stroke-width="6" stroke-linecap="round"/>',front=Pth('M100 52C96 34 110 22 126 24C124 40 112 50 100 52Z','#5fbf7f');
 if(k==='sprout')front='<path d="M100 54V32" stroke="#4f9a5a" stroke-width="5"/>'+Pth('M100 36C88 20 66 22 62 30C72 42 92 42 100 36Z','#7ccf6a')+Pth('M100 32C110 14 134 14 140 22C130 36 108 38 100 32Z','#5fbf5f');
 if(k==='moon')front=Pth('M118 14A30 30 0 1 0 140 58A24 24 0 1 1 118 14Z','#ffe58a');
 if(k==='letter')front='<g transform="rotate(-8 100 156)"><rect x="70" y="138" width="60" height="40" rx="5" fill="#fffaf0" stroke="#e9cdb8" stroke-width="2.5"/><path d="M70 142l30 20 30-20" fill="none" stroke="#e9a0a0" stroke-width="3"/>'+C(100,158,6,'#ff6f91')+'</g>';
 if(k==='aurora')back=Pth('M40 110C0 70 10 30 30 40C40 70 50 80 60 96Z','#9be7ff',' opacity=".75"')+Pth('M160 110C200 70 190 30 170 40C160 70 150 80 140 96Z','#d6a8ff',' opacity=".75"')+Pth('M44 130C4 120 0 90 14 88C28 104 40 108 56 112Z','#b7ffd8',' opacity=".7"')+Pth('M156 130C196 120 200 90 186 88C172 104 160 108 144 112Z','#ffb7e6',' opacity=".7"');
 if(k==='book')front=Pth('M60 56Q80 40 100 50Q120 40 140 56L140 64Q120 50 100 60Q80 50 60 64Z','#5a7ca6')+Pth('M64 54Q82 42 100 52L100 58Q82 48 64 60Z','#fff')+Pth('M136 54Q118 42 100 52L100 58Q118 48 136 60Z','#fff');
 if(k==='glow')front='<path d="M84 56Q74 30 62 22M116 56Q126 30 138 22" fill="none" stroke="'+INK+'" stroke-width="3.5" stroke-linecap="round"/>'+C(62,20,11,'#fff7a8',' opacity=".6"')+C(62,20,6,'#fff04a')+C(138,20,11,'#fff7a8',' opacity=".6"')+C(138,20,6,'#fff04a');
 if(k==='cap')front=Pth('M46 86Q60 30 112 34Q150 40 160 86Q130 70 100 72Q70 70 46 86Z','#7a8cff')+C(162,92,10,'#fff')+'<text x="168" y="54" font-family="Zen Maru Gothic" font-weight="900" font-size="20" fill="#7a8cff">z</text><text x="182" y="36" font-family="Zen Maru Gothic" font-weight="900" font-size="14" fill="#7a8cff">z</text>';
 if(k==='wings')back=E(46,100,30,40,'#ffb3dc',-30)+E(154,100,30,40,'#c9b8ff',30)+E(54,148,20,26,'#c9b8ff',20)+E(146,148,20,26,'#ffb3dc',-20);
 const eyeMap={flame:'sparkle',rays:'happy',star:'wink',light:'dot',petal:'sparkle',blanket:'happy',wind:'cool',sprout:'happy',moon:'sparkle',letter:'happy',aurora:'dot',book:'dot',glow:'sparkle',cap:'sleepy',wings:'wink',drop:'sleepy'};
 const mouthMap={flame:'open',rays:'open',star:'smile',light:'smile',petal:'open',blanket:'cat',wind:'flat',sprout:'smile',moon:'o',letter:'smile',aurora:'smile',book:'flat',glow:'o',cap:'cat',wings:'smile',drop:'smile'};
 return back+body+E(70,90,16,10,'#fff',-30).replace('fill="#fff"','fill="#fff" opacity=".45"')+face({eye:eyeMap[k],mouth:mouthMap[k],ey:122,ex:22})+front}
let CHN=0;
const CHIMG={a:{PTCR:15,PTCS:7,PTFR:4,PTFS:10,PACR:2,PACS:13,PAFR:14,PAFS:8,WTCR:6,WTCS:3,WTFR:9,WTFS:11,WACR:1,WACS:5,WAFR:12,WAFS:16},
  h:{PTCR:10,PTCS:2,PTFR:13,PTFS:16,PACR:7,PACS:14,PAFR:9,PAFS:12,WTCR:4,WTCS:15,WTFR:3,WTFS:6,WACR:1,WACS:8,WAFR:5,WAFS:11},
  o:{PTCR:4,PTCS:9,PTFR:14,PTFS:10,PACR:7,PACS:16,PAFR:2,PAFS:11,WTCR:8,WTCS:15,WTFR:12,WTFS:13,WACR:3,WACS:6,WAFR:5,WAFS:1}};
function charURL(code,genre){const sx=typeof SEX!=='undefined'?SEX:'x';if(genre==='h'&&(sx==='m'||sx==='f')){const i=SEXORD.indexOf(code);if(i>=0)return 'assets/'+sx+'/'+sx+(i+1)+'.png?v=1'}const n=CHIMG[genre]&&CHIMG[genre][code];return n?'assets/'+genre+'/'+genre+n+'.png?v=1':null}
const SEXORD=['PTCR','PTCS','PTFR','PTFS','PACR','PACS','PAFR','PAFS','WTCR','WTCS','WTFR','WTFS','WACR','WACS','WAFR','WAFS'];
function charSVG(code,genre){
  const u=charURL(code,genre);
  return u?'<img class="chimg" src="'+u+'" data-char="'+code+'" data-genre="'+genre+'" alt="" draggable="false">':charSVG0(code,genre)
}
document.addEventListener('error',event=>{
  const el=event.target;
  if(!el.matches?.('img.chimg[data-char]'))return;
  const {char,genre}=el.dataset;
  if(SEXORD.includes(char)&&['h','o','a'].includes(genre))el.outerHTML=charSVG0(char,genre).replace('<svg ','<svg class="chimg" ');
},true);
function charSVG0(code,genre){const t=TY[code],ch=t.ch[genre];const id='cg'+(++CHN);
  const defs='<defs><linearGradient id="'+id+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="'+t[5]+'"/><stop offset="1" stop-color="'+t[6]+'"/></linearGradient></defs>';
  let body='';if(genre==='a')body=ANIMAL[ch[2]]();else if(genre==='h')body=human(ch[2]);else body=orig(ch[2],t[5],t[6],id);
  return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">'+defs+body+'</svg>'}
