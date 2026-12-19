'use strict';
const plants = [
  {name:'龟背竹',latin:'Monstera deliciosa',place:'客厅东窗',image:'monstera',score:78,temp:24,tempBand:[20,27],values:[52,8,61],state:'状态稳定',care:'下一次检查 · 明早',advice:'摸一下表土。表层偏干时再浇透，并倒掉托盘积水。',trend:1},
  {name:'虎尾兰',latin:'Dracaena trifasciata',place:'书房角落',image:'snake',score:86,temp:25,tempBand:[19,29],values:[32,6,44],state:'状态良好',care:'下一次检查 · 三天后',advice:'等土团干透后再浇水。室内背阴的位置可以少浇一些。',trend:2},
  {name:'铁线蕨',latin:'Adiantum raddianum',place:'北窗花架',image:'fern',score:69,temp:28,tempBand:[17,25],values:[72,5,74],state:'需要观察',care:'建议 · 调整摆放',advice:'移到有散射光的通风处。先检查介质有没有长期积水。',trend:3}
];
const metrics = [
  {label:'土壤水分',unit:'%', band:'土壤表层读数', step:1, colors:['#d8e67b','#8eab67']},
  {label:'日均光照',unit:'小时', band:'每日累计时长', step:.2, colors:['#dfd187','#a0945f']},
  {label:'环境湿度',unit:'%', band:'叶片周围空气', step:1.1, colors:['#9bd5b8','#5a9d91']}
];
const digits = {
  '0':['01110','11011','10001','10001','10001','11011','01110'],
  '1':['00100','01100','00100','00100','00100','00100','01110'],
  '2':['01110','10001','00001','00010','00100','01000','11111'],
  '3':['11110','00001','00001','01110','00001','00001','11110'],
  '4':['00010','00110','01010','10010','11111','00010','00010'],
  '5':['11111','10000','10000','11110','00001','10001','01110'],
  '6':['01110','10000','10000','11110','10001','10001','01110'],
  '7':['11111','00001','00010','00100','00100','01000','01000'],
  '8':['01110','10001','10001','01110','10001','10001','01110'],
  '9':['01110','10001','10001','01111','00001','00001','01110']
};
const find = selector => document.querySelector(selector);
const rangeButtons = Array.from(document.querySelectorAll('[data-range]'));
const picker = find('#plant-picker');
const metricList = find('#metric-list');
const photo = find('#plant-image');
const screen = {plant:0, metric:0, range:7};
function pick(group,index){group.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))}
function figure(selector,value) {
  const element = find(selector);
  element.setAttribute('aria-label',String(value));
  const fragment = document.createDocumentFragment();
  for (const digit of String(value)) {
    const pattern = document.createElement('span');
    pattern.setAttribute('aria-hidden','true');
    for (const bit of digits[digit].join('')) {
      const dot=document.createElement('i');
      if(bit==='1')dot.className='on';
      pattern.append(dot);
    }
    fragment.append(pattern);
  }
  element.replaceChildren(fragment);
}
function history(count,current,step,seed){
  return Array.from({length:count},(_,i)=>{
    const ago=count-1-i;
    const value=current+step*((Math.sin(ago*1.23+seed)-Math.sin(seed))*1.4+Math.sin(ago*.57)*2.2-ago*.25);
    return Math.round(value*10)/10;
  });
}
function context(canvas) {
  const width=canvas.clientWidth;
  const height=canvas.clientHeight;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  if(!width||!height) return null;
  if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  }
  const ctx=canvas.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  return {ctx,width,height};
}
function arrayChart(canvas,values) {
  const view=context(canvas);
  if(!view)return;
  const {ctx,width,height}=view;
  const columns=Math.max(12,Math.floor(width/6));
  const rows=Math.floor(height/6);
  for(let col=0;col<columns;col++){
    const pos=col*(values.length-1)/(columns-1);
    const i=Math.floor(pos), mix=pos-i;
    const value=values[i]*(1-mix)+(values[Math.min(i+1,values.length-1)])*mix;
    const fill=Math.max(1,Math.min(rows,Math.round((value-45)/43*rows)));
    for(let j=0;j<rows;j++){
      ctx.fillStyle=j<fill?(col>columns*.78?'#f3f5bc':'#d8efa6b0'):'#e1ebc334';
      ctx.beginPath();
      ctx.arc(3+col*(width-6)/(columns-1),height-3-j*6,1.45,0,Math.PI*2);
      ctx.fill();
    }
  }
}
function curve(canvas,values,color,labeled=false) {
  const view=context(canvas);
  if(!view)return;
  const {ctx,width,height}=view;
  const top=labeled?8:2, bottom=height-(labeled?22:4), side=labeled?10:2;
  const min=Math.min(...values)-1,max=Math.max(...values)+1;
  const point=(i)=>[side+i*(width-side*2)/(values.length-1),bottom-(values[i]-min)/(max-min)*(bottom-top)];
  ctx.lineWidth=1;
  const levels=labeled?3:1;
  for(let i=0;i<levels;i++) {
    const y=bottom-(bottom-top)*i/levels;
    ctx.strokeStyle='#c9ddaf26';
    ctx.beginPath();ctx.moveTo(side,y);ctx.lineTo(width-side,y);ctx.stroke();
  }
  const shade=ctx.createLinearGradient(0,top,0,bottom);
  shade.addColorStop(0,color+'48');shade.addColorStop(1,color+'00');
  ctx.beginPath();
  for(let i=0;i<values.length;i++){const [x,y]=point(i);if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}
  const line=new Path2D();
  for(let i=0;i<values.length;i++){const [x,y]=point(i);if(i===0)line.moveTo(x,y);else line.lineTo(x,y)}
  ctx.lineTo(width-side,bottom);ctx.lineTo(side,bottom);ctx.closePath();ctx.fillStyle=shade;ctx.fill();
  ctx.strokeStyle=color;ctx.lineWidth=labeled?1.7:1.2;ctx.lineJoin='round';ctx.stroke(line);
  const [x,y]=point(values.length-1);
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,labeled?3:2,0,Math.PI*2);ctx.fill();
  if(labeled){
    ctx.font='11px Microsoft YaHei, sans-serif';ctx.fillStyle='#b0c2ab';
    ctx.textAlign='left';ctx.fillText(values.length+' 天前',side,height-5);
    ctx.textAlign='center';ctx.fillText('周期中段',width/2,height-5);
    ctx.textAlign='right';ctx.fillText('最近',width-side,height-5);
  }
}
for (const plant of plants) {
  const button=document.createElement('button');
  button.type='button';
  button.innerHTML='<img alt="" width="28" height="28"><span></span><i class="mark" aria-hidden="true"></i>';
  button.querySelector('img').src='plant-assets/'+plant.image+'.webp';
  button.querySelector('span').textContent=plant.name;
  button.onclick=()=>{screen.plant=plants.indexOf(plant);render()};
  picker.append(button);
}
for (const metric of metrics) {
  const button=document.createElement('button');
  button.type='button';button.className='metric';
  button.innerHTML='<span class="metric-label"><i aria-hidden="true"></i><span></span></span><span class="metric-value"><span></span><small></small></span><canvas aria-hidden="true"></canvas>';
  button.querySelector('.metric-label span').textContent=metric.label;
  button.querySelector('small').textContent=metric.unit;
  button.onclick=()=>{screen.metric=metrics.indexOf(metric);render()};
  metricList.append(button);
}
const metricButtons=Array.from(metricList.children);
const plantButtons=Array.from(picker.children);
rangeButtons.forEach(button=>{button.onclick=()=>{screen.range=Number(button.dataset.range);render()}});
function draw(){
  const plant=plants[screen.plant];
  const count=screen.range;
  arrayChart(find('#score-chart'),history(count,plant.score,1.9,plant.trend));
  for(const [i,button] of metricButtons.entries()) {
    const metric=metrics[i];
    curve(button.querySelector('canvas'),history(count,plant.values[i],metric.step,plant.trend+i),metric.colors[1]);
  }
  const metric=metrics[screen.metric];
  curve(find('#trend-chart'),history(count,plant.values[screen.metric],metric.step,plant.trend+screen.metric),metric.colors[0],true);
}
function render(){
  const plant=plants[screen.plant];
  const metric=metrics[screen.metric];
  const count=screen.range;
  const value=plant.values[screen.metric];
  const source=history(count,plant.score,1.9,plant.trend);
  const delta=Math.round(plant.score-source[0]);
  pick(rangeButtons,rangeButtons.findIndex(button=>Number(button.dataset.range)===count));
  pick(plantButtons,screen.plant);
  pick(metricButtons,screen.metric);
  figure('#score-digits',plant.score);
  figure('#temp-digits',plant.temp);
  find('#section-location').textContent=plant.place;
  find('#score-state').textContent=plant.state;
  find('#score-delta').textContent='较周期起始 '+(delta>=0?'+':'')+delta;
  find('#score-period').textContent='近 '+count+' 天';
  find('#score-chart').setAttribute('aria-label',plant.name+'过去'+count+'天长势指数，最近'+plant.score);
  find('#temp-needle').style.setProperty('--marker',Math.max(6,Math.min(94,(plant.temp-12)/22*100))+'%');
  find('#temp-state').textContent=plant.temp>plant.tempBand[1]?'温度偏高':plant.temp<plant.tempBand[0]?'温度偏低':'温度适宜';
  find('#temp-band').textContent='建议 '+plant.tempBand.join('–')+'°C';
  metricButtons.forEach((button,i)=>{button.querySelector('.metric-value span').textContent=plant.values[i]});
  find('#trend-title').textContent=metric.label;
  find('#trend-context').textContent=metric.band+' · 近 '+count+' 天';
  find('#trend-current').textContent=value+' '+metric.unit;
  find('#trend-chart').setAttribute('aria-label',plant.name+'过去'+count+'天的'+metric.label+'，最近值为'+value+metric.unit);
  if(photo.dataset.plant!==plant.image){photo.dataset.plant=plant.image;photo.src='plant-assets/'+plant.image+'.webp';photo.alt=plant.name+'盆栽'}
  find('#plant-position').textContent=plant.place;
  find('#plant-name').textContent=plant.name;
  find('#plant-latin').textContent=plant.latin;
  find('#plant-state').textContent=plant.state;
  find('#care-title').textContent=plant.care;
  find('#care-text').textContent=plant.advice;
  find('#selection').textContent='已选择'+plant.name+'，近'+count+'天，正在查看'+metric.label;
  draw();
}
let drawFrame=0;
new ResizeObserver(()=>{cancelAnimationFrame(drawFrame);drawFrame=requestAnimationFrame(draw)}).observe(find('.workspace'));
render();
