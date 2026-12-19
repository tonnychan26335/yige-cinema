'use strict';
const groups=[
{id:'packs',name:'Packs',kicker:'Carry systems',desc:'Balanced carry for a two-hour detour or an unplanned night out.',tone:'#7d865c',shot:'01'},
{id:'shelter',name:'Shelter',kicker:'Sleep outside',desc:'Compact shelter that comes together before dark.',tone:'#647f6d',shot:'02'},
{id:'camp',name:'Camp kitchen',kicker:'Cook outside',desc:'The good bits: hot coffee, warm food and something to share.',tone:'#9c836c',shot:'03'},
{id:'light',name:'Lighting',kicker:'After dark',desc:'Thoughtful light for early starts and late returns.',tone:'#444f55',shot:'04'},
{id:'layer',name:'Layers',kicker:'Weather protection',desc:'Make the forecast a detail, not the plan.',tone:'#747b5c',shot:'05'},
{id:'nav',name:'Navigation',kicker:'Find your way',desc:'Simple tools for keeping your bearings, even off-grid.',tone:'#877a56',shot:'06'}];
const catalogue=[
['ridge','packs','Ridge 24 Daypack',89,'A close-fitting daypack with a breathable back and fast-access pockets.','Trail favorite','24 L|690 g|Ripstop nylon','pack','#8a884d','#e9ecde'],
['summit','packs','Summit 38 Pack',139,'Room for an overnight without bulk, with a stable load-carrying frame.','','38 L|1.04 kg|Aluminum stay','pack','#a25935','#f2e7dc'],
['switch','packs','Switchback Sling',45,'An easy-reach sling for the small things you don’t want to dig for.','Compact','3 L|180 g|Water-resistant','sling','#566d63','#e7ece1'],
['haul','packs','Hinterland Haul 55',169,'A flexible roll-top carry system for longer routes and common weather.','','55 L|1.36 kg|Roll-top closure','pack','#5a6157','#e6e9e3'],
['dwell','shelter','Dwell 2P Tent',239,'A calm place to land, with two entrances and a quick-clip frame.','Two people','2 people|1.86 kg|Double wall','tent','#788557','#e7ebe1'],
['bivy','shelter','Mesa Bivy',109,'A stripped-back sleep shelter for a solo night under clear skies.','','1 person|390 g|Packed: 24 cm','tent','#ba8b44','#f3ead7'],
[' tarp','shelter','Lowline Tarp',69,'An adaptable stretch of cover for unexpected showers and long lunches.','','250 × 290 cm|410 g|8 tie-outs','tarp','#567965','#e6ebe1'],
['kettle','camp','Firstlight Kettle',58,'Pour-over control and a lid that stays put when the wind picks up.','Camp staple','0.8 L|188 g|Hard anodized','kettle','#566a62','#e8ebe0'],
['mug','camp','Ember Mug',24,'Double walls keep the good part hot and your fingertips comfortable.','','350 mL|140 g|Stainless steel','cup','#a96443','#f0e5dc'],
['flask','camp','All Day Flask',36,'An insulated bottle with a grippy cap you can open with gloves.','','650 mL|330 g|Vacuum insulated','bottle','#7b8557','#eaebde'],
['pot','camp','Moraine Cook Pot',54,'A hard-wearing nesting pot with folding handles and a snug lid.','','1.1 L|214 g|Folding grips','cup','#516c66','#e7ece1'],
['wick','light','Wick Lantern',49,'Warm, low-glare light for sharing dinner and finding socks.','Warm light','220 lm|177 g|USB-C','lantern','#957b4c','#eeebdf'],
['beam','light','Daybreak Headlamp',42,'A low-profile, easy-to-operate headlamp with a red night mode.','','350 lm|79 g|Red-light mode','headlamp','#626f68','#e9ebe4'],
['beacon','light','Trace Clip Light',22,'Clips onto a strap so you can find your bag or your campmate.','','80 lm|46 g|Clips to webbing','lantern','#a86a49','#f1e6db'],
['storm','layer','Stormline Shell',119,'A light rain shell with a shaped hood and generous vents.','Weatherproof','2.5-layer|330 g|Sealed seams','jacket','#75814f','#edf0df'],
['fleece','layer','Alder Grid Fleece',75,'Warmth that breathes on an uphill push and layers well at rest.','','Grid fleece|310 g|Stretch cuffs','jacket','#a26744','#f2e7da'],
['wind','layer','Crosswind Anorak',84,'Our smallest wind layer folds into its own chest pocket.','','Packable|178 g|DWR finish','jacket','#617f77','#e6eeea'],
['cap','layer','Ridgeline Cap',29,'Shade with a short, flexible brim that packs down without creasing.','','UPF 50+|51 g|Adjustable','cap','#8f885b','#ebebdf'],
['compass','nav','True North Compass',32,'A familiar baseplate compass for a quick bearing and an honest map read.','No batteries','44 g|Metric scale|Lanyard','compass','#a27e44','#f0ebdf'],
['map','nav','Field Map Wallet',26,'A clear, folding map wallet with room to mark a route.','','A5 format|61 g|Splash-resistant','map','#7c875f','#ebeddf'],
['notes','nav','Contour Notebook',16,'A palm-sized notebook with a rain-tough wrap and room for coordinates.','','48 pages|54 g|Grid paper','map','#a97142','#f0e7de']
].map(([id,group,name,price,desc,badge,specs,shape,color,bg])=>({id:id.trim(),group,name,price,desc,badge,specs:specs.split('|'),shape,color,bg}));
const dict=Object.fromEntries(catalogue.map(p=>[p.id,p]));
const by=(s)=>document.querySelector(s);
const els={tiles:by('#tiles'),chips:by('#chips'),query:by('#query'),sort:by('#sort'),results:by('#results'),status:by('#status'),detail:by('#detail'),body:by('#detail-body'),kit:by('#kit'),items:by('#kit-items'),total:by('#kit-total'),export:by('#export-kit'),toast:by('#notify')};
let category='all', chosen=new Set(), detailId=null, toastTimer, counter=0;
try{chosen=new Set(JSON.parse(localStorage.getItem('field-supply-kit-v1')||'[]').filter(id=>dict[id]));}catch{}
const money=n=>'$'+n.toLocaleString('en-US');
const terrain=(tone,n)=>{
 const palettes=[
  ['#a6ae98','#e2ceb2','#9da88a','#67775c','#3d523b','#263b32','#d6ce9b'],
  ['#78999a','#f4c483','#a5b68e','#61775c','#3a5542','#21402f','#a0aa69'],
  ['#a99a7f','#d5bd99','#767b64','#506453','#2f483b','#27352d','#c79363'],
  ['#364c58','#aea58b','#61706d','#3b5352','#223b3e','#122e32','#e7ad5e'],
  ['#98a5a0','#d8cbc0','#939f97','#727e73','#4f655c','#33463f','#ab8e53'],
  ['#95a8a0','#d8c8a4','#9baa89','#677e64','#455f52','#2f453a','#d7bc79']
 ][n];
 const [sky,haze,distant,mid,front,near,accent]=palettes[n];
 let seed=1259+n*213;
 function rnd(){seed=(seed*48271)%2147483647;return seed/2147483647}
 function ridge(y,amp,step){let d='M-30 417 L-30 '+y;for(let x=-20;x<350;x+=step){let base=y+Math.sin((x+n*37)/43)*amp*.36+rnd()*amp-amp*.62;d+='L'+x+' '+base.toFixed(1);}return d+'L350 420Z'}
 const outlines=[
  '<path d="M64 401q31-22 91-89t135-47" stroke="#d0b696" stroke-width="8" opacity=".52" fill="none"/><g transform="translate(158 285)"><path d="M-8 3 5-3l9 20-2 26 13 27H14L4 48 2 31l-4 17-14 24-11-2 15-27 0-21Z" fill="#252c24"/><path d="M-19 18q1-18 14-25l14-1 10 18 5 19-11 6L7 20l-3 28-24-7 3-12-13 9-5-7Z" fill="#6c7658"/><path d="M-20 1q0-10 11-11l14 4 3 34-24 4-6-16Z" fill="#4c5943" stroke="#a7a178" stroke-width="2"/><circle cx="0" cy="-18" r="11" fill="#b39a70"/><path d="M-12-21q3-14 18-9l8 9-22 7Z" fill="#8a8259"/></g>',
  '<path d="M22 354q15-52 82-81 72 7 162 66l-71 22Z" fill="#273b34" opacity=".6"/><path d="M57 326q33-44 85-88l63 24 56 67-82 17Z" fill="#b2a768" stroke="#d6c38e" stroke-width="2"/><path d="M142 238q26 53 37 108l82-17q-58-71-119-91Z" fill="#776c43"/><path d="M84 329q34-65 58-91 4 57-16 93Z" fill="#53634d"/><path d="m65 326 77-88 37 108m78-15 28 18m-226-19-27 18" stroke="#dcc897" stroke-width="2" fill="none"/><circle cx="138" cy="305" r="5" fill="#edd7a4"/>',
  '<path d="M5 342 48 292 263 275l65 86v45H0Z" fill="#62705d"/><path d="m6 342 49-51 97 13 106-29 62 72-171 19Z" fill="#7b816c"/><ellipse cx="117" cy="323" rx="55" ry="9" fill="#3a4336" opacity=".6"/><path d="M68 253h76l-7 66q-26 11-62-3Z" fill="#8a604a" stroke="#d3b38e" stroke-width="2"/><path d="M143 263q41-14 35 17-4 23-38 16" fill="none" stroke="#b08362" stroke-width="6"/><ellipse cx="107" cy="253" rx="39" ry="9" fill="#e0c5a0"/><ellipse cx="107" cy="255" rx="32" ry="5" fill="#433f31"/><path d="M96 237q-12-12 5-30t9-35m17 63q14-14 3-24t0-30" stroke="#e9e1c5" stroke-width="2" opacity=".62" fill="none"/><path d="M196 239q5-10 8-12v-28h25v28q15 7 17 16l-1 77q-11 12-50 0Z" fill="#495d50" stroke="#a1a589" stroke-width="2"/><rect x="200" y="194" width="33" height="15" rx="4" fill="#263d35"/>',
  '<ellipse cx="164" cy="274" rx="104" ry="96" fill="url(#glow)"/><path d="M0 361q69-47 160-29t161-15v87H0Z" fill="#213d3b"/><ellipse cx="160" cy="338" rx="60" ry="12" fill="#0a2327" opacity=".72"/><path d="M139 252v-18q1-21 24-21t23 21v18" fill="none" stroke="#8e855f" stroke-width="4"/><path d="M135 249h54l10 17v58l-11 13h-54l-10-14v-60Z" fill="#5d6552" stroke="#e0b877" stroke-width="2"/><path d="M135 268h54v46h-54Z" fill="#f5c275"/><path d="M146 269h31v44h-31Z" fill="#ffe3a0"/><path d="M131 317h62l-5 15h-53Z" fill="#313f37"/>',
  '<g transform="translate(155 286) rotate(-12)"><path d="M-27-58q-9-44 27-59 50-14 50 41l-22 20 30 22 44 116-36 17-30-63 5 67h-94l6-68-34 64-32-15 45-118Z" fill="#81825b" stroke="#b6b58c" stroke-width="3"/><path d="M-27-58q4-38 46-48 16 1 21 29l-20 21-28 7Z" fill="#5b624a"/><path d="m30-54 14 24-56 38-34-35 19-31Z" fill="#a0996a"/><path d="M-3-46-7 104m-34-74-7 24m77-30 9 28" fill="none" stroke="#434f3d" stroke-width="3"/><path d="M-49 90h89m28-2 27-9m-199 0 25 10" stroke="#c5bb8b" opacity=".8" fill="none" stroke-dasharray="4 4"/></g>',
  '<path d="M1 314q96-42 169-33t145 16v103H0Z" fill="#747966"/><g transform="translate(147 300) rotate(-17)"><path d="m-100-44 61 9 62-19 72 15v102l-72-12-62 15-61-9Z" fill="#d7c7a0"/><path d="m-39-35 62-19V51l-62 15Z" fill="#c4b98e"/><path d="M-89-28q40-13 49 1t57 12 63-16M-89-3q36-12 49 3t52 9 71-21m-172 34q36-12 48 3t53 8 68-18m-167 30q36-13 50 2t52 7 69-20" stroke="#657d61" fill="none"/><path d="m-63 37 28-20 17 5L21-1l31 6" stroke="#a86750" stroke-width="2" stroke-dasharray="4 2" fill="none"/><circle cx="61" cy="-24" r="28" fill="#7f724f" stroke="#d4b777" stroke-width="5"/><circle cx="61" cy="-24" r="20" fill="#ead9a4"/><path d="m61-40-6 22 16 8-4-15Z" fill="#94533d"/><circle cx="61" cy="-24" r="2.7" fill="#ece6bc"/></g>'
 ][n];
 const trees=(count,y,spread,color)=>Array.from({length:count},()=>{const x=rnd()*330-5,k=rnd()*spread+6,b=y+rnd()*32;return '<path d="m'+x.toFixed(1)+' '+(b-k).toFixed(1)+' '+(k*.23).toFixed(1)+' '+k.toFixed(1)+'h-'+(k*.46).toFixed(1)+'z" fill="'+color+'"/>'}).join('');
 const texture=Array.from({length:270},()=>{const x=rnd()*320,y=rnd()*400,r=rnd()*.9+.27;return '<circle cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'" fill="'+(rnd()>.54?'#fbf0c5':'#142f29')+'" opacity="'+(rnd()*.24+.07).toFixed(2)+'"/>'}).join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="320" height="400" viewBox="0 0 320 400"><defs><linearGradient id="s" x1="0" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset=".70" stop-color="'+haze+'"/></linearGradient><radialGradient id="glow"><stop stop-color="#e9b259" stop-opacity=".44"/><stop offset="1" stop-color="#f9d48b" stop-opacity="0"/></radialGradient></defs><path fill="url(#s)" d="M0 0h320v400H0z"/><circle cx="'+[107,221,198,219,99,244][n]+'" cy="'+[81,71,94,47,74,92][n]+'" r="'+(n===3?23:36)+'" fill="'+accent+'" opacity=".83"/><path fill="'+distant+'" d="'+ridge(183,104,19)+'"/><path fill="'+mid+'" d="'+ridge(224,70,12)+'"/>'+trees(n===4?19:43,259,n===3?123:54,front)+'<path fill="'+front+'" d="'+ridge(289,55,18)+'"/>'+trees(27,308,42,near)+'<path fill="'+near+'" d="'+ridge(339,35,13)+'"/>'+outlines+texture+'</svg>';
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
};
function productArt(p){
 const id='art'+(++counter), g='url(#'+id+'-body)',d='url(#'+id+'-dark)',l='url(#'+id+'-light)';
 const label='<g opacity=".88" fill="#f1e8c9"><path d="M-9 0 0-13 5-5l3-5 7 10Z"/><text x="1" y="12" text-anchor="middle" font-size="5.8" font-family="monospace" font-weight="700" letter-spacing=".5">FIELD SUPPLY</text></g>';
 const shape={
 pack:'<path d="M98 90q-21 29-20 80l3 26q6 12 25 8m109-114q21 29 20 80l-3 26q-6 12-25 8" stroke="#273b30" stroke-width="10" fill="none"/><path d="M144 54v-9q0-12 17-12t17 12v9" stroke="#3e4c35" stroke-width="5" fill="none"/><path d="M104 85q5-37 31-37h54q29 1 32 36l4 121q1 32-29 35h-73q-28-4-28-31Z" fill="'+g+'" stroke="#314337" stroke-width="1.8"/><path d="m100 164 8-57q6-15 19-14h64q17 0 22 16l7 55q-17 20-59 20t-61-20Z" fill="'+d+'" opacity=".72"/><path d="M104 87q8-23 35-23h45q22 1 33 20l-11 26-18 13h-56l-20-11Z" fill="'+l+'"/><path d="M114 177q23 10 45 10t46-10l1 35q-6 15-18 17h-59q-16-3-15-19Z" fill="'+g+'" stroke="#303e36" stroke-width="1.3"/><path d="M122 108v93m76-93v93" fill="none" stroke="#324336" stroke-width="4.5" opacity=".8"/><path d="M118 153h9v12h-9zm76 0h9v12h-9z" fill="#28392e" stroke="#8d9475"/><path d="M113 73q21-12 47-10t48 10M117 190q42 14 86 0" fill="none" stroke="#e2dab5" opacity=".65" stroke-dasharray="2 3"/><g transform="translate(161 211)">'+label+'</g>',
 sling:'<path d="M77 180Q30 50 185 64q29 10 47 43" fill="none" stroke="#2d4138" stroke-width="14"/><path d="M48 174q6-26 31-35l141-40q24-1 39 22l14 31q9 28-16 43l-161 36q-28 4-40-19Z" fill="'+g+'" stroke="#344b3d" stroke-width="2"/><path d="M53 180q29-2 63-17l119-43 15 12q18 18 20 30l-102 38-103 15Z" fill="'+d+'" opacity=".5"/><path d="M60 178q77-7 191-54" fill="none" stroke="#2e3c36" stroke-width="4"/><path d="M60 177q77-7 191-54" fill="none" stroke="#bcc7ab" stroke-dasharray="2 3"/><g transform="translate(157 192) rotate(-14)">'+label+'</g>',
 tent:'<path d="M27 220Q77 140 148 82q26-11 52 8 54 28 99 120l-67 24-185 3Z" fill="'+g+'" stroke="#506046" stroke-width="2"/><path d="M27 220 57 206q52-87 101-126-54 7-131 140Z" fill="'+d+'"/><path d="M232 234q-26-100-73-155 80 13 139 130Z" fill="'+d+'"/><path d="M70 228q53-90 88-133 28 41 53 127l-78 5Z" fill="#465345"/><path d="M83 225q44-72 75-122-29 70-28 123Z" fill="'+l+'"/><path d="M58 225q43-86 100-145 49 54 74 154M32 220l-12 13m275-25 13 7" fill="none" stroke="#ded9a9" stroke-width="1.8"/><path d="M23 236 296 216" stroke="#324b3b" stroke-width="2" opacity=".6"/>',
 tarp:'<path d="M37 203 147 84 276 187 169 215Z" fill="'+g+'" stroke="#475e4e" stroke-width="1.5"/><path d="m147 84 129 103-96-16Z" fill="'+d+'"/><path d="m37 203 110-119 33 87-11 44Z" fill="'+l+'"/><path d="m147 84 33 87m96 16 17 18m-256-2-16 15m148-3 4 12m-26-143v119" stroke="#3e5547" stroke-width="1.7" fill="none"/><path d="m147 84 146 121M21 218 147 84" fill="none" stroke="#9d9b6b" opacity=".7" stroke-dasharray="3 2"/>',
 cup:'<path d="M217 106h24q30 0 29 33t-29 37h-29v-18h24q15-1 15-18t-15-17h-19Z" fill="'+d+'" stroke="#364539" stroke-width="2"/><path d="M76 85h148l-15 110q-6 30-59 29-54 0-59-28Z" fill="'+g+'" stroke="#4d5f52" stroke-width="2"/><ellipse cx="150" cy="86" rx="74" ry="16" fill="#ccd0bb" stroke="#495c4f" stroke-width="3"/><ellipse cx="150" cy="88" rx="65" ry="10" fill="'+d+'"/><path d="M87 105q13 12 57 12 48 0 70-13" fill="none" stroke="#f3edd7" opacity=".33"/><g transform="translate(148 168) scale(1.25)">'+label+'</g>',
 bottle:'<path d="M135 64h48l9 17 13 24 3 116q0 21-49 22-48-1-48-23l2-114 13-25Z" fill="'+g+'" stroke="#445347" stroke-width="2"/><path d="M135 64h48l9 17q-35 11-66 0Z" fill="'+d+'"/><rect x="133" y="37" width="53" height="33" rx="9" fill="#34483e"/><path d="M143 40v25m8-25v25m8-25v25m8-25v25m8-25v25" stroke="#6b7c66" stroke-width="1"/><ellipse cx="159" cy="39" rx="24" ry="5" fill="#677360"/><path d="M120 105q25 10 76 0m-79 105q39 9 84 0" fill="none" stroke="#d9deb8" opacity=".52"/><g transform="translate(159 175) scale(1.3)">'+label+'</g>',
 kettle:'<path d="M106 103Q94 35 155 32q63 2 57 74" fill="none" stroke="#293d35" stroke-width="10"/><path d="M87 150q-15-2-27-27l-16-8 12 40q9 19 35 27" fill="'+d+'" stroke="#394b42" stroke-width="2"/><path d="M86 137q14-41 76-41 60 0 75 40l14 53q7 28-87 38-91-9-87-36Z" fill="'+g+'" stroke="#42574b" stroke-width="2"/><ellipse cx="163" cy="112" rx="66" ry="17" fill="#9ca394" stroke="#43544b" stroke-width="2"/><ellipse cx="163" cy="108" rx="52" ry="11" fill="'+d+'"/><rect x="148" y="92" width="31" height="15" rx="4" fill="#344b3c"/><path d="M87 154q28 19 76 19t76-19" fill="none" stroke="#b0bab0" opacity=".5"/><g transform="translate(163 194)">'+label+'</g>',
 lantern:'<path d="M130 86V65q0-23 29-23t29 23v21" fill="none" stroke="#435547" stroke-width="5"/><path d="M124 83h69l11 29-1 89-14 22h-61l-15-22 1-89Z" fill="'+g+'" stroke="#4b5d4a" stroke-width="2"/><path d="M115 107h86l-13 17h-63Z" fill="'+d+'"/><path d="M125 123h63v73h-63Z" fill="#e8bb71" stroke="#675747" stroke-width="2"/><path d="M137 124h41v72h-41Z" fill="#ffdc99"/><path d="M143 126h8v67h-8Z" fill="#fff1c0" opacity=".7"/><path d="M125 197h63l15 10-14 14h-61l-14-14Z" fill="'+d+'"/><path d="M132 209h51" stroke="#bfa970" stroke-width="1"/><g transform="translate(160 101) scale(.8)">'+label+'</g>',
 headlamp:'<path d="M69 152C67 74 184 52 248 83q25 11 25 38v35H69Z" fill="none" stroke="#657360" stroke-width="18"/><path d="M71 139q68-33 197-37" fill="none" stroke="#cad0b0" stroke-dasharray="3 4" stroke-width="2"/><rect x="58" y="116" width="159" height="89" rx="31" fill="'+g+'" stroke="#2c443b" stroke-width="3"/><rect x="72" y="130" width="117" height="61" rx="25" fill="#304538"/><ellipse cx="132" cy="160" rx="44" ry="23" fill="#cdd0ae"/><ellipse cx="132" cy="160" rx="34" ry="18" fill="#eef1dc"/><ellipse cx="130" cy="158" rx="18" ry="9" fill="#f9e3aa"/><path d="M200 147v30" stroke="#d1ceaa" stroke-width="2"/>',
 jacket:'<path d="M132 85q-11-13-2-33 9-19 30-20 23 2 31 21 6 18-2 32l35 17 40 111-32 13-32-67 6 79h-92l6-79-33 67-31-13 40-111Z" fill="'+g+'" stroke="#3e5446" stroke-width="2"/><path d="M132 85q29 13 57 0l19 10-37 35-11 97-11-97-37-35Z" fill="'+l+'" opacity=".66"/><path d="M160 90v144m-26-73-10 28m61-28 10 28" stroke="#354e42" stroke-width="3" fill="none"/><path d="M140 77q-5-18 10-27h20q17 9 11 26M84 222l-24-8m176 8 24-8M115 229h91" fill="none" stroke="#d2dab2" opacity=".53" stroke-width="1.5"/><g transform="translate(181 137) scale(.7)">'+label+'</g>',
 cap:'<path d="M74 158q4-67 74-77 69-9 97 65l-9 30-99 16Z" fill="'+g+'" stroke="#52614d" stroke-width="2"/><path d="M73 159q61 18 100 26l-28 11q-53 10-111 6-12-3-4-11Z" fill="'+d+'"/><path d="M32 197q52 4 101-8M79 156q33-48 82-72m4 4q34 23 49 70" stroke="#d1d0aa" stroke-width="1.5" opacity=".57" fill="none"/><g transform="translate(167 143) scale(1.13)">'+label+'</g>',
 compass:'<g transform="rotate(-18 163 143)"><rect x="81" y="61" width="158" height="164" rx="15" fill="'+g+'" stroke="#7a795a" stroke-width="2"/><path d="M100 79v125m8-121v112m103-111v122" fill="none" stroke="#f0e2bb" stroke-dasharray="2 3"/><circle cx="162" cy="140" r="61" fill="#3f4e42" stroke="#d1b679" stroke-width="5"/><circle cx="162" cy="140" r="48" fill="#ebe6cc" stroke="#765f43" stroke-width="2"/><path d="M162 99v13m0 58v11m-42-41h12m61 0h11m-72-29 8 8m44 44 8 8m-60 0 8-8m44-44 8-8" stroke="#626a52" stroke-width="2"/><path d="M162 109 153 149l28 16-10-31Z" fill="#b5573f"/><path d="m162 109 9 25 10 31-18-12Z" fill="#38584b"/><circle cx="162" cy="141" r="4.5" fill="#e4d19d" stroke="#3a5246"/><path d="M229 203q25 17 32 0 8-18-3-29" stroke="#4a5745" fill="none" stroke-width="4"/></g>',
 map:'<g transform="rotate(-12 158 143)"><rect x="73" y="56" width="173" height="178" rx="9" fill="#7b8064" opacity=".22"/><path d="m87 58 45 12 51-14 46 13v140l-46-13-51 16-45-13Z" fill="'+g+'" stroke="#58684d" stroke-width="2"/><path d="m132 70 51-14v140l-51 16Z" fill="#e5ddbc"/><path d="M97 82q35-8 43 18t43 11 34-16m-120 7q27-12 41 10t41 14 38-13m-120 15q30-10 43 12t41 15 36-11m-120 11q32-9 43 14t41 11 36-9m-120 17q34-7 43 14t43 11 34-11" fill="none" stroke="#677957" stroke-width="1" opacity=".8"/><path d="m116 185 35-34 21-5 28-34" fill="none" stroke="#a94e39" stroke-width="2" stroke-dasharray="4 3"/><circle cx="200" cy="112" r="4" fill="#a94e39"/></g>'
 }[p.shape];
 return '<svg viewBox="0 0 320 265" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs><linearGradient id="'+id+'-body" x2="1" y2=".8"><stop stop-color="#b6bfa3"/><stop offset=".29" stop-color="'+p.color+'"/><stop offset="1" stop-color="#324b3f"/></linearGradient><linearGradient id="'+id+'-dark" x2=".9" y2="1"><stop stop-color="'+p.color+'"/><stop offset="1" stop-color="#263a31"/></linearGradient><linearGradient id="'+id+'-light" x2="1" y2="1"><stop stop-color="#d4cfaa"/><stop offset="1" stop-color="'+p.color+'"/></linearGradient><radialGradient id="'+id+'-shadow"><stop stop-color="#2f493f" stop-opacity=".45"/><stop offset="1" stop-color="#324039" stop-opacity="0"/></radialGradient></defs><ellipse cx="161" cy="229" rx="116" ry="22" fill="url(#'+id+'-shadow)"/>'+shape+'</svg>';
}
function card(p){
 const inKit=chosen.has(p.id);
 return '<article class="product"><button class="product-frame" style="--item-bg:'+p.bg+'" data-details="'+p.id+'" aria-label="View '+p.name+'">'+(p.badge?'<span class="badge">'+p.badge+'</span>':'')+productArt(p)+'</button><div class="product-copy"><h3>'+p.name+'</h3><p>'+p.desc+'</p><strong class="price">'+money(p.price)+'</strong><div class="actions"><button type="button" class="solid" data-details="'+p.id+'">View details</button><button type="button" class="outline" data-add="'+p.id+'" aria-pressed="'+inKit+'">'+(inKit?'In your kit':'Add to kit')+'</button></div></div></article>';
}
function searchable(p){
 const g=groups.find(g=>g.id===p.group);
 return [p.name,p.desc,p.badge,g.name,g.kicker,...p.specs].join(' ').toLowerCase();
}
function paint(){
 const query=els.query.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
 const matches=catalogue.filter(p=>query.every(word=>searchable(p).includes(word)));
 const list=matches.filter(p=>category==='all'||p.group===category);
 const sorter={low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,az:(a,b)=>a.name.localeCompare(b.name)}[els.sort.value];
 const sortList=a=>sorter?a.sort(sorter):a;
 els.chips.innerHTML=[{id:'all',name:'All'},...groups].map(g=>'<button class="chip" type="button" data-filter="'+g.id+'" aria-pressed="'+(g.id===category)+'">'+g.name+'<small>'+matches.filter(p=>g.id==='all'||p.group===g.id).length+'</small></button>').join('');
 els.tiles.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category)));
 let output='';
 if(els.sort.value==='featured'){
  output=groups.map(g=>{
    const rows=list.filter(p=>p.group===g.id);
    if(!rows.length)return '';
    return '<section class="section"><div class="wrap"><div class="section-top"><div><p class="eyebrow">'+g.kicker+'</p><h2>'+g.name+'</h2><p>'+g.desc+'</p></div><span>'+rows.length+' '+(rows.length===1?'ITEM':'ITEMS')+'</span></div><div class="grid">'+rows.map(card).join('')+'</div></div></section>';
  }).join('');
 }else if(list.length){
   output='<section class="section"><div class="wrap"><div class="section-top"><div><p class="eyebrow">Shop all equipment</p><h2>'+(category==='all'?'All equipment':groups.find(g=>g.id===category).name)+'</h2></div><span>'+list.length+' '+(list.length===1?'ITEM':'ITEMS')+'</span></div><div class="grid">'+sortList(list).map(card).join('')+'</div></div></section>';
 }
 els.results.innerHTML=output||'<div class="empty wrap"><h2>No equipment found</h2><p>Try another search or start with all equipment.</p><button class="solid lime" type="button" data-clear>Clear search and filters</button></div>';
 els.status.textContent=list.length+' '+(list.length===1?'item':'items')+' shown';
}
function updateCount(){
 document.querySelectorAll('[data-count]').forEach(e=>{e.textContent=chosen.size;e.toggleAttribute('data-empty',!chosen.size);});
 const icon=by('.bag-icon');icon.setAttribute('aria-label','Open your kit, '+chosen.size+(chosen.size===1?' item':' items'));
 if(els.kit.open)paintKit();
 document.querySelectorAll('[data-add]').forEach(b=>{
   const active=chosen.has(b.dataset.add);
   b.setAttribute('aria-pressed',String(active));
   b.textContent=active?'In your kit':'Add to kit';
 });
}
function paintKit(){
 const kitItems=[...chosen].map(id=>dict[id]).filter(Boolean);
 els.total.textContent=money(kitItems.reduce((t,p)=>t+p.price,0));
 els.export.disabled=!kitItems.length;
 els.items.innerHTML=kitItems.map(p=>'<div class="kit-row"><div class="mini-art" style="--item-bg:'+p.bg+'">'+productArt(p)+'</div><div><strong>'+p.name+'</strong><small>'+money(p.price)+'</small></div><button data-remove="'+p.id+'" aria-label="Remove '+p.name+'">Remove</button></div>').join('')||'<p class="kit-empty">Nothing packed yet.<br>Add equipment to make your own checklist.</p>';
}
function toggle(id,removeOnly=false){
 const p=dict[id];if(!p)return;
 const removing=removeOnly||chosen.has(id);
 if(removing)chosen.delete(id);else chosen.add(id);
 try{localStorage.setItem('field-supply-kit-v1',JSON.stringify([...chosen]));}catch{}
 updateCount();
 clearTimeout(toastTimer);els.toast.textContent=p.name+(removing?' removed from your kit':' added to your kit');els.toast.classList.add('show');
 toastTimer=setTimeout(()=>els.toast.classList.remove('show'),2200);
}
function showDetails(id){
 const p=dict[id];if(!p)return;
 detailId=id;
 const group=groups.find(g=>g.id===p.group);
 els.body.innerHTML='<div class="detail-content"><div class="detail-art" style="--item-bg:'+p.bg+'">'+productArt(p)+'</div><div class="detail-copy"><p class="eyebrow">'+group.kicker+'</p><h2 id="detail-title">'+p.name+'</h2><p>'+p.desc+'</p><ul class="specs">'+p.specs.map(t=>'<li>'+t+'</li>').join('')+'</ul><strong>'+money(p.price)+'</strong><button class="solid lime" type="button" data-add="'+id+'">Add to kit</button></div></div>';
 updateCount();els.detail.showModal();
}
function showKit(){paintKit();els.kit.showModal();}
function saveKit(){
 const lines=['FIELD SUPPLY | TRAIL CHECKLIST','',...[...chosen].map(id=>{const p=dict[id];return '[ ] '+p.name+'  '+money(p.price)+'  /  '+p.specs.join(' · ');}), '','Estimated total: '+els.total.textContent,'Fictional catalogue demo. No orders or payment.'];
 const file=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'});
 const a=document.createElement('a'),url=URL.createObjectURL(file);
 a.href=url;a.download='field-supply-checklist.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);
}
els.tiles.innerHTML=groups.map((g,i)=>'<li><button class="tile" type="button" data-filter="'+g.id+'" style=\'--scene:'+terrain(g.tone,i)+';--hue:'+g.tone+'\'><span class="tile-inner"><span>'+g.name+'</span><span class="tile-dot" aria-hidden="true"></span></span></button></li>').join('');
els.query.addEventListener('input',paint);
els.query.addEventListener('keydown',e=>{if(e.key==='Enter')by('#catalog').scrollIntoView();});
els.sort.addEventListener('change',paint);
for(const dialog of [els.detail,els.kit]){dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>=b.right||e.clientY<b.top||e.clientY>=b.bottom)dialog.close();}});}
els.export.addEventListener('click',saveKit);
document.addEventListener('click',e=>{
 const target=e.target.closest('button,a[data-filter]');if(!target)return;
 if(target.hasAttribute('data-filter')){
  category=target.dataset.filter;const onChip=target.matches('.chip');paint();
  if(onChip)els.chips.querySelector('[data-filter="'+category+'"]').focus({preventScroll:true});else if(target.closest('.tiles'))by('#catalog').scrollIntoView();
 }
 else if(target.hasAttribute('data-clear')){category='all';els.query.value='';els.sort.value='featured';paint();els.chips.querySelector('[data-filter="all"]').focus({preventScroll:true});}
 else if(target.hasAttribute('data-open-kit'))showKit();
 else if(target.hasAttribute('data-dismiss'))target.closest('dialog').close();
 else if(target.dataset.details)showDetails(target.dataset.details);
 else if(target.dataset.add)toggle(target.dataset.add);
 else if(target.dataset.remove){const next=target.closest('.kit-row').nextElementSibling?.querySelector('button')?.dataset.remove;toggle(target.dataset.remove,true);(next&&els.items.querySelector('[data-remove="'+next+'"]')||els.kit.querySelector('[data-dismiss]')).focus();}
});
paint();updateCount();
