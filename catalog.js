(function(){
'use strict';
const originalOrigin='./';
const index = new Map([...workGroups, ...videoGroups].flatMap(group=>group.items).map(entry=>[entry.id,entry]));
const preview = document.querySelector('#preview');
const previewMedia = document.querySelector('#preview-media');
const styleText = document.querySelector('#style-text');
const goalText = document.querySelector('#goal-text');
const copyStatus = document.querySelector('#copy-status');
const copyText = document.querySelector('#copy-text');

function button(label,field,id,css='') {
  return '<button type="button" class="button '+css+'" data-'+field+'="'+id+'">'+label+'</button>';
}
function link(label,url,opts='') {
  return '<a href="'+url+'" class="button" target="_blank" rel="noopener" '+opts+'>'+label+'</a>';
}
function compactVideoPath(entry) {
  return entry.mobile ? originalOrigin+'video/mobile/'+entry.id : '';
}

function bilibiliUrl(entry) {
  return /^BV[0-9A-Za-z]{10}$/.test(entry.bilibili || '') ? 'https://www.bilibili.com/video/'+entry.bilibili+'/' : '';
}

function bilibiliLink(entry) {
  const url=bilibiliUrl(entry);
  return url ? link('去 B 站观看',url,'data-playback="bilibili"') : '';
}

function renderVideo(entry) {
  const compact = compactVideoPath(entry);
  const source = compact ? compact+'.mp4' : entry.url;
  const video = document.createElement('video');
  const status = document.querySelector('#preview-video-status');
  let waitTimer;

  video.controls = true;
  video.playsInline = true;
  video.poster = entry.thumb || entry.image;
  video.setAttribute('aria-label',entry.title);
  previewMedia.replaceChildren(video);

  function showStatus(message) {
    if (!video.isConnected) return;
    status.textContent = message;
    status.hidden = false;
  }
  function clearWait() {
    clearTimeout(waitTimer);
    waitTimer = undefined;
  }
  function showSlowPlayback() {
    clearWait();
    showStatus(entry.bilibili ? '视频加载较慢。可点「B 站看成片」继续观看。' : '站内备用播放暂时不可用，B 站入口仍待核实。');
  }
  function waitForPlayback() {
    if (waitTimer || !video.isConnected) return;
    showStatus('正在加载视频…');
    waitTimer = setTimeout(() => {
      if (video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) showSlowPlayback();
      else playbackReady();
    },5500);
  }
  function playbackReady() {
    clearWait();
    if (video.isConnected) status.hidden = true;
  }

  video.addEventListener('waiting',waitForPlayback);
  video.addEventListener('error',showSlowPlayback);
  video.addEventListener('playing',playbackReady);
  video.addEventListener('error',()=>{if(compact&&!video.dataset.originalFallback){video.dataset.originalFallback='true';video.src=entry.url;video.play().catch(()=>{});}});
  video.src = source;
  waitForPlayback();
  video.play().catch(error => {
    if (error.name === 'NotAllowedError') {
      clearWait();
      showStatus('点播放器上的播放键开始观看。');
    }
  });
}

function card(entry,groupId) {
  let visual;
  if (entry.type === 'web' && !entry.image) {
    visual = '<div class="screen iframe"><iframe loading="lazy" src="'+entry.url+'" title="'+entry.title+'页面缩图" tabindex="-1" inert></iframe></div>';
  } else {
    const compact = compactVideoPath(entry);
    const cover = '<img src="'+(entry.thumb || entry.image)+'" alt="" loading="lazy" decoding="async">'+(entry.cover?'<span class="course-title"><small>一格实操课</small><strong>'+entry.cover+'</strong></span>':'')+(entry.type==='video'?'<span class="play-hint" aria-hidden="true"></span>':'');
    if (entry.type === 'video' && bilibiliUrl(entry)) {
      visual = '<a class="screen" href="'+bilibiliUrl(entry)+'" target="_blank" rel="noopener" data-playback="bilibili" aria-label="B 站观看 '+entry.title+'">'+cover+'</a>';
    } else if (entry.type === 'web' || entry.type === 'ppt') {
      visual = '<a class="screen '+(entry.type==='web'?'photo':'')+'" href="'+(entry.preview||entry.url)+'" target="_blank" rel="noopener" aria-label="打开'+entry.title+'">'+cover+'</a>';
    } else {
      visual = '<button type="button" class="screen '+(entry.cls||'')+'" data-view="'+entry.id+'" aria-label="查看'+entry.title+'">'+cover+'</button>';
    }
  }
  let primary;
  if (entry.type === 'web') primary=link(entry.action||'打开演示',entry.url);
  if (entry.type === 'ppt') primary=(entry.live?link('播放网页演示',entry.live):'')+link('查看封面',entry.image);
  if (entry.type === 'art') primary=button(entry.action||(entry.cover?'查看封面':'查看原图'),'view',entry.id);
  if (entry.type === 'video') primary=bilibiliLink(entry) || button('站内备用播放','view',entry.id)+'<span class="group-note">B 站入口待核实</span>';
  return '<article class="product" data-entry="'+entry.id+'" data-type="'+entry.type+'" data-group="'+groupId+'"><div class="display-frame">'+visual+'</div>'+'<div class="product-text"><h4>'+entry.title+'</h4><p>'+entry.note+'</p><div class="actions">'+primary+
    (entry.extra && !(entry.type==='video' && /\.mp4(?:[?#]|$)/i.test(entry.extra[0]))?link(entry.extra[1],entry.extra[0]):'')+button('选参考','choose',entry.id,'choose')+'</div></div></article>';
}
const videoCredit = '选题、口播、剪辑、成片与发布均由本人完成。';
const videoCredits = new Map([...workGroups, ...videoGroups].flatMap(group =>
  group.items.map(entry => [entry.id, entry.credit ?? group.credit ?? videoCredit])
));
function render(groups, jumps, sections, credit = '') {
  const type = sections === 'work-sections' ? 'work' : 'video';
  const total = groups.reduce((count, group) => count + group.items.length, 0);
  const root = type === 'work' ? 'works' : 'video';
  const home = type === 'work' ? '作品概览' : '全部系列';
  const nav = document.getElementById(jumps);
  nav.innerHTML = collectionLink(root,type === 'work' ? 'overview' : 'all',type,home,total) + groups.map(group=>collectionLink(group.id,group.id,type,group.title,group.items.length)).join('');
  document.getElementById(sections).innerHTML = groups.map(group => {
    const groupCredit = group.credit ?? credit;
    return '<section class="group" id="'+group.id+'"><header class="group-head"><div><h3>'+group.title+'</h3>'+
      (group.note?'<p class="group-note">'+group.note+'</p>':'')+

      (groupCredit?'<p class="creation-credit">'+groupCredit+'</p>':'')+
      '</div><span class="group-count">'+group.items.length+' 件作品</span></header>'+
      '<div class="cards">'+group.items.map(entry=>card(entry,group.id)).join('')+'</div>'+
      (type === 'work' && group.items.length > 3 ? '<div class="group-overview-more"><a class="button" href="#'+group.id+'">查看该分类全部 '+group.items.length+' 件</a></div>' : '')+'</section>';
  }).join('');
}

function collectionLink(anchor,group,type,title,count) {
  return '<a href="#'+anchor+'" data-collection="'+type+'" data-group-target="'+group+'"><span>'+title+'</span><span class="category-count" aria-hidden="true">'+count+'</span></a>';
}

function renderScreenshotGallery(entry) {
  const gallery = document.createElement('div');
  gallery.className = 'screenshot-gallery';
  const controls = document.createElement('div');
  controls.className = 'screenshot-controls';
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label',entry.galleryLabel ?? '切换实机截图');
  const fullImage = document.createElement('a');
  fullImage.target = '_blank';
  fullImage.rel = 'noopener';
  const image = document.createElement('img');
  fullImage.append(image);
  const choices = entry.gallery.map((screen, position) => {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.className = 'button';
    choice.textContent = screen.label;
    choice.addEventListener('click', () => showScreen(position));
    return choice;
  });
  function showScreen(position) {
    const screen = entry.gallery[position];
    image.src = position === 0 ? (entry.thumb || screen.image) : screen.image;
    const requested = screen.image;
    const full = new Image();
    full.onload = () => { if (fullImage.getAttribute('href') === requested) image.src = requested; };
    full.src = requested;
    image.alt = entry.title+' · '+screen.label;
    fullImage.href = screen.image;
    fullImage.setAttribute('aria-label','新窗口打开'+screen.label+'原图');
    choices.forEach((choice, index) => choice.setAttribute('aria-pressed', String(index === position)));
  }
  controls.append(...choices);
  gallery.append(controls,fullImage);
  showScreen(0);
  previewMedia.replaceChildren(gallery);
}

function openPreview(entry) {
  document.querySelector('#preview-video-status').hidden = true;
  document.querySelector('#preview-title').textContent=entry.title;
  const credit = entry.type === 'video' ? (videoCredits.get(entry.id) ?? videoCredit) : '';
  document.querySelector('#preview-note').textContent = credit ? entry.note+' '+credit : entry.note;
  if (entry.gallery) {
    renderScreenshotGallery(entry);
  } else if (entry.type !== 'video') {
    previewMedia.innerHTML=entry.cover?'<div class="expanded-course"><img src="'+(entry.thumb||entry.image)+'" alt=""><span class="course-title"><small>一格实操课</small><strong>'+entry.cover+'</strong></span></div>':'<a href="'+entry.image+'" target="_blank" rel="noopener" aria-label="新窗口打开高清图"><img src="'+(entry.thumb||entry.image)+'" alt="'+entry.title+'"></a>';
  }
  if(entry.type==='art'&&!entry.gallery&&!entry.cover&&entry.thumb!==entry.image){
    const img=previewMedia.querySelector('img');
    const full=new Image();full.onload=()=>{if(img?.isConnected)img.src=entry.image;};full.src=entry.image;
  }
  const actions = document.querySelector('#preview-actions');
  const compact = compactVideoPath(entry);
  actions.innerHTML = bilibiliLink(entry)+button('选参考','choose',entry.id);
  if (entry.type === 'video') {
    if (!bilibiliUrl(entry)) actions.innerHTML += '<span class="group-note">B 站入口待核实</span>';
  } else if (entry.type === 'art' && !entry.gallery && !entry.cover) {
    actions.innerHTML += link('打开原图',entry.image);
  }
  renderReferences();
  preview.showModal();
  if (entry.type === 'video') renderVideo(entry);
}


function renderFeatured() {
  const items = [
    ['interactive-rain-in-reverse','keynote/opening.webp','倒放一场雨','在车窗敲出你的节奏，再亲手把雨夜倒回 42 秒前。','打开互动电影','互动网页'],
    ['xiaomian-starry-lesson','keynote/xiaomian-stage.webp','小绵陪你学 AI','从《星月夜》剪辑小课，到《倒放一场雨》三集精讲。跟着真实成片学怎么做、怎么改。','看小绵系列','4 部实操课','#project-xiaomian'],
    ['video-the-witness','keynote/witness.webp','见证人','用本地 MiniMax H3 制作的 30 秒原创短片。','在 B 站看成片','原创短片','https://www.bilibili.com/video/BV1DqkBzSE9o/']
  ];
  const switcher = document.querySelector('#feature-switch');
  const stage = document.querySelector('#feature-grid');
  const covers = items.map(([id,cover])=>cover||index.get(id).thumb||index.get(id).image);
  switcher.innerHTML = items.map(([, ,title, , ,category], position) =>
    '<button type="button" data-stage="'+position+'" aria-pressed="false"><img src="'+covers[position]+'" alt="" loading="lazy"><span><strong>'+title+'</strong><small>'+category+'</small></span></button>'
  ).join('');
  function show(position) {
    const [id,,title,detail,action,category,destination] = items[position];
    const entry = index.get(id);
    const cta = destination?.startsWith('#')
      ? '<a href="'+destination+'" class="button">'+action+'</a>'
      : destination
        ? link(action,destination)
        : '<div class="feature-actions">'+link(action,entry.url)+link(entry.extra[1],entry.extra[0])+'</div>';
    stage.innerHTML = '<article class="feature-stage" data-example="'+id+'"><img src="'+covers[position]+'" alt="" loading="lazy"><div class="feature-stage-copy"><h3>'+title+'</h3><p>'+detail+'</p>'+cta+'</div></article>';
    switcher.querySelectorAll('[data-stage]').forEach(control=>control.setAttribute('aria-pressed',String(Number(control.dataset.stage)===position)));
  }
  switcher.addEventListener('click',event=>{
    const item = event.target.closest('[data-stage]');
    if (item && item.getAttribute('aria-pressed') === 'false') show(Number(item.dataset.stage));
  });
  show(0);
}

const savedKey = 'yige-cinema-references-v1';
const references = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(savedKey)||'[]');
  if (Array.isArray(saved)) saved.filter(id=>index.has(id)).forEach(id=>references.add(id));
} catch {
  // The list still works for the current visit if storage is unavailable.
}
const referenceList = document.querySelector('#reference-list');
const referenceEmpty = document.querySelector('#reference-empty');
const navCount = document.querySelector('#nav-count');
const selectionStatus = document.querySelector('#selection-status');

function renderReferences() {
  navCount.hidden = references.size === 0;
  navCount.textContent = references.size;
  referenceEmpty.hidden = references.size > 0;
  referenceList.hidden = references.size === 0;
  const rows = [...references].map(id => {
    const item = document.createElement('li');
    const title = document.createElement('span');
    title.textContent = index.get(id).title;
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.dataset.removeReference = id;
    remove.textContent = '×';
    remove.setAttribute('aria-label','移除'+title.textContent);
    item.append(title,remove);
    return item;
  });
  referenceList.replaceChildren(...rows);
  document.querySelectorAll('[data-choose]').forEach(control => {
    const active = references.has(control.dataset.choose);
    control.setAttribute('aria-pressed',String(active));
    control.textContent = active ? '已选参考' : '选参考';
  });
}

function toggleReference(id) {
  const alreadySelected = references.has(id);
  if (alreadySelected) references.delete(id);
  else references.add(id);
  try {
    localStorage.setItem(savedKey,JSON.stringify([...references]));
  } catch {
    // Keep the working selection in memory.
  }
  selectionStatus.textContent = (alreadySelected?'已移除':'已加入参考清单')+'：'+index.get(id).title;
  renderReferences();
}

const query = document.querySelector('#work-search');
const clearSearch = document.querySelector('#clear-search');
const searchStatus = document.querySelector('#search-status');
const groupTitles = new Map([...workGroups,...videoGroups].map(group=>[group.id,group.title]));
const collections = [
  {type:'work',groups:workGroups,stage:'#work-sections',nav:'#work-jumps',root:'works'},
  {type:'video',groups:videoGroups,stage:'#video-sections',nav:'#video-jumps',root:'video'}
];
const active = {work:'overview',video:'all'};
const overviewGroups = new Set(['applied','interactive','web']);

function applySearch() {
  const words = query.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  let matches = 0;
  for (const collection of collections) {
    const {type, stage, nav} = collection;
    const counts = new Map();
    const overview = type === 'work' && !words.length && active.work === 'overview';
    if (type === 'work') document.getElementById('work-directory').toggleAttribute('data-overview',overview);
    document.querySelectorAll(stage+' .group').forEach(group=>{
      let groupMatches = 0;
      group.querySelectorAll('.product[data-entry]').forEach((product,position)=>{
        const entry = index.get(product.dataset.entry);
        const searchable = [entry.title,entry.originalTitle,entry.note,entry.cover,groupTitles.get(group.id)].filter(Boolean).join(' ').toLocaleLowerCase();
        const found = words.every(word=>searchable.includes(word));
        product.hidden = !found || (overview && position >= 3);
        if (found) groupMatches++;
      });
      counts.set(group.id,groupMatches);
      group.hidden = words.length ? !groupMatches : overview ? !overviewGroups.has(group.id) : active[type] !== 'all' && active[type] !== group.id;
      group.querySelector('.group-count').textContent = overview && overviewGroups.has(group.id) && groupMatches > 3 ? '先看 '+Math.min(3,groupMatches)+' 件 · 共 '+groupMatches+' 件' : groupMatches+' 件作品';
    });
    const subtotal = [...counts.values()].reduce((a,b)=>a+b,0);
    matches += subtotal;
    document.querySelectorAll(nav+' [data-group-target]').forEach(control=>{
      const id = control.dataset.groupTarget;
      const count = id === 'all' || id === 'overview' ? subtotal : counts.get(id);
      control.querySelector('.category-count').textContent = count;
      control.setAttribute('aria-current',String(!words.length&&active[type]===id));
      control.hidden = !!words.length && count === 0;
    });
  }
  document.getElementById('work-back-overview').hidden = !!words.length || active.work === 'overview';
  clearSearch.hidden = words.length === 0;
  searchStatus.textContent = words.length ? (matches?'找到 '+matches+' 件作品':'没找到匹配作品，试试名称或类别。') : '';
}

function selectLocation(hash,resetSearch=false) {
  const group = hash.slice(1);
  const showAllVideos = group === "video";
  const showOverview = group === "works" || group === "work-sections";
  const collection = collections.find(item =>
    (showAllVideos && item.type === "video") || (showOverview && item.type === "work") || item.groups.some(entry => entry.id === group)
  );
  if (!collection) return false;
  active[collection.type] = showOverview ? "overview" : showAllVideos ? "all" : group;
  if (resetSearch) query.value = '';
  applySearch();
  return true;
}

function navState(){
  const current=location.hash;
  const videoRoute=videoGroups.some(g=>'#'+g.id===current);
  const workRoute=workGroups.some(g=>'#'+g.id===current);
  for(const a of document.querySelectorAll('nav.exhibit-links a')){
    const h=a.getAttribute('href');
    const fallback=(h==='#works'&&(workRoute||current==='#catalog-controls'||current==='#work-sections'))||(h==='#video'&&videoRoute);
    if(h===current||fallback){a.setAttribute('aria-current','location');}else{a.removeAttribute('aria-current');}
  }
}
window.addEventListener('hashchange',()=>{selectLocation(location.hash || '#video',true);navState();});
navState();

query.addEventListener('input',applySearch);
clearSearch.addEventListener('click',()=>{
  query.value = '';
  applySearch();
  query.focus();
});

document.addEventListener('click',event=>{
  const remove = event.target.closest('[data-remove-reference]');
  if (remove) {
    toggleReference(remove.dataset.removeReference);
    (referenceList.querySelector('button')||styleText).focus();
    return;
  }
  const anchor = event.target.closest('a[href^="#"]');
  if (anchor?.dataset.collection) {
    active[anchor.dataset.collection] = anchor.dataset.groupTarget;
    query.value = '';
    applySearch();
  } else if (anchor) {
    selectLocation(anchor.hash,true);
    if (query.value && anchor.hash === '#works') {
      query.value = '';
      applySearch();
    }
  }
  const target = event.target.closest('[data-view],[data-choose]');
  if (!target) return;
  const entry = index.get(target.dataset.view||target.dataset.choose);
  if (!entry) return;
  if (target.dataset.view) openPreview(entry);
  if (target.dataset.choose) toggleReference(entry.id);
});

document.querySelector('#close-preview').addEventListener('click',()=>preview.close());
preview.addEventListener('close',()=>{
  previewMedia.replaceChildren();
  document.querySelector('#preview-actions').replaceChildren();
});
document.querySelector('#copy-request').addEventListener('click',async()=>{
  const titles = [...references].map(id=>index.get(id).title);
  const choice = styleText.value.trim();
  const goal = goalText.value.trim();
  if (!titles.length&&!choice&&!goal) {
    copyStatus.textContent='选一件参考作品，或填写你想做的内容。';
    return;
  }
  const request = [
    '一格造物所 定制需求',
    titles.length?'参考作品\n'+titles.map(title=>'· '+title).join('\n'):'',
    choice?'补充参考 '+choice:'',
    goal?'希望制作 '+goal:''
  ].filter(Boolean).join('\n');
  try {
    await navigator.clipboard.writeText(request);
    copyText.hidden=true;
    copyStatus.textContent='已复制定制需求。';
  } catch {
    copyText.value=request;
    copyText.hidden=false;
    copyText.select();
    copyStatus.textContent='需求已选中，可以手动复制。';
  }
});

renderFeatured();
render(workGroups,'work-jumps','work-sections');
render(videoGroups,'video-jumps','video-sections',videoCredit);
if (selectLocation(location.hash)) {
  requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start',behavior:'instant'}));
} else applySearch();
renderReferences();

})();
