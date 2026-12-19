'use strict';
const q=id=>document.getElementById(id);
const warehouse=[
  {id:'LT-012',name:'雾白灯罩',location:'货架 A · 02',count:15},
  {id:'LT-017',name:'微型电池',location:'货架 B · 01',count:3},
  {id:'LT-019',name:'黄铜门扣',location:'货架 C · 04',count:17},
  {id:'LT-021',name:'编织电源线',location:'货架 A · 03',count:2},
  {id:'LT-027',name:'壁灯底座',location:'货架 D · 01',count:22},
  {id:'LT-032',name:'磨砂玻璃片',location:'货架 C · 06',count:11}
];
const initialCounts=warehouse.map(row=>row.count);
const leads=[
  {id:'L-014',name:'独立咖啡店需要开业视觉',location:'厦门',source:'公开主题帖',status:'open',note:'示例证据｜新店准备开业，希望把菜单、咖啡杯和外带袋统一成一套视觉。'},
  {id:'L-018',name:'摄影社活动要做专题页',location:'广州',source:'活动讨论',status:'done',note:'示例证据｜计划发布活动日程、摄影路线和报名说明。'},
  {id:'L-023',name:'手作品牌需要产品目录',location:'深圳',source:'需求评论',status:'open',note:'示例证据｜已有样品图，需要一个能按用途分类的作品目录。'},
  {id:'L-027',name:'工作室想统一经营简报',location:'杭州',source:'公开主题帖',status:'open',note:'示例证据｜每周整理销售和库存，需把分散表格汇成一页简报。'}
];
let sortDirection=0;
function match(chunks,status) {
  const query=q('query').value.trim().toLowerCase();
  return chunks.join(' ').toLowerCase().includes(query)&&(q('status').value==='all'||q('status').value===status);
}
function label(kind,copy) {
  return '<span class="status '+kind+'">'+copy+'</span>';
}
function countRows(count) {
  q('row-count').textContent=count?'显示 '+count+' 条记录':'没有符合条件的记录。';
}
function renderStock() {
  q('sku-count').textContent=warehouse.length;
  q('total-stock').textContent=warehouse.reduce((sum,row)=>sum+row.count,0);
  q('low-count').textContent=warehouse.filter(row=>row.count<5).length;
  const filtered=warehouse.filter(row=>match([row.name,row.id,row.location],row.count<5?'low':'ok'));
  if(sortDirection)filtered.sort((a,b)=>(a.count-b.count)*sortDirection);
  q('stock-rows').innerHTML=filtered.map(row=>{
    const low=row.count<5;
    return '<tr><td><strong>'+row.name+'</strong><small>'+row.id+'</small></td><td>'+row.location+'</td><td>'+row.count+'</td><td>'+label(low?'warn':'good',low?'待补货':'正常')+'</td><td><button data-replenish="'+row.id+'" type="button" aria-label="补货 '+row.name+'">入库 +5</button></td></tr>';
  }).join('');
  countRows(filtered.length);
}
function renderLeads() {
  q('lead-count').textContent=leads.length;
  q('lead-open').textContent=leads.filter(row=>row.status==='open').length;
  q('lead-done').textContent=leads.filter(row=>row.status==='done').length;
  const filtered=leads.filter(row=>match([row.name,row.location,row.source],row.status));
  q('lead-rows').innerHTML=filtered.map(row=>'<tr><td><strong>'+row.name+'</strong><small>'+row.id+'</small></td><td>'+row.location+'</td><td>'+row.source+'</td><td>'+label(row.status==='open'?'warn':'good',row.status==='open'?'待复核':'已跟进')+'</td><td><button type="button" data-lead="'+row.id+'">详情</button></td></tr>').join('');
  countRows(filtered.length);
}
function bindFilters(render) {
  q('query').addEventListener('input',render);
  q('status').addEventListener('change',render);
  render();
}
if(q('stock-rows')){
  bindFilters(renderStock);
  document.addEventListener('click',event=>{
    const button=event.target.closest('[data-action],[data-replenish]');
    if(!button)return;
    if(button.dataset.replenish)warehouse.find(row=>row.id===button.dataset.replenish).count+=5;
    if(button.dataset.action==='stock-sort')sortDirection=sortDirection===1?-1:1;
    if(button.dataset.action==='stock-reset'){
      warehouse.forEach((row,i)=>row.count=initialCounts[i]);
      q('query').value='';
      q('status').value='all';
      sortDirection=0;
    }
    renderStock();
    if(button.dataset.replenish){
      const next=q('stock-rows').querySelector('[data-replenish="'+button.dataset.replenish+'"]');
      (next||q('status')).focus();
    }
  });
}
if(q('lead-rows')){
  const dialog=q('lead-detail');
  let active;
  bindFilters(renderLeads);
  q('lead-rows').addEventListener('click',event=>{
    const button=event.target.closest('[data-lead]');
    if(!button)return;
    active=leads.find(row=>row.id===button.dataset.lead);
    q('lead-title').textContent=active.name;
    q('lead-source').textContent=active.location+' · '+active.source;
    q('lead-evidence').textContent=active.note;
    q('lead-update').textContent=active.status==='open'?'标记已跟进':'移回待复核';
    dialog.showModal();
  });
  q('lead-update').addEventListener('click',()=>{
    active.status=active.status==='open'?'done':'open';
    dialog.close();
    renderLeads();
    const next=q('lead-rows').querySelector('[data-lead="'+active.id+'"]');
    (next||q('status')).focus();
  });
  document.querySelector('[data-action="lead-export"]').addEventListener('click',()=>{
    const cells=[['编号','需求','地区','来源','状态'],...leads.map(row=>[row.id,row.name,row.location,row.source,row.status==='open'?'待复核':'已跟进'])];
    const csv=cells.map(row=>row.map(value=>'"'+value.replaceAll('"','""')+'"').join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='找客工作台-演示线索.csv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
}
if(q('market-chart')){
  const chart=q('market-chart');
  const c=chart.getContext('2d');
  const series=[
    {name:'海湾制造',price:'18.26',change:'+1.61%',rule:'示例判断条件：价格回到均价线上方，同时观察成交量是否放大。',data:[40,47,35,55,61,51,67,65,79,68,86,76,82,103,89,100,112,106,130,123,135,126,144,139]},
    {name:'栖山通信',price:'24.04',change:'−0.54%',rule:'示例判断条件：价格接近观察区间下沿，记录后续是否重新回到区间。',data:[133,140,126,130,123,111,130,99,108,96,86,90,80,97,81,73,87,66,78,70,61,74,65,72]},
    {name:'岸桥能源',price:'12.67',change:'+0.32%',rule:'示例判断条件：比较开盘和收盘的偏离程度，盘中波动较大时继续复核。',data:[72,98,82,119,121,85,83,92,76,65,91,117,96,132,140,106,124,103,100,98,115,91,110,108]}
  ];
  function draw() {
    const item=series[Number(q('symbol').value)];
    q('quote-name').textContent=item.name;
    q('quote-price').textContent=item.price;
    q('quote-change').textContent=item.change;
    q('market-rule').textContent=item.rule;
    chart.setAttribute('aria-label',item.name+'，模拟分时走势，涨跌 '+item.change);
    const w=chart.width,h=chart.height;
    c.clearRect(0,0,w,h);
    c.strokeStyle='#29384b';
    for(let i=1;i<6;i++){
      c.beginPath();c.moveTo(0,i*h/6);c.lineTo(w,i*h/6);c.stroke();
    }
    const points=item.data.map((v,i)=>[4+i*(w-8)/(item.data.length-1),h-18-v*(h-35)/155]);
    c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.lineWidth=3;
    c.strokeStyle='#ffb665';
    c.stroke();
    c.lineTo(w-4,h);c.lineTo(4,h);c.closePath();
    const fill=c.createLinearGradient(0,0,0,h);
    fill.addColorStop(0,'#ffb66544');
    fill.addColorStop(1,'#ffb66502');
    c.fillStyle=fill;c.fill();
  }
  q('symbol').addEventListener('change',draw);
  draw();
}
