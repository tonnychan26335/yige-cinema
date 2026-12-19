'use strict';
const $=id=>document.getElementById(id);
const hero=$('beacon');
const scene=$('beacon-image');
const glow=$('lamp-position');
const modes={
  dawn:['晨雾时分','05:40','晨雾沿着岸线散开。岩石、白塔和远处的岛，依次从灰蓝里显出来。'],
  blue:['蓝调时刻','18:25','日落后的蓝调时刻，海与天只剩下两层蓝色。'],
  night:['夜航时段','20:10','岸线渐暗，灯塔的暖光在海面上标出岬角的位置。']
};
function alignLamp(){
  if(!scene.naturalWidth)return;
  const {width,height}=scene.getBoundingClientRect();
  const scale=Math.max(width/scene.naturalWidth,height/scene.naturalHeight);
  const fullWidth=scene.naturalWidth*scale;
  const fullHeight=scene.naturalHeight*scale;
  const [x,y]=getComputedStyle(scene).objectPosition.split(' ').map(Number.parseFloat);
  const left=(width-fullWidth)*x/100+fullWidth*.842;
  const top=(height-fullHeight)*y/100+fullHeight*.255;
  glow.style.setProperty('--lamp-x',left+'px');
  glow.style.setProperty('--lamp-y',top+'px');
}
function play(){
  hero.classList.remove('is-opening');
  void hero.offsetWidth;
  hero.classList.add('is-opening');
}
function setMode(mode){
  const [title,time,copy]=modes[mode];
  hero.dataset.time=mode;
  $('phase').textContent=title;
  $('scene-time').textContent=time+' · 示意时刻';
  $('weather').textContent=copy;
  $('modes').querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.time===mode)));
}
$('modes').addEventListener('click',event=>{
  const button=event.target.closest('button[data-time]');
  if(button)setMode(button.dataset.time);
});
$('replay').addEventListener('click',play);
scene.addEventListener('load',alignLamp);
new ResizeObserver(alignLamp).observe(scene);
alignLamp();
play();
const routes=[
  ['第一段','外海 · 对准岸线','灯塔处在右侧岬角。先辨认岸线的转折，再观察灯光出现的方向。'],
  ['第二段','航标 · 识别岬角','沿岸的白塔有独立的暖色光源。视线先跟着它，再比较两边海面的明暗。'],
  ['第三段','湾口 · 观察浪线','画面里的白色浪线顺着礁石转弯，从这里可以看出外海与湾口的边界。']
];
$('route-tabs').addEventListener('click',event=>{
  const button=event.target.closest('[data-segment]');
  if(!button)return;
  const [step,title,copy]=routes[Number(button.dataset.segment)];
  $('route-step').textContent=step;
  $('route-name').textContent=title;
  $('route-desc').textContent=copy;
  $('route-tabs').querySelectorAll('button').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
});
