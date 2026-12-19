'use strict';
const products=[
  {id:'coffee',name:'栖潮咖啡',category:'drink',note:'独立烘焙豆包装',price:68,image:'coffee-system.png'},
  {id:'tea',name:'醒月乌龙',category:'drink',note:'乌龙罐装礼盒',price:89,image:'tea-packaging.jpg'},
  {id:'cards',name:'云海遗迹',category:'paper',note:'插画收藏卡',price:32,image:'cards.png'}
];
const bag=new Map();
const goods=document.querySelector('#goods');
const filters=document.querySelector('#shop-filters');
const dialog=document.querySelector('#bag');
const rows=document.querySelector('#bag-items');
const status=document.querySelector('#shop-status');
function showGoods(category) {
  goods.innerHTML=products.filter(p=>category==='all'||p.category===category).map(p=>
    '<article><div class="goods-photo"><img src="../art/'+p.image+'" alt="'+p.name+'"><button type="button" data-add="'+p.id+'" aria-label="把'+p.name+'加入体验清单">＋</button></div><div class="goods-label"><div><h3>'+p.name+'</h3><p>'+p.note+'</p></div><strong>¥'+p.price+'</strong></div></article>'
  ).join('');
}
function showBag() {
  let count=0;
  let total=0;
  rows.innerHTML=products.filter(p=>bag.has(p.id)).map(p=>{
    const quantity=bag.get(p.id);
    count+=quantity;
    total+=p.price*quantity;
    return '<div class="bag-row"><b>'+p.name+'</b><div><button data-step="-1" data-product="'+p.id+'" aria-label="减少'+p.name+'">−</button> '+quantity+' <button data-step="1" data-product="'+p.id+'" aria-label="增加'+p.name+'">＋</button></div></div>';
  }).join('')||'<p class="muted">清单还是空的。</p>';
  document.querySelector('#bag-count').textContent=count;
  document.querySelector('#bag-total').textContent='¥'+total;
}
function change(id,step) {
  const n=(bag.get(id)||0)+step;
  if(n>0)bag.set(id,n);else bag.delete(id);
  showBag();
}
filters.addEventListener('click',event=>{
  const filter=event.target.closest('button[data-category]');
  if(!filter)return;
  filters.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',button===filter));
  showGoods(filter.dataset.category);
});
goods.addEventListener('click',event=>{
  const add=event.target.closest('[data-add]');
  if(!add)return;
  change(add.dataset.add,1);
  status.textContent='已加入'+products.find(p=>p.id===add.dataset.add).name+'，可打开体验清单查看。';
});
rows.addEventListener('click',event=>{
  const button=event.target.closest('[data-step]');
  if(button){
    change(button.dataset.product,Number(button.dataset.step));
    const replacement=[...rows.querySelectorAll('[data-step]')].find(item=>item.dataset.product===button.dataset.product&&item.dataset.step===button.dataset.step);
    (replacement||dialog.querySelector('form button')).focus();
  }
});
document.querySelector('#open-bag').addEventListener('click',()=>{showBag();dialog.showModal();});
showGoods('all');
