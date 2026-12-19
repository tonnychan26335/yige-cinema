'use strict';
const by=id=>document.getElementById(id), motion=by('opening'),motionBtn=by('motion');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const phone=matchMedia('(max-width: 580px)');
const base="./";
function videoUrl(path){return path.startsWith('new-media/')?path:base+'video/'+path;}
function setDive(){by('main-dive').href='demos/rain-in-reverse'+(phone.matches?'-mobile':'')+'.html';}
setDive();phone.addEventListener('change',setDive);
function motionText(){motionBtn.textContent=motion.ended?'重播开场画面':motion.paused?'播放开场画面':'暂停开场画面';}
function openingPlay(){if(by('main-stage').dataset.focus!=='short')return;if(!motion.getAttribute('src'))motion.src='keynote/opening.mp4';motion.muted=true;motion.play().catch(motionText);}
motionBtn.hidden=false;motionBtn.addEventListener('click',()=>{if(motion.paused||motion.ended)openingPlay();else motion.pause();motionText();});
motion.addEventListener('playing',()=>{motion.classList.add('live');motionText()});motion.addEventListener('pause',motionText);motion.addEventListener('ended',motionText);motion.addEventListener('error',()=>{motion.classList.remove('live');motionBtn.hidden=true;});
reduced.addEventListener('change',()=>{if(reduced.matches)motion.pause()});
if(!reduced.matches&&!navigator.connection?.saveData){if(document.readyState==='complete')openingPlay();else window.addEventListener('load',openingPlay,{once:true});}
const canvas=by('reel'), ctx=canvas.getContext('2d'), range=by('timeline'), note=by('demo-note'), timer=by('timecode');
const back=by('rewind'),forward=by('forward'),pause=by('pause'),loop='requestAnimationFrame' in window;
const count=48,fps=24,W=640,H=268;
let frame=47, atlas, started=false, phase='', raf=0, startTime=null;
function draw(next){
 frame=Math.max(0,Math.min(count-1,Math.round(next)));
 ctx.drawImage(atlas,(frame%6)*W,Math.floor(frame/6)*H,W,H,0,0,W,H);
 range.value=String(frame);const s=(frame/fps).toFixed(2).padStart(5,'0');
 timer.textContent=s+' 秒';range.setAttribute('aria-valuetext',s+' 秒，第 '+(frame+1)+' 帧');canvas.dataset.frame=frame;
}
function stop(status){cancelAnimationFrame(raf);raf=0;phase='';pause.disabled=true;if(status)note.textContent=status;}
function run(direction){
 if(!atlas||!loop)return;stop();
 if(direction<0 && frame===0)draw(count-1);
 if(direction>0 && frame===count-1)draw(0);
 const start=frame;phase=direction<0?'正在倒放':'正在正放';note.textContent=phase;pause.disabled=false;startTime=null;
 function tick(ts){if(startTime===null)startTime=ts;const f=start+direction*Math.floor((ts-startTime)*fps/1000);draw(f);
 if(f<=0&&direction<0||f>=count-1&&direction>0)stop(direction<0?'已回到镜头起点':'已到达镜头终点');else raf=requestAnimationFrame(tick);}
 raf=requestAnimationFrame(tick);
}
function init(){
 if(started)return;started=true;if(!ctx){note.textContent='浏览器未启用逐帧演示，可以观看正片预告。';return;}
 note.textContent='正在加载逐帧画面…';const img=new Image();img.onload=()=>{
  if(img.naturalWidth!==W*6||img.naturalHeight!==H*8){note.textContent='逐帧画面规格异常，可以观看正片预告。';return;}
  atlas=img;draw(frame);canvas.hidden=false;range.disabled=false;back.disabled=false;forward.disabled=false;note.textContent='向左拖回，或直接点倒放';
 };
 img.onerror=()=>note.textContent='逐帧画面暂时无法加载，可以观看正片预告。';img.src='keynote/reel.webp';
}
range.addEventListener('input',()=>{if(!atlas)return;const f=Number(range.value);stop('正在逐帧查看');draw(f);});
back.addEventListener('click',()=>run(-1));forward.addEventListener('click',()=>run(1));pause.addEventListener('click',()=>stop('已暂停，可继续拖动'));
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){init();io.disconnect();}},{rootMargin:'350px'});io.observe(by('experiment'));
}else init();
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(phase)stop('已暂停，可继续拖动');if(!motion.paused)motion.pause();}});
const source={
 short:['倒放一场雨 · 短预告','rain-in-reverse-trailer-30s.mp4','video/rain-in-reverse-trailer-30s.jpg'],
 long:['倒放一场雨 · 长预告','rain-in-reverse-trailer-long.mp4','keynote/long-premiere.webp'],
};
const heroEntries={short:'video-rain-in-reverse-trailer-30s',long:'video-rain-in-reverse-trailer-long',witness:'video-the-witness',xiaomian:'xiaomian-starry-lesson','claude-wow':'claude-source-code-showroom'};
const entries=[...workGroups,...videoGroups].flatMap(g=>g.items);
function heroBilibili(key){
 const bv=entries.find(v=>v.id===heroEntries[key])?.bilibili;
 return /^BV[0-9A-Za-z]{10}$/.test(bv || '') ? 'https://www.bilibili.com/video/'+bv+'/' : '';
}
function linkFilm(a,key,fallback){
 const url=heroBilibili(key);
 a.href=url||fallback;
 a.target=url?'_blank':'_self';
 if(url){a.rel='noopener';a.dataset.playback='bilibili';}
 else {a.removeAttribute('rel');delete a.dataset.playback;}
 return !!url;
}
const dialog=by('player'),player=dialog.querySelector('video'),status=by('media-status');let trigger=null,playbackTimer;
function clearPlaybackTimer(){clearTimeout(playbackTimer);}
for(const a of document.querySelectorAll('#premiere a[data-film]')) linkFilm(a,a.dataset.film,a.getAttribute('href'));
document.addEventListener('click',ev=>{
 const a=ev.target.closest('a[data-film]');
 if(!a||a.dataset.playback==='bilibili'||ev.defaultPrevented||ev.button!==0||ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.altKey||!dialog.showModal)return;
 const s=source[a.dataset.film];if(!s)return;ev.preventDefault();
 if(!motion.paused)motion.pause();if(phase)stop('已暂停，可继续拖动');
 trigger=a;by('movie-title').textContent=s[0];player.poster=s[2];by('direct').hidden=true;status.textContent='正在加载站内备用视频…';dialog.showModal();player.src=videoUrl(s[1]);clearPlaybackTimer();playbackTimer=setTimeout(()=>{if(dialog.open&&player.readyState<3)status.textContent='站内视频暂未加载。这个版本的 B 站入口仍待核实。';},5500);player.play().catch(e=>{if(dialog.open&&e.name==='NotAllowedError')status.textContent='请点播放器上的播放键。';});
});
player.addEventListener('playing',()=>{clearPlaybackTimer();status.textContent='';});player.addEventListener('error',()=>{clearPlaybackTimer();if(dialog.open)status.textContent='站内备用播放暂时不可用，B 站入口仍待核实。';});
dialog.addEventListener('close',()=>{clearPlaybackTimer();player.pause();player.removeAttribute('src');player.removeAttribute('poster');player.load();trigger?.focus({preventScroll:true});trigger=null;});
dialog.addEventListener('click',ev=>{if(ev.target!==dialog)return;const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)dialog.close()});
const shots=[{"key":"short","name":"倒放一场雨","english":"Rain in Reverse","category":"主展映 · 互动电影","lead":"整座城都在倒退。","end":"只有他往前。","meta":"故事时间","time":"02:17","cover":"keynote/opening.webp","thumb":"video/rain-in-reverse-trailer-30s.jpg","small":"倒放一场雨","qual":"30 秒预告","play":"看 30 秒预告","url":"rain-in-reverse-trailer-30s.mp4","next":"亲手倒放","nextUrl":"#experiment"},{"key":"long","name":"倒放一场雨","english":"Rain in Reverse · Extended","category":"长版展映 · 互动电影","lead":"从敲响车窗，到碎玻璃归位。","end":"多看一分钟，把线索连起来。","meta":"片长","time":"01:31","cover":"keynote/long-premiere.webp","thumb":"keynote/long-premiere.webp","small":"倒放一场雨","qual":"长版预告","play":"播放长预告","url":"rain-in-reverse-trailer-long.mp4","next":"亲手倒放","nextUrl":"#experiment"},{"key":"witness","name":"见证人","english":"The Witness","category":"原创短片 · 本地生成","lead":"从暗光关键帧到剪辑、混音。","end":"一支用本地 MiniMax H3 打磨的短片。","meta":"片长","time":"00:30","cover":"keynote/witness.webp","thumb":"keynote/witness.webp","small":"见证人","qual":"本地生成","play":"播放《见证人》","url":"mobile/video-the-witness.mp4","next":"看制作流程","nextUrl":"./demos/witness-workflow.html"},{"key":"xiaomian","name":"小绵陪你学 AI","english":"Xiaomian’s AI Workshop","category":"教学展映 · 星月夜剪辑小课","lead":"AI 图做成视频，","end":"为什么总像幻灯片？","meta":"片长","time":"03:37","cover":"keynote/xiaomian-stage.webp","thumb":"new-media/xiaomian-starry-lesson/poster.webp","small":"小绵陪你学 AI","qual":"星月夜剪辑小课","play":"播放小绵小课","url":"new-media/xiaomian-starry-lesson/film.mp4","next":"看小绵教学系列","nextUrl":"#project-xiaomian"},{"key":"claude-wow","name":"万物的源代码","english":"The Source Code of Everything","category":"Claude 惊艳作品 · 原创短片","lead":"从一道波开始，","end":"走进《万物的源代码》。","meta":"片长","time":"02:45","cover":"keynote/claude-wow-stage.webp","thumb":"new-media/claude-source-code-showroom/poster.jpg","small":"Claude 惊艳作品","qual":"万物的源代码","play":"播放《万物的源代码》","url":"new-media/claude-source-code-showroom/film.mp4","next":"看 Claude 作品系列","nextUrl":"#project-claude-wow"}];
const hero=by('main-stage'), cover=by('hero-cover'), mainPlay=by('hero-play'), trailer=by('strip-play'), nextAction=by('hero-next');
let active='short';
source.witness=['见证人','mobile/video-the-witness.mp4','keynote/witness.webp'];
for(const row of shots.filter(row=>row.url.startsWith('new-media/')))source[row.key]=[row.key==='xiaomian'?'小绵陪你学 AI · 星月夜剪辑小课':row.name,row.url,row.cover];
const selectionButtons=[...document.querySelectorAll('[data-screen]')];
function feature(key, event){
 const f=shots.find(row=>row.key===key);if(!f)return;
 active=key;hero.dataset.focus=key;cover.src=f.cover;
 if(key!=='short'){if(!motion.paused)motion.pause();motion.classList.remove('live');}
 motionBtn.hidden=key!=='short';
 by('hero-category').textContent=f.category;by('title').textContent=f.name;by('hero-english').textContent=f.english;
 by('hero-lead').textContent=f.lead;by('hero-end').textContent=f.end;by('hero-meta').textContent=f.meta;by('hero-time').textContent=f.time;
 mainPlay.dataset.film=f.key;const onBili=linkFilm(mainPlay,f.key,videoUrl(f.url));by('hero-play-text').textContent=onBili?'去 B 站观看':f.play;
 trailer.dataset.film=f.key;linkFilm(trailer,f.key,videoUrl(f.url));trailer.textContent=onBili?'去 B 站观看':'站内备用播放';
 nextAction.href=f.nextUrl;nextAction.textContent=f.next;
 by('screen-status').textContent='当前放映：'+f.small+' · '+f.qual+(onBili?'':' · B 站入口待核实');
 for(const b of selectionButtons)b.setAttribute('aria-pressed',String(b.dataset.screen===key));
 if(event?.detail>0&&by('title').getBoundingClientRect().bottom<80)hero.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'});
}
for(const b of selectionButtons)b.addEventListener('click',e=>feature(b.dataset.screen,e));
const requested=new URLSearchParams(location.search).get('film');
feature(shots.some(f=>f.key===requested)?requested:'short');
