const $ = id => document.getElementById(id);
const dates = Object.keys(historyData).sort().reverse();
const icons = {
  pencil:'M4 16L17 3l4 4L8 20l-5 1zM14 6l4 4',
  upload:'M12 16V3m-5 5 5-5 5 5M3 15v5h18v-5',
  info:'M3 4h18v16H3zM7 9h10M7 14h6',
  compare:'M2 4h8v16H2zM14 4h8v16h-8z',
  copy:'M9 9h12v12H9zM5 15H3V3h12v2',
  close:'M5 5l14 14M19 5L5 19',
  next:'M9 5l7 7-7 7',
  prev:'M15 5l-7 7 7 7',
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-2.5 5.5L8 16l2.5-5.5Z',
  spark:'M10 3Q10 12 2 12Q10 12 10 21Q10 12 18 12Q10 12 10 3ZM19 2v6m-3-3h6',
  paper:'M5 18V4h16v15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7h2M9 8h8M9 12h8M9 16h5',
  bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-5-7 5V4a1 1 0 0 1 1-1Z',
  github:'M9 22v-4q-4 1-5-2l-1-1m12 7v-4q0-1-.8-2c6-.5 7-4 7-7q0-2-2-4 .6-2 0-4-2 0-4 2-3-1-6 0-2-2-4-2-.6 2 0 4-2 2-2 4c0 3 1 6.5 7 7q-1 1-1.2 2',
  moon:'M21 14a9.5 9.5 0 0 1-11-11 9.5 9.5 0 1 0 11 11Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 15h3',
  code:'M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
  sort:'M4 6h11M4 11h8M4 16h5M18 7v13l-3-3m3 3 3-3',
  rise:'M2 17l7-7 4 4 9-9m-7 0h7v7',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5',
  list:'M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
  external:'M6 18L18 6M7 6h11v11',
  star:'M12 2l3.2 6.4 7.1 1-5.2 5 1.3 7L12 18l-6.4 3.4 1.3-7-5.2-5 7.1-1z',
  chart:'M3 3v18h18M7 16v-4m5 4V6m5 10V9'
};
function icon(name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','icon');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');
  for(const [key,val] of Object.entries({d:icons[name],fill:'none',stroke:'currentColor','stroke-width':1.8,'stroke-linecap':'round','stroke-linejoin':'round'}))path.setAttribute(key,val);
  svg.append(path);
  return svg
}
document.querySelectorAll('[data-icon]').forEach(el=>el.prepend(icon(el.dataset.icon)));
function node(parent,tag,cls='',text=''){
  const el=document.createElement(tag);
  el.className=cls;
  el.textContent=text;
  parent.append(el);
  return el
}
function link(parent,cls,url,text){
  const el=node(parent,'a',cls,text);
  el.target='_blank';el.rel='noopener noreferrer';el.href=url;
  return el
}
function button(parent,cls,name,label){
  const el=node(parent,'button',cls,label);
  el.prepend(icon(name));
  return el
}
function notice(message){
  $('toast').textContent=message;
  clearTimeout(notice.timer);
  notice.timer=setTimeout(()=>$('toast').textContent='',2800)
}
function load(key,fallback){
  try{return JSON.parse(localStorage.getItem('radar.'+key))??fallback}catch{return fallback}
}
function store(key,value){
  try{localStorage.setItem('radar.'+key,JSON.stringify(value));return true}
  catch{notice('浏览器无法保存，本次设置只在当前页面生效');return false}
}
function theme(dark){
  document.documentElement.classList.toggle('dark',dark);
  $('theme').replaceChildren(icon(dark?'sun':'moon'));
  $('theme').setAttribute('aria-label',$('theme').title=dark?'切换浅色模式':'切换深色模式')
}
theme(load('dark',matchMedia('(prefers-color-scheme: dark)').matches));
$('theme').onclick=()=>{
  const dark=!document.documentElement.classList.contains('dark');
  theme(dark);store('dark',dark)
};

// Generate a deterministic star field and radar on the right of the banner.
function drawSky(){
  const canvas=$('sky'),ctx=canvas.getContext('2d');
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio,2);
  canvas.width=w*d;canvas.height=h*d;ctx.scale(d,d);
  let seed=903;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const x=w*(w<620?.88:.79),y=h*.56,r=h*.84;
  const tau=Math.PI*2;
  function line(ax,ay,bx,by,color){
    ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke()
  }
  function star(a,b,size){
    ctx.fillStyle='#dbf6ff';ctx.shadowColor='#80a8ff';ctx.shadowBlur=8;
    ctx.beginPath();ctx.moveTo(a-size,b);
    for(let i=0;i<4;i++){
      const t=(i-1)*tau/4;
      ctx.quadraticCurveTo(a,b,a+size*Math.cos(t),b+size*Math.sin(t))
    }
    ctx.fill();ctx.shadowBlur=0
  }
  for(let i=0;i<w*.36;i++){
    const a=w*random(),b=h*random();
    ctx.globalAlpha=Math.min(1,a/w*1.25)*random();
    ctx.fillStyle='white';ctx.fillRect(a,b,1.5,1.5)
  }
  ctx.globalAlpha=1;
  for(let j=0;j<24;j++){
    ctx.strokeStyle='rgba(146,139,255,'+(0.12+j*.004)+')';
    ctx.beginPath();ctx.moveTo(w*.25,h+22);
    ctx.bezierCurveTo(w*.49,h+30-j*5,w*.60,-h*.26+j*10,w*.73,h*.73+j*2);
    ctx.bezierCurveTo(w*.84,h*1.13,w*.91,h*.01+j*6,w+4,h*.38+j*2);
    ctx.stroke()
  }
  ctx.globalAlpha=w<620?.58:1;
  ctx.translate(x,y);
  for(let i=1;i<=6;i++){
    ctx.strokeStyle=i===3?'#a3d5ff9a':'#b8c2ff47';
    ctx.beginPath();ctx.arc(0,0,i*r/4,0,tau);ctx.stroke()
  }
  for(let i=0;i<120;i++){
    const t=tau*i/120,dx=Math.cos(t),dy=Math.sin(t);
    line(dx*r*.75,dy*r*.75,dx*r*(i%5?.77:.805),dy*r*(i%5?.77:.805),'#c0d5ff80');
    if(i%15===0)line(0,0,dx*r*1.5,dy*r*1.5,'#b2ccff38')
  }
  const angle=-.58;
  const beam=ctx.createConicGradient(angle,0,0);
  beam.addColorStop(0,'#6dfff000');beam.addColorStop(.83,'#6dfff000');beam.addColorStop(1,'#79faecc9');
  ctx.fillStyle=beam;ctx.beginPath();ctx.arc(0,0,r*.75,0,tau);ctx.fill();
  line(0,0,r*.75*Math.cos(angle),r*.75*Math.sin(angle),'#9fffff');
  for(const [a,b,s] of [[0,0,12],[.37,-.34,8],[-.52,.17,6],[-.29,-.43,4],[.65,.19,4],[-1.2,-.25,7],[1.22,-.45,6],[-1.8,.21,4],[.31,.33,6]])star(a*r,b*r,s);
  ctx.setTransform(1,0,0,1,0,0)
}
new ResizeObserver(drawSky).observe($('sky'));

const rules=[
  ['创意设计',/3d|blender|video|photo|image generation|drawing|animation|avatar|renderer|动画|图像|绘图|设计|渲染|建模/i],
  ['AI 智能体',/\bagents?\b|skydive|freefall|siri|智能体|操作电脑|桌面助手|\bmcp\b/i],
  ['AI 模型',/\b(ai|llm|gpt|model|models|inference|transformer|ollama)\b|训练|模型|推理/i],
  ['开发工具',/coding|programming|compiler|framework|sdk|debug|developer|rattle|terminal|library|\bcli\b|\badb\b|编程|开发|代码|脚本|编译/i],
  ['系统硬件',/macos|linux|ios|esp32|android|hardware|windows|kernel|apple silicon|硬件|设备|驱动/i],
];
function classify(row){
  return topicsOf(row)[0]
}
const colors={Python:'#3776ab',Rust:'#da7646',JavaScript:'#efc42a',TypeScript:'#3686d1',HTML:'#eb6742',Go:'#16a9bd',C:'#8091a6','C++':'#dc5482',Java:'#bd6229',Swift:'#f55d35',Kotlin:'#9272ed',PowerShell:'#427fc4'};
const latest=new Map();
for(const date of dates){
  $('date').add(new Option(date,date));
  for(const r of [...historyData[date].rows,...historyData[date].picks]){
    r.asOf=date;r.category=classify(r);
    if(!latest.has(r.id))latest.set(r.id,r)
  }
}
resources.recent??=[];
for(const r of [...resources.items,...resources.recent]){
  r.category=classify(r);
  if(!latest.has(r.id)||latest.get(r.id).asOf<r.asOf)latest.set(r.id,r)
}
resourceControls();
const interests=new Set(load('interests',[]));
$('useSaved').checked=load('useSaved',true);
$('useSaved').onchange=()=>{store('useSaved',$('useSaved').checked);render()};
$('smallOnly').onchange=render;
function saveInterests(){
  store('interests',[...interests]);
  for(const btn of $('interests').children)btn.setAttribute('aria-pressed',String(interests.has(btn.textContent)));
  $('order').value='match';
  render()
}
for(const [topic] of rules){
  const btn=node($('interests'),'button','',topic);
  btn.setAttribute('aria-pressed',String(interests.has(topic)));
  btn.onclick=()=>{
    if(interests.has(topic))interests.delete(topic);
    else interests.add(topic);
    saveInterests()
  }
}
$('clearInterests').onclick=()=>{interests.clear();saveInterests()};
const bookmarks=new Map();
for(const row of load('saved',[])){
  if(Number.isInteger(row?.id)&&/^[\w-]+\/[\w.-]+$/.test(row.name))bookmarks.set(row.id,latest.get(row.id)||row)
}
if(bookmarks.size)store('saved',[...bookmarks.values()]);
let tab,category='',rising=false,grid=load('grid',false),selection=[];
function markState(el,r){
  const marked=bookmarks.has(r.id);
  el.setAttribute('aria-pressed',String(marked));
  el.setAttribute('aria-label',el.title=(marked?'取消收藏 ':'收藏 ')+r.name)
}
function toggleMark(el,r){
  const removing=bookmarks.has(r.id);
  if(removing)bookmarks.delete(r.id);
  else bookmarks.set(r.id,latest.get(r.id)||r);
  if(store('saved',[...bookmarks.values()]))notice(removing?(study.has(r.id)?'已取消收藏，重新收藏后可查看学习记录':'已取消收藏'):'已收藏到当前浏览器');
  markState(el,r);$('count').textContent=bookmarks.size;
  if(resourceMode==='components')$('scenarioPanel').onBookmark?.();
  if(tab==='picks'&&$('useSaved').checked)render();
  if(tab==='saved'){
    const selected=$('lang').value;
    languages();
    if(dataset().some(r=>r.language===selected))$('lang').value=selected;
    render()
  }
}
let windowKey='';
function growthData(){
  const day=$('date').value,current=historyData[day],windows=windowsFor(historyData,day);
  const baseline=windows.find(w=>w.key===windowKey)||windows[0];
  return {current,windows,baseline,...growthFor(current,baseline)}
}
function percentage(rate){
  return rate==null?'—':rate<0.01?'<0.01%':'+'+rate.toLocaleString('zh-CN',{maximumFractionDigits:2})+'%'
}
function renderGrowth(visible){
  const {current,windows,baseline,comparable,total}=growthData();
  $('windows').replaceChildren();
  for(const w of windows){
    const btn=node($('windows'),'button','',w.label);
    btn.setAttribute('aria-pressed',String(w===baseline));
    btn.onclick=()=>{windowKey=w.key;languages();render();$('windows').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
  }
  const stamp=t=>t.slice(5,16).replace('T',' ');
  $('interval').textContent=baseline?stamp(baseline.time)+' → '+stamp(current.time)+'  北京时间':'等待下一次采集';
  $('coverage').textContent=baseline?'在榜 '+total+' 个项目，'+comparable+' 个有同期记录。仅展示净增为正的项目，点击卡片查看走势。':'还没有可比较的两个时间点。';
  $('leaders').replaceChildren();
  const byRate=$('order').value==='rate';
  for(const [i,r] of visible.slice(0,3).entries()){
    const card=node($('leaders'),'button');
    card.onclick=()=>openDetails(r,visible);
    card.title=r.name+' · 查看详情和走势';
    const title=node(card,'span','leaderTitle');
    node(title,'b','','0'+(i+1));
    node(title,'strong','',r.name.split('/')[1]);
    const stats=node(card,'span','leaderStats');
    node(stats,'b','',byRate?percentage(r.rate):'+'+number(r.gain));
    node(stats,'span','',byRate?'净增 '+number(r.gain)+' ★':percentage(r.rate));
    const record=observations(historyData,r).filter(p=>p.time>=r.from);
    const spark=document.createElementNS('http://www.w3.org/2000/svg','svg');
    spark.setAttribute('viewBox','0 0 95 34');
    spark.setAttribute('aria-hidden','true');
    const values=record.map(p=>p.stars),lo=Math.min(...values),hi=Math.max(...values);
    const x=t=>3+89*(Date.parse(t)-Date.parse(r.from))/(Date.parse(current.time)-Date.parse(r.from));
    let prev;
    for(const p of record){
      const cx=x(p.time),cy=31-28*(p.stars-lo)/(hi-lo||1);
      if(prev&&Date.parse(p.day)-Date.parse(prev.day)<=86400000){
        const line=document.createElementNS(spark.namespaceURI,'line');
        for(const [k,v] of Object.entries({x1:prev.cx,y1:prev.cy,x2:cx,y2:cy}))line.setAttribute(k,v);
        spark.append(line)
      }
      const point=document.createElementNS(spark.namespaceURI,'circle');
      point.setAttribute('cx',cx);point.setAttribute('cy',cy);point.setAttribute('r',1.6);
      spark.append(point);prev={cx,cy,day:p.day}
    }
    stats.append(spark);
    node(card,'small','',number(r.start)+' → '+number(r.stars)+' 星')
  }
}
const newsInterests=new Set(load('newsInterests',[]));
const newsLabels={'Google AI':'谷歌 AI','DeepSeek':'深度求索','Qwen Code':'通义千问编程','arXiv':'arXiv 论文'};
const sourceName=s=>newsLabels[s]||s;
let recommended=true;
function pickMode(on){
  recommended=on;
  $('recommended').setAttribute('aria-pressed',String(on));
  $('chronological').setAttribute('aria-pressed',String(!on));
  $('newsSettings').hidden=!on;
}
$('recommended').onclick=()=>{pickMode(true);render()};
$('chronological').onclick=()=>{pickMode(false);render()};
function updateTopics(){
  $('newsTopicLabel').textContent=newsInterests.size?'我的兴趣 ('+newsInterests.size+')':'设置兴趣';
  for(const btn of $('newsTopics').children){
    btn.setAttribute('aria-pressed',String(newsInterests.has(btn.textContent)))
  }
  store('newsInterests',[...newsInterests]);render()
}
for(const topic of bulletin.topics){
  const btn=node($('newsTopics'),'button','',topic);
  btn.setAttribute('aria-pressed',String(newsInterests.has(topic)));
  btn.onclick=()=>{
    if(newsInterests.has(topic))newsInterests.delete(topic);
    else newsInterests.add(topic);
    updateTopics()
  }
}
$('clearNewsTopics').onclick=()=>{newsInterests.clear();updateTopics()};
function chinese(parent,item,kind){
  const article=kind==='title';
  const original=article?item.title:item.description;
  const translated=article?item.zh:item.summary;
  const automatic=!translated&&!!item.mt;
  const label=translated||item.mt||original||'暂无简介';
  const heading=node(parent,article?'h2':'p',article?'':'summary',label);
  if(automatic)node(heading,'small','mtLabel','机译');
  return heading
}
function originalText(parent,item,article=false){
  const original=article?item.title:item.description;
  const label=(article?item.zh:item.summary)||item.mt;
  if(!original||!label||label===original)return;
  const fold=node(parent,'details','machine');
  node(fold,'summary','',article?'查看原标题':'查看原始简介');
  node(fold,'p','',original);
  if(item.mt)node(fold,'small','','自动翻译仅供参考，以原文为准。')
}
function project(row,i,list){
  const card=node(list,'article','projectRow');
  node(card,'span','rank'+(i<3?' top3':''),String(i+1).padStart(2,'0'));
  const info=node(card,'div','desc');
  const url='https://github.com/'+row.name;
  const title=link(info,'projectName',url);
  const [owner,repo]=row.name.split('/');
  const name=node(title,'span');
  node(name,'span','owner',owner+' / ');
  name.append(repo);title.append(icon('external'));
  chinese(info,row,'description');
  if(row.mt)originalText(info,row);
  if(tab==='picks'){
    const reason=node(info,'div','reason',row.reasons.join(' · '));
    reason.prepend(icon('spark'))
  }
  const meta=node(info,'div','meta');
  node(meta,'span','tag',row.category);
  node(meta,'span','',tab==='saved'?'最近记录 '+row.asOf:row.created+' 创建');
  const trend=button(meta,'','chart','走势');
  trend.hidden=!!row.stage;
  trend.setAttribute('aria-expanded','false');
  trend.onclick=()=>showHistory(card,row,trend);
  const detail=button(meta,'openDetail','info','详情');
  detail.setAttribute('aria-haspopup','dialog');
  detail.setAttribute('aria-label','查看 '+row.name+' 详情');
  detail.onclick=()=>openDetails(row,selection);
  addCompareButton(meta,row);
  let reveal;
  if(row.insight){
    const more=button(meta,'insight','spark','AI 解读');
    more.setAttribute('aria-expanded','false');
    more.onclick=()=>{
      const open=card.querySelector('.analysis');
      more.setAttribute('aria-expanded',String(!open));
      if(open){open.remove();return}
      const panel=node(card,'div','analysis',row.insight);
      link(panel,'',url+'#readme','查看项目说明 ↗')
    };
    if(tab==='insights')reveal=more
  }
  if(tab==='saved')studyControls(info,row);
  const language=node(card,'span','language',row.language);
  const dot=document.createElement('i');dot.className='dot';
  dot.style.background=colors[row.language]||'#9098ae';language.prepend(dot);
  node(card,'span','stars metric',row.stars.toLocaleString('en-US')).prepend(icon('star'));
  const delta=tab==='growth'?row.gain:row.delta;
  const change=node(card,'span','metric change '+(delta>0?'pos':delta<0?'neg':''),
    delta==null?'—':(delta>0?'+':'')+delta.toLocaleString('en-US'));
  change.title=delta==null?'缺少前一日记录':'与前一日相比';
  if(tab==='growth'){
    change.title=number(row.start)+' → '+number(row.stars)+' 星';
    node(change,'small','',percentage(row.rate))
  }
  const mark=button(card,'mark','bookmark','');
  mark.dataset.project=row.id;
  markState(mark,row);
  mark.onclick=()=>toggleMark(mark,row)
  if(reveal)reveal.click()
}
function showStory(index){
  const story=bulletin.picks[index],panel=$('reading');
  const {note,brief,stars}=story;
  [...$('topics').children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===index)));
  panel.replaceChildren();
  const meta=node(panel,'div','newsTop');
  node(meta,'strong','',story.topic+' · '+brief.label);
  node(meta,'span','',sourceName(story.source));
  const title=node(panel,'h3','',story.zh||story.mt||story.title);
  if(story.mt)node(title,'small','mtLabel','机译');
  const dateLabel=s=>Number(s.slice(5,7))+' 月 '+Number(s.slice(8,10))+' 日';
  const line=node(panel,'div','storyStats');
  const date=note?.published||story.date;
  node(line,'time','',dateLabel(date)+(note?.published?' 发布':' · 北京时间')).dateTime=date.slice(0,10);
  const rating=node(line,'span','rating','重要程度');
  const marks=node(rating,'span','starScale');
  marks.setAttribute('role','img');
  marks.setAttribute('aria-label',stars+' 星，满分 5 星');
  node(marks,'span','','★'.repeat(stars));
  node(marks,'span','unfilled','★'.repeat(5-stars));
  rating.title='站内参考，'+(note?'按专题内容标注':'按发布类型、来源和时效估算')+'，与 GitHub 星标数无关';
  node(panel,'p','storyLead',brief.lead||'该来源未提供可用摘要，可点击下方链接查看原文。');
  if(brief.points.length){
    node(panel,'h4','',note?.heading||(note?'主要变化':'更多要点'));
    const points=node(panel,'ul','storyPoints');
    for(const point of brief.points)node(points,'li','',point)
  }
  const impact=node(panel,'div','storyImpact');
  node(impact,'strong','',note?'对你的影响':'阅读建议');
  node(impact,'span','',note?.impact||story.action);
  const foot=node(panel,'div','storyFoot');
  const source=node(foot,'div','storySource');
  node(source,'span','','来源');
  link(source,'original',story.url,note?.sourceLabel||sourceName(story.source)+'原文').append(icon('external'));
  if(!note)node(foot,'small','','星级按来源、时效和发布类型估算，建议按主题匹配。');
  else node(foot,'small','','星级为站内参考');
  if(note?.published&&story.date.slice(0,10)!==note.published){
    node(panel,'small','storyTime','公告日期按来源标注，订阅时间为北京时间 '+dateLabel(story.date)+' '+story.date.slice(11,16)+'。')
  }
  const extras=node(panel,'div','storyExtras');
  originalText(extras,story,true);
  if(brief.original?.length){
    const excerpt=node(extras,'details','machine');
    node(excerpt,'summary','','核对摘要原文');
    for(const sentence of brief.original)node(excerpt,'p','',sentence)
  }
  if(note?.action){
    const practice=node(extras,'details','machine');
    node(practice,'summary','','试一试');
    node(practice,'p','',note.action)
  }
}
function renderBulletin(){
  const {start,end,picks,failed}=bulletin;
  $('newsTopicLabel').textContent=newsInterests.size?'我的兴趣 ('+newsInterests.size+')':'设置兴趣';
  $('period').textContent=start+' 至 '+end;
  $('topics').replaceChildren();
  for(const [i,story] of picks.entries()){
    const btn=node($('topics'),'button');
    node(btn,'b','',String(i+1).padStart(2,'0'));
    const caption=node(btn,'span','',story.zh||story.mt||story.title);
    node(caption,'small','storyHint',story.topic+' · '+sourceName(story.source));
    btn.setAttribute('aria-controls','reading');
    btn.onclick=()=>{
      showStory(i);
      if(matchMedia('(max-width:760px)').matches&&$('reading').getBoundingClientRect().top>innerHeight*.52)
        $('reading').scrollIntoView({block:'start'})
    }
  }
  if(picks.length)showStory(0);
  else $('reading').textContent='上周暂无可用记录，请查看最新动态。';
  $('feedInfo').textContent='近 14 天 · '+new Set(headlines.map(a=>a.source)).size+' 个来源';
  $('delayed').hidden=!failed.length;
  $('delayed').textContent=failed.map(sourceName).join('、')+' 本次未获取到数据，保留近两周已有记录。'
}
$('jumpNews').onclick=()=>{
  $('feedInfo').parentElement.scrollIntoView();
  $('query').focus({preventScroll:true})
};
function newsItem(item,list){
  const box=node(list,'article','newsItem');
  const a=link(box,'newsLink',item.url,'');
  const top=node(a,'div','newsTop');
  node(top,'strong','',sourceName(item.source));
  node(top,'span','',item.topic);
  node(top,'time','',item.date.slice(0,10));
  top.append(icon('external'));
  chinese(a,item,'title');
  const bottom=node(box,'div','newsFoot');
  const why=node(bottom,'span','newsReason');
  if(recommended){
    if(newsInterests.has(item.topic))node(why,'b','','符合兴趣');
    const index=bulletin.picks.findIndex(a=>a.url===item.url);
    if(index>=0&&bulletin.picks[index].note){
      node(why,'span','',item.kind);
      const jump=node(why,'button','readNote','查看专题解读 ↑');
      jump.onclick=()=>{
        showStory(index);
        $('topics').children[index].focus({preventScroll:true});
        $('reading').scrollIntoView({block:'center'})
      }
    }else node(why,'span','',item.kind+' · '+(item.why==='附专题解读'?'技术与行业动态':item.why))
  }else node(why,'span','',item.kind);
  originalText(bottom,item,true)
}
function dataset(){
  if(tab==='coding')return ['industry','components'].includes(resourceMode)?[]:resourceDataset();
  if(tab==='news')return recommended?rankNews(headlines,newsInterests):headlines;
  if(tab==='growth')return growthData().rows;
  if(tab==='saved')return [...bookmarks.values()];
  const current=historyData[$('date').value];
  if(tab==='picks')return recommend(current.picks,interests,bookmarks,$('useSaved').checked,
    new Date(current.time).toISOString().slice(0,10));
  const rows=current.rows;
  return tab==='insights'?rows.filter(row=>row.insight):rows
}
function render(){
  const coding=tab==='coding',growth=tab==='growth';
  if(coding&&['industry','components'].includes(resourceMode)){
    $('stamp').textContent='资源检查 '+resources.checked.slice(0,16).replace('T',' ')+'  北京时间';
    $('count').textContent=bookmarks.size;
    $('rows').replaceChildren();selection=[];
    $('hint').textContent='行业方案使用模拟数据。项目供调研参考，接入前请验证业务规则、许可与运行条件。';
    return
  }
  if(coding)for(const btn of $('kinds').children)btn.setAttribute('aria-pressed',String(btn.dataset.kind===resourceKind));
  const articles=tab==='news',items=dataset();
  const q=$('query').value.trim().toLowerCase(),lang=$('lang').value,sort=$('order').value;
  if(tab==='saved')renderLibrary(items);
  const comparable=items.some(r=>r.delta!=null);
  if(!comparable)rising=false;
  $('rising').disabled=!comparable;
  $('rising').setAttribute('aria-pressed',String(rising));
  $('rising').title=comparable?'仅显示昨日净增大于零的项目':'连续两天上榜后可筛选增长';
  const tags=articles?headlines.map(a=>a.source):items.map(r=>r.category);
  const categories=coding?Object.keys(resources.tasks):articles?[...new Set(tags)]:[...rules.map(([tag])=>tag),'其他'].filter(t=>tags.includes(t));
  if(!categories.includes(category))category='';
  $('categories').replaceChildren();
  for(const tag of ['',...categories]){
    const btn=node($('categories'),'button','',articles?(sourceName(tag)||'全部来源'):(tag||'全部'));
    btn.setAttribute('aria-pressed',String(category===tag));
    btn.onclick=()=>{category=tag;render();$('categories').querySelector('[aria-pressed=true]').focus({preventScroll:true})}
  }
  const matches=r=>{
    if(tab==='picks'&&$('smallOnly').checked&&r.stars>=80)return false;
    const fields=articles?[r.title,r.zh,r.source,sourceName(r.source),r.topic,r.kind,r.mt]:[r.name,r.summary,r.description,r.insight,r.mt,r.language,r.category,r.license,...(r.topics||[])];
    if(coding){
      if(!matchesResource(r))return false;
      const paths=skillLinks(r,q,category);
      if(category&&category!==r.stage&&!paths.length)return false;
      fields.push(r.kind,r.stage,r.topic,...paths);
      const match=componentInfo(r);
      if(match)fields.push(match.part.title,match.part.family,...match.option.stack);
      if(r.stage==='行业应用')for(const group of resources.industries){
        if(group.topic===r.topic)fields.push(group.title);
        for(const c of group.cases)if(c.refs.includes(r.name))fields.push(group.title,c.name,c.fields)
      }
    }
    if(tab==='saved'){
      const entry=studyEntry(r);
      if((stageFilter&&entry.stage!==stageFilter)||($('noted').checked&&!entry.note.trim()))return false;
      fields.push(entry.note,entry.stage)
    }
    return (coding||!category||category===(articles?r.source:r.category))&&
      (articles||((!lang||lang===r.language)&&(!rising||r.delta>0)))&&
      fields.join(' ').toLowerCase().includes(q)
  };
  const visible=items.filter(matches);
  if(coding&&sort==='workflow'){
    if(!resourceMode)visible.sort((a,b)=>categories.indexOf(a.stage)-categories.indexOf(b.stage))
  }else if(coding&&sort==='pushed')visible.sort((a,b)=>b.pushed.localeCompare(a.pushed));
  else if(tab==='saved'&&sort==='edited')visible.sort((a,b)=>studyEntry(b).edited-studyEntry(a).edited||b.stars-a.stars);
  else if(!articles&&sort!=='match')visible.sort((a,b)=>sort==='created'?b.created.localeCompare(a.created):
    (b[sort]??-Infinity)-(a[sort]??-Infinity)||b.stars-a.stars);
  selection=visible;
  if(growth)renderGrowth(visible);
  $('changeLabel').textContent=growth?'净增 / 增长率':'昨日净增';
  $('count').textContent=bookmarks.size;
  $('board').className=articles?'news':coding||grid?'grid':'';
  $('board').classList.toggle('gains',growth);
  $('columns').hidden=articles||coding||grid;
  $('report').disabled=!visible.length;
  $('listMode').setAttribute('aria-pressed',String(!grid));
  $('gridMode').setAttribute('aria-pressed',String(grid));
  $('download').disabled=!visible.length;
  const snapshot=historyData[$('date').value];
  const time=coding?resources.checked:articles?bulletin.checked:tab==='picks'?snapshot.picksTime:snapshot.time;
  $('stamp').textContent=(coding?'资源检查 ':tab==='saved'?'榜单更新 ':articles?'资讯检查 ':'榜单采集 ')+time.slice(0,16).replace('T',' ')+'  北京时间';
  $('status').textContent='显示 '+visible.length+' / '+items.length+(articles?' 条资讯': ' 个项目')+
    (!coding&&!growth&&!articles&&items.length&&!comparable?' · 暂无昨日可比数据':'');
  if(coding&&resources.missing.length)$('status').textContent+=' · '+resources.missing.length+' 项未刷新';
  if(articles&&recommended){
    $('status').textContent='推荐 '+visible.length+' 条 · 共收录 '+headlines.length+' 条';
    const extra=(q||category)?headlines.filter(matches).length-visible.length:0;
    if(extra>0){
      const show=node($('status'),'button','moreNews','另有 '+extra+' 条匹配，查看全部');
      show.onclick=()=>{pickMode(false);render();$('chronological').focus({preventScroll:true})}
    }
  }
  if(tab==='picks'){
    const missing=historyData[$('date').value].missing;
    if(missing.length)$('status').textContent+=' · 暂缺 '+missing.join('、')+' 星标数据'
  }
  $('hint').textContent=coding?'持续跟踪指定仓库，自动发现按主题和简介筛选。推送日期按 UTC 显示。Skill 仅核对文件路径，接入前请核查代码、权限、依赖和许可证。':growth?'统计热门榜和新秀样本，按仓库 ID 匹配。增长率 = 区间净增 ÷ 期初星标数，小基数项目的百分比可能很高。缺失日期不连线。':tab==='picks'?'每个区间取最近更新的 60 个样本，要求有简介、代码语言和明确的许可证。星标仅反映关注度，使用前请核对原仓库。':articles?'按北京时间显示。精选由程序按主题和来源筛选，专题解读单独编写。媒体报道与预印本请结合原文判断。':
    tab==='saved'?'收藏仅保存在此浏览器。离榜后显示最后一次记录，清除浏览器数据会删除收藏。':
    '净增按相邻两天的快照计算，缺少记录时显示「—」。分类由关键词匹配，项目功能请以原仓库为准。';
  const list=$('rows');list.replaceChildren();
  if(!visible.length)node(list,'div','empty',articles&&recommended&&(q||category)?'推荐中暂无匹配结果，试试全部资讯。':items.length?'没有匹配的结果，试试重置筛选。':
    coding?(resourceMode==='weekly'?'近 7 天暂无首次收录的项目。':'开发资源暂未更新。'):growth?'该区间暂无可比较的增长项目，试试其他日期或区间。':tab==='picks'?'当日没有新秀样本，请选择其他日期。':tab==='saved'?'还没有收藏。在发现项目中点击书签即可保存。':articles?(recommended?'暂无推荐，可切换到「全部 · 按时间」查看。':'暂无资讯，请稍后查看。'):'当日暂无解读，试试其他日期。');
  if(!items.length&&tab==='saved')node(list.firstChild,'a','findProjects','去发现项目 →').href='#explore';
  visible.forEach((r,i)=>coding?resourceCard(r,list):articles?newsItem(r,list):project(r,i,list))
}
function languages(){
  const options=[...new Set(dataset().map(r=>r.language).filter(Boolean))].sort();
  $('lang').replaceChildren(new Option('全部语言',''));
  for(const l of options)$('lang').add(new Option(l,l))
}
function reset(){
  if(tab==='coding'){resourceKind='';$('sourceMode').value=''}
  if(tab==='saved'){stageFilter='';$('noted').checked=false}
  if(tab==='growth')windowKey='';
  if(tab==='news')pickMode(true);
  category='';rising=false;$('query').value='';$('smallOnly').checked=false;$('order').value=tab==='coding'?'workflow':tab==='growth'?'gain':tab==='picks'?'match':tab==='saved'?'edited':'stars';$('date').value=dates[0];
  languages();render()
}
// Preserve filters while switching between lists, without keeping private queries after reload.
const tabFilters=new Map();
function saveFilters(){
  if(!tab)return;
  tabFilters.set(tab,{category,rising,query:$('query').value,small:$('smallOnly').checked,
    date:$('date').value,order:$('order').value,lang:$('lang').value})
}
function restoreFilters(){
  const state=tabFilters.get(tab);
  if(!state){reset();return}
  category=state.category;rising=state.rising;
  $('query').value=state.query;$('date').value=state.date;
  $('order').value=state.order;$('smallOnly').checked=state.small;
  languages();
  if([...$('lang').options].some(item=>item.value===state.lang))$('lang').value=state.lang;
  render()
}
$('closeGuide').onclick=()=>$('guideDialog').close();
$('guideDialog').addEventListener('click',event=>{
  if(event.target!==$('guideDialog'))return;
  const rect=event.target.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)event.target.close()
});
$('guideDialog').addEventListener('close',()=>{
  if(!$('guideDialog').open&&location.hash.startsWith('#coding/components/guide/'))history.replaceState(null,'','#coding/components')
});
function navigate(){
  if($('guideDialog').open)$('guideDialog').close();
  saveFilters();
  const pages={
    explore:['GitHub 新项目榜','近 7 天创建的公开仓库，按星标总数取前 30 名。日期按世界时计算。'],
    coding:['开发资源','按行业系统或开发环节查找项目、SDK、Skill 和 MCP，比较方案并导出调研清单。'],
    growth:['星标飙升榜','比较热门项目和新秀的星标变化，按净增或增长率发现潜力项目。'],
    picks:['新秀推荐','发现热门榜之外的早期项目，近 7 天创建，拥有 10–499 个星标。'],
    insights:['AI 项目解读','从项目说明了解使用场景、上手门槛和项目局限。'],
    saved:['我的收藏','记录每个项目的学习进度，随时接着上次的笔记继续。'],
    news:['AI 资讯','每周回顾模型、研究与开发工具，每天追踪国内外新动态。']
  };
  const hash=location.hash.slice(1);
  if($('journal').open)closeNote();
  if($('inspector').open)$('inspector').close();
  const shared=parseShared(hash);
  tab=hash.startsWith('coding/')?'coding':Object.hasOwn(pages,hash)?hash:'explore';
  if(tab==='coding'&&navigate.codingHash!==hash){
    tabFilters.delete('coding');navigate.codingHash=hash
  }
  $('offlineCopy').hidden=location.protocol!=='file:';
  $('onlineSite').hash=tab==='saved'?'explore':tab;
  const news=tab==='news',coding=tab==='coding';
  setupResources(hash);
  if(coding&&resourceMode)$('onlineSite').hash=hash;
  $('growthPanel').hidden=tab!=='growth';
  for(const opt of $('order').options){
    if(['gain','rate'].includes(opt.value))opt.hidden=tab!=='growth';
    if(['workflow','pushed'].includes(opt.value))opt.hidden=!coding;
    if(['stars','created','delta'].includes(opt.value))opt.hidden=tab==='growth'||(coding&&opt.value==='delta')
  }
  $('bulletin').hidden=!news;
  if(news)renderBulletin();
  $('library').hidden=tab!=='saved';
  $('recentEdit').hidden=tab!=='saved';
  $('preferences').hidden=tab!=='picks';
  $('order').options[0].hidden=tab!=='picks';
  for(const a of document.querySelectorAll('nav a')){
    if(a.hash==='#'+tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
  }
  $('heading').textContent=pages[tab][0];$('sub').textContent=pages[tab][1];
  document.title=pages[tab][0]+' · Star Radar';
  $('date').parentElement.hidden=news||coding||tab==='saved';
  for(const id of ['lang','order'])$(id).parentElement.hidden=news;
  $('rising').hidden=news||coding||tab==='growth';document.querySelector('.view').hidden=news||coding;
  $('query').placeholder=coding?'搜索仓库、技能名、用途或许可证':news?'搜索标题、主题或来源':tab==='saved'?'搜索笔记、仓库或关键词':'搜索项目、作者、标签或许可证';
  document.querySelector('.filters').classList.toggle('articles',news);
  restoreFilters();
  if(shared.length)openShared(shared)
}
$('date').onchange=()=>{languages();rising=false;render()};
$('rising').onclick=()=>{rising=!rising;render()};
$('query').oninput=$('lang').onchange=$('order').onchange=render;
$('reset').onclick=reset;
for(const id of ['listMode','gridMode'])$(id).onclick=()=>{
  grid=id==='gridMode';store('grid',grid);render()
};
$('download').onclick=()=>{
  const snapshot=historyData[$('date').value];
  const output={time:tab==='coding'?resources.checked:tab==='news'?bulletin.checked:tab==='picks'?snapshot.picksTime:snapshot.time,rows:selection};
  const blob=new Blob([JSON.stringify(output,null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='star-radar-'+tab+'-'+output.time.slice(0,10)+'.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
};
window.addEventListener('keydown',event=>{
  if(document.querySelector('dialog[open]'))return;
  if(tab==='coding'&&['industry','components'].includes(resourceMode)){
    if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.target.matches('input,textarea,select')){
      event.preventDefault();$('scenarioPanel').querySelector('input[type=search]')?.focus()
    }
    return
  }
  if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&document.activeElement!==$('query')){
    event.preventDefault();$('query').focus()
  }
});
