// Pure ranking functions. All preferences stay in the browser.
function topicsOf(row){
  const text=[row.name.split('/')[1],row.summary,row.description,...(row.topics||[])].join(' ');
  const matches=rules.filter(([,pattern])=>pattern.test(text)).map(([tag])=>tag);
  return matches.length?matches:['其他']
}
function recommend(rows, interests, saved, useSaved, date){
  const favoriteTopics=new Set();
  if(useSaved){
    for(const item of saved.values()){
      if(item.category!=='其他')favoriteTopics.add(item.category)
    }
  }
  return rows.map(row=>{
    const tags=topicsOf(row);
    const selected=tags.filter(tag=>interests.has(tag));
    const similar=tags.find(tag=>favoriteTopics.has(tag));
    const age=Math.max(0,(Date.parse(date)-Date.parse(row.created))/86400000);
    const reasons=[];
    if(selected.length)reasons.push('符合兴趣：'+selected.join('、'));
    if(similar&&!selected.includes(similar))reasons.push('与你收藏的「'+similar+'」同类');
    if(age<=1)reasons.push(age===0?'采集当天创建':'采集前一天创建');
    if(row.delta>0)reasons.push('较昨日新增 '+row.delta+' Star');
    if(row.stars<80)reasons.push('仅 '+row.stars+' Star');
    if(row.forks>0)reasons.push(row.forks.toLocaleString('en-US')+' 次 Fork');
    if(!reasons.length)reasons.push('使用 '+row.license+' 许可证');
    // Each tier dominates all lower tiers; no prediction of future growth.
    const score=(selected.length?100:0)+(similar?30:0)+(row.stars<80?5:0)
      +Math.max(0,7-age)+Math.min(6,Math.log2(1+Math.max(0,row.delta||0)))
      +Math.min(4,Math.log2(1+row.forks));
    return {...row,score,reasons:reasons.slice(0,3),tags}
  }).sort((a,b)=>b.score-a.score||b.stars-a.stars||a.id-b.id)
}
