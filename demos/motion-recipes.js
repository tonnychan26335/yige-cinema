'use strict';
const $=id=>document.getElementById(id);
const effects=[...document.querySelectorAll('[data-effect]')];
effects.forEach(button=>button.addEventListener('click',()=>{
  effects.forEach(item=>{
    const active=item===button;
    item.setAttribute('aria-pressed',active);
    $('effect-'+item.dataset.effect).hidden=!active;
  });
  if(button.dataset.effect==='scroll')followScroll();
}));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const scene=$('scroll-art');
const scrub=$('scrub');
let follows=true;
let scheduled=false;
function showShot(value){
  const progress=Math.round(Math.min(100,Math.max(0,value)));
  scrub.value=progress;
  $('scrub-value').value=progress+'%';
  $('shot-label').textContent=progress<32?'海岸全景':progress<68?'外观中景':'车身局部';
  scene.style.setProperty('--zoom',1+progress/125);
}
function followScroll(){
  if(follows&&!scene.closest('[hidden]')){
    const rect=scene.getBoundingClientRect();
    showShot((innerHeight*.8-rect.top)*100/(rect.height+innerHeight*.26));
  }
}
scrub.addEventListener('input',()=>{follows=false;showShot(Number(scrub.value));});
$('reconnect').addEventListener('click',()=>{follows=true;followScroll();});
addEventListener('scroll',()=>{
  if(scheduled||reduce.matches)return;
  scheduled=true;
  requestAnimationFrame(()=>{followScroll();scheduled=false;});
},{passive:true});
document.querySelectorAll('.spot').forEach(card=>card.addEventListener('pointermove',event=>{
  const rect=card.getBoundingClientRect();
  card.style.setProperty('--x',event.clientX-rect.left+'px');
  card.style.setProperty('--y',event.clientY-rect.top+'px');
}));
$('power').addEventListener('click',()=>{
  const on=$('power').getAttribute('aria-checked')==='false';
  $('power').setAttribute('aria-checked',String(on));
  $('switch-art').dataset.on=String(on);
  $('power-state').textContent=on?'桌灯已点亮':'桌灯已关闭';
});
const orb=$('spring-orb');
const pull=$('spring-pull');
const position={value:0};
let bounce;
function drawSpring(value){
  position.value=value;
  const travel=orb.parentElement.clientWidth-orb.offsetWidth;
  orb.style.setProperty('--slide',travel*value/100+'px');
}
function springBack(value){
  bounce?.cancel();
  drawSpring(value);
  $('spring-status').value='正在回弹';
  function settled(){
    pull.value=0;
    drawSpring(0);
    $('spring-status').value='已回到起点';
  }
  if(reduce.matches||!window.anime||value===0){settled();return;}
  const firm=$('spring-feel').value==='firm';
  bounce=window.anime.animate(position,{
    value:0,
    ease:window.anime.createSpring({stiffness:firm?185:106,damping:firm?19:9}),
    onUpdate:()=>drawSpring(position.value),
    onComplete:settled
  });
}
pull.addEventListener('input',()=>{
  bounce?.cancel();
  drawSpring(Number(pull.value));
  $('spring-status').value='拉伸 '+pull.value+'%';
});
pull.addEventListener('change',()=>springBack(Number(pull.value)));
$('spring-play').addEventListener('click',()=>springBack(90));
$('edge-btn').addEventListener('click',()=>{
  const active=$('edge-btn').getAttribute('aria-pressed')==='false';
  $('edge-btn').setAttribute('aria-pressed',String(active));
  $('edge-state').textContent=active?'流光运转中':'流光已暂停';
});
followScroll();
