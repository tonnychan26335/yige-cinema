(() => {
  'use strict';
  const bar=document.querySelector('.exhibit-header'),hero=document.querySelector('#main-stage');
  const strip=document.querySelector('#program .strip');
  if (!bar||!hero||!strip) return;
  const buttons=[...strip.querySelectorAll('button[data-screen]')];
  const valid=new Set(buttons.map(b=>b.dataset.screen));
  let hovering=null,keyboard=null;
  function paint(){
    const current=valid.has(hero.dataset.focus)?hero.dataset.focus:'short';
    const peek=hovering||keyboard;
    bar.dataset.filmGlass=valid.has(peek)?peek:current;
    bar.dataset.filmPeek=String(Boolean(peek));
  }
  for(const b of buttons){
    b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'||e.pointerType==='pen'){hovering=b.dataset.screen;paint();}});
    b.addEventListener('pointerleave',()=>{if(hovering===b.dataset.screen){hovering=null;paint();}});
    b.addEventListener('pointercancel',()=>{if(hovering===b.dataset.screen){hovering=null;paint();}});
    b.addEventListener('focus',()=>{if(b.matches(':focus-visible')){keyboard=b.dataset.screen;paint();}});
    b.addEventListener('blur',()=>{if(keyboard===b.dataset.screen){keyboard=null;paint();}});
  }
  window.addEventListener('blur',()=>{hovering=null;keyboard=null;paint();});
  if(typeof MutationObserver==='function')new MutationObserver(paint).observe(hero,{attributes:true,attributeFilter:['data-focus']});
  strip.addEventListener('click',()=>{requestAnimationFrame(paint);});
  paint();
})();
