'use strict';
const artwork=[
  ['cape-in-bricks','积木','海岬公路','把车身、海面与悬崖压缩到一块小小的积木底板上。'],
  ['cape-in-paper','纸雕','海岬公路','从云形的开口往里看，同一张照片变成一层层裁开的纸景。'],
  ['ice-and-pencil','冰与彩铅','冰里有光','先看到结冰的廊道，近看才会发现冰的折射影响了彩铅人物和猫。'],
  ['sound-of-celadon','青釉','青釉有声','青瓷沿斜线展开，器物的开口与汉字笔画穿插。'],
  ['dunhuang-in-motion','工笔','敦煌乐舞','矿物色、飞袖和金色大字共同组成展览海报。']
];
const $=id=>document.getElementById(id);
const frame=document.querySelector('.frame');
let position=0;
let origin=null;
let loaded=0;
function show(index){
  const target=(index+artwork.length)%artwork.length;
  if(target===position&&loaded)return;
  position=target;
  loaded++;
  const [file,material,title,note]=artwork[target];
  const src='../art/'+file+'.jpg';
  $('current-material').textContent=material;
  $('current-title').textContent=title;
  $('current-note').textContent=note;
  $('active-art').src=src;
  $('active-art').alt=title+' · '+material;
  $('full-art').href=src;
  for(const button of $('material-select').querySelectorAll('button'))button.setAttribute('aria-pressed',Number(button.dataset.art)===target);
  frame.classList.remove('changing');
  requestAnimationFrame(()=>requestAnimationFrame(()=>frame.classList.add('changing')));
}
$('prev').addEventListener('click',()=>show(position-1));
$('next').addEventListener('click',()=>show(position+1));
$('material-select').addEventListener('click',event=>{
  const button=event.target.closest('[data-art]');
  if(button)show(Number(button.dataset.art));
});
frame.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
    event.preventDefault();
    show(position+(event.key==='ArrowRight'?1:-1));
  }
});
frame.addEventListener('pointerdown',event=>{
  if(event.button!==0)return;
  origin=event.clientX;
  frame.setPointerCapture(event.pointerId);
  frame.classList.add('dragging');
});
frame.addEventListener('pointermove',event=>{
  if(origin!==null)frame.style.setProperty('--drag',(event.clientX-origin)*.28+'px');
});
function endDrag(event){
  if(origin===null)return;
  const distance=event.clientX-origin;
  origin=null;
  frame.classList.remove('dragging');
  frame.style.removeProperty('--drag');
  if(event.type==='pointerup'&&Math.abs(distance)>=38)show(position+(distance<0?1:-1));
}
frame.addEventListener('pointerup',endDrag);
frame.addEventListener('pointercancel',endDrag);
const hero=document.querySelector('.gallery-intro');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let scheduled=false;
addEventListener('scroll',()=>{
  if(scheduled||reduced.matches)return;
  scheduled=true;
  requestAnimationFrame(()=>{
    hero.style.setProperty('--offset',Math.min(scrollY*.19,95)+'px');
    scheduled=false;
  });
},{passive:true});
show(0);
