// Compare exact calendar dates or two observed times on the same day.
function earlierDay(day,n){
  return new Date(Date.parse(day)-n*86400000).toISOString().slice(0,10)
}
function windowsFor(data,day){
  const current=data[day],windows=[];
  for(const days of [1,3]){
    const before=data[earlierDay(day,days)];
    if(before)windows.push({key:String(days),label:days===1?'较昨日':'较 3 天前',time:before.time,
      stars:Object.fromEntries([...before.rows,...before.picks].map(r=>[r.id,r.stars]))})
  }
  const first=current.samples?.[0];
  if(first&&first.time<current.time)windows.push({...first,key:'intra',label:'日内增长'});
  return windows
}
function growthFor(current,baseline){
  const all=[...current.rows,...current.picks],rows=[];
  let comparable=0;
  for(const r of all){
    const start=baseline?.stars[r.id];
    if(!Number.isFinite(start))continue;
    comparable++;
    const gain=r.stars-start;
    if(gain>0)rows.push({...r,gain,rate:start>0?100*gain/start:null,start,from:baseline.time})
  }
  return {rows,comparable,total:all.length}
}
function observations(data,repo){
  const points=[];
  for(const day of Object.keys(data).filter(d=>d<=repo.asOf).sort()){
    const snap=data[day];
    const row=[...snap.rows,...snap.picks].find(r=>r.id===repo.id);
    // Only expand intraday readings on the selected day.
    if(day===repo.asOf){
      for(const sample of snap.samples||[]){
        const stars=sample.stars[repo.id];
        if(Number.isFinite(stars)&&sample.time<snap.time)points.push({day,time:sample.time,stars})
      }
    }
    if(row)points.push({day,time:snap.time,stars:row.stars})
  }
  return points
}
if(typeof module!=='undefined')module.exports={windowsFor,growthFor,observations};
