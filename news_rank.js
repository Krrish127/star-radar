// Input scores are computed at collection time. Personal preferences never leave this browser.
function rankNews(articles, interests){
  const candidates=articles.filter(a=>a.priority>0);
  const chosen=[],sources=new Map(),topics=new Map();
  while(candidates.length && chosen.length<18){
    let winner=-1,best=-Infinity;
    for(const [index,a] of candidates.entries()){
      const repeats=sources.get(a.source)||0;
      if(repeats>=(a.source==='arXiv'?2:4))continue;
      const score=a.priority+(interests.has(a.topic)?24:0)
        -repeats*7-(topics.get(a.topic)||0)*6
        -(chosen.slice(-3).some(p=>p.source===a.source)?12:0)
        -(chosen.at(-1)?.source===a.source?16:0);
      if(score>best||(score===best&&a.date>candidates[winner].date)){
        winner=index;best=score
      }
    }
    if(winner<0)break;
    const [next]=candidates.splice(winner,1);
    chosen.push(next);
    sources.set(next.source,(sources.get(next.source)||0)+1);
    topics.set(next.topic,(topics.get(next.topic)||0)+1)
  }
  return chosen
}
if(typeof module!=='undefined')module.exports={rankNews};
