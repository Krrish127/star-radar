// 只显示选中日期及以前的快照。中途未上榜时不连接两个数据点。
function showHistory(card,r,btn){
 const old=card.querySelector('.chart');
 btn.setAttribute('aria-expanded',String(!old));
 if(old){old.remove();return}
 renderChart(node(card,'div','chart'),r)
}
function renderChart(panel,r){
 const points=observations(historyData,r);
 const label=p=>p.day===r.asOf&&points[0].day===p.day?p.time.slice(11,16):p.day;
 if(!points.length){
   node(panel,'p','','历史快照已过期，仅保留收藏时的记录。');
   return
 }
 const first=points[0],last=points[points.length-1],diff=last.stars-first.stars;
 node(panel,'strong','',points.length+' 次记录 · '+(points.length===1?'首次记录 '+first.stars.toLocaleString()+' Star':'观测期净变化 '+(diff>0?'+':'')+diff.toLocaleString()));
 if(points.length===1){
   node(panel,'p','','只有一次上榜记录，暂时无法绘制曲线。');
   return
 }
 const counts=points.map(p=>p.stars),low=Math.min(...counts),high=Math.max(...counts);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 620 145');
 svg.setAttribute('role','img');svg.setAttribute('aria-label','Star 走势，最低 '+low+'，最高 '+high);
 panel.append(svg);
 function draw(tag,attrs){
   const el=document.createElementNS(svg.namespaceURI,tag);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   svg.append(el);return el
 }
 for(const y of [20,72,124])draw('line',{x1:12,x2:607,y1:y,y2:y,stroke:'var(--line)'});
 let previous;
 for(const p of points){
   const t=Date.parse(p.time),x=12+595*(t-Date.parse(first.time))/(Date.parse(last.time)-Date.parse(first.time));
   const y=low===high?72:124-104*(p.stars-low)/(high-low);
   if(previous&&Date.parse(p.day)-Date.parse(previous.day)<=86400000)draw('line',{x1:previous.x,x2:x,y1:previous.y,y2:y,stroke:'var(--accent)','stroke-width':3});
   const circle=draw('circle',{cx:x,cy:y,r:5,fill:'var(--accent)'});
   const title=document.createElementNS(svg.namespaceURI,'title');
   title.textContent=p.time.slice(0,16).replace('T',' ')+' · '+p.stars+' Star';circle.append(title);
   previous={x,y,day:p.day}
 }
 const labels=node(panel,'div','labels');
 for(const p of [first,last])node(labels,'span','',label(p)+' · '+p.stars.toLocaleString()+' ★');
 const details=node(panel,'details','');node(details,'summary','','采样明细（缺失日期不连线）');
 for(const p of points)node(details,'p','',p.time.slice(0,16).replace('T',' ')+'　'+p.stars.toLocaleString()+' ★');
}
