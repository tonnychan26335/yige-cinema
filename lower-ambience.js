(() => {
  'use strict';
  const scenePlan = [
    ['#new-works','keynote/starry-shot.webp','onset'],
    ['#featured','keynote/opening.webp','feature'],
    ['#works','keynote/story-city.webp','catalog'],
    ['#video','keynote/witness.webp','screening'],
    ['#experiment','keynote/demo.webp','scene'],
    ['.story','keynote/story-city.webp','scene'],
    ['#premiere','keynote/long-premiere.webp','screening'],
    ['.final','keynote/story-clock.webp','outro'],
    ['#custom','keynote/starry-shot.webp','outro']
  ];
  const cardSelector='.fresh-feature,.fresh-story,.feature-switch button,.feature-stage,.door,.product,.chapters figure,.screenings .film';
  const local = raw => {
    if (!raw) return null;
    try {
      const u=new URL(raw,document.baseURI);
      if (u.origin!==location.origin || !/\.(?:webp|avif|jpe?g|png|svg)$/i.test(u.pathname)) return null;
      return u.href;
    } catch { return null; }
  };
  function viewCard(e,area) {
    const card=e?.closest?.(cardSelector);
    return card && area.contains(card) ? card : null;
  }
  function thumb(card) {
    return local(card?.querySelector?.('img')?.getAttribute('src'));
  }
  const cue = new Map();
  const seen=typeof IntersectionObserver==='function' ? new IntersectionObserver(entries=>{
    for (const e of entries) if(e.isIntersecting){
      cue.get(e.target)?.();
      seen.unobserve(e.target);
    }
  },{rootMargin:'180px 0px'}) : null;
  for(const [selector,fallback,tone] of scenePlan){
    const area=document.querySelector(selector), initial=local(fallback);
    if(!area||!initial)continue;
    const wrap=document.createElement('div'), still=document.createElement('div');
    wrap.className='lower-field';still.className='lower-field-frame';
    wrap.setAttribute('aria-hidden','true');
    const imgs=[0,1].map(()=>{
      const img=document.createElement('img');img.alt='';img.decoding='async';img.className='lower-field-image';still.append(img);return img;
    });
    wrap.append(still);area.prepend(wrap);area.dataset.lowerAmbience=tone;
    let active=0, current=null, sequence=0, hovering=null, focused=null, waiting=false;
    const featureDefault=()=>selector==='#featured' ? thumb(area.querySelector('.feature-stage'))||initial : initial;
    const remember=()=>{
      const next=thumb(hovering)||thumb(focused)||featureDefault();
      if(!next)return;
      const stamp=++sequence;
      if(next===current)return;
      const slot=current===null?active:1-active, img=imgs[slot];
      let shown=false;
      const show=()=>{
        if(shown||stamp!==sequence||img.getAttribute('src')!==next)return;
        shown=true;
        imgs[active].classList.remove('is-lit');img.classList.add('is-lit');
        active=slot;current=next;
      };
      img.onload=show;img.onerror=()=>{};img.src=next;
      if(img.complete&&img.naturalWidth)show();
    };
    function warm(){if(waiting)return;waiting=true;area.classList.add('has-ambience');remember();}
    cue.set(area,warm);if(seen)seen.observe(area);else warm();
    area.addEventListener('pointerover',e=>{
      if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
      const entry=viewCard(e.target,area);
      if(entry===hovering)return;
      hovering=entry;warm();remember();
    },{passive:true});
    area.addEventListener('pointerout',e=>{
      if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
      if(!hovering||viewCard(e.target,area)!==hovering)return;
      const into=viewCard(e.relatedTarget,area);
      if(into===hovering)return;
      hovering=into;remember();
    },{passive:true});
    area.addEventListener('pointerleave',()=>{if(hovering){hovering=null;remember();}},{passive:true});
    area.addEventListener('focusin',e=>{
      focused=e.target.matches?.(':focus-visible') ? viewCard(e.target,area) : null;
      if(focused){warm();remember();}
    });
    area.addEventListener('focusout',e=>{
      if(!focused||viewCard(e.relatedTarget,area)===focused)return;
      focused=null;remember();
    });
    if(selector==='#featured' && typeof MutationObserver==='function'){
      const feature=area.querySelector('#feature-grid');
      if(feature)new MutationObserver(()=>{if(waiting&&!hovering&&!focused)remember();}).observe(feature,{childList:true});
    }
  }
})();
