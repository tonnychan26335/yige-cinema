(() => {
 const control=document.getElementById('back-top');
 if(!control)return;
 const focusTarget=document.querySelector('.exhibit-header .word');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let scheduled=false;
 const sync=()=>{ control.hidden=window.scrollY<Math.max(340,window.innerHeight*.62);scheduled=false;};
 const refresh=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(sync);}};
 addEventListener('scroll',refresh,{passive:true});addEventListener('resize',refresh,{passive:true});addEventListener('pageshow',refresh);
 control.addEventListener('click',ev=>{if(ev.detail===0)focusTarget?.focus({preventScroll:true});window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});});
 sync();
})();
