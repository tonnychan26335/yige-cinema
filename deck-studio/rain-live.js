'use strict';
const slides=[...document.querySelectorAll('.slide')],prev=document.querySelector('#prev'),next=document.querySelector('#next'),full=document.querySelector('#full'),bar=document.querySelector('#progress'),counter=document.querySelector('#counter');
let at=0;const n=slides.length,pad=i=>String(i).padStart(2,'0');
function show(page,focus=false){if(page<0||page>=n)return;at=page;slides.forEach((s,i)=>{s.hidden=i!==at;s.classList.toggle('on',i===at)});prev.disabled=at===0;next.disabled=at===n-1;bar.style.width=(at+1)*100/n+'%';counter.textContent=pad(at+1)+' / '+pad(n);if(focus)slides[at].querySelector('h1,h2').focus({preventScroll:true});}
prev.addEventListener('click',()=>show(at-1,true));next.addEventListener('click',()=>show(at+1,true));
document.addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;const k=e.key;if(['ArrowLeft','PageUp','ArrowRight','PageDown','Home','End'].includes(k)){e.preventDefault();show(k==='Home'?0:k==='End'?n-1:at+(['ArrowLeft','PageUp'].includes(k)?-1:1),true)}});
if(document.fullscreenEnabled){full.hidden=false;full.addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{full.textContent='无法全屏'}});document.addEventListener('fullscreenchange',()=>{full.textContent=document.fullscreenElement?'退出全屏':'全屏'})}
const phone=matchMedia('(max-width: 580px)'),demo=document.querySelector('#film-demo');function fix(){demo.href='../demos/rain-in-reverse'+(phone.matches?'-mobile':'')+'.html'}fix();phone.addEventListener('change',fix);
show(0);
