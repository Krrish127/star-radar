// Links identify public repositories only. No saved preferences are serialized.
function parseShared(hash){
  const [mode,...parts]=hash.split('/');
  if(mode!=='project'&&mode!=='compare')return [];
  const names=parts.join('/').split(',');
  if(mode==='project'?names.length!==1:names.length<2||names.length>3)return [];
  if(new Set(names).size!==names.length)return [];
  return names.every(n=>/^[a-zA-Z0-9-]{1,39}\/[a-zA-Z0-9_.-]{1,100}$/.test(n)&&
    !['.','..'].includes(n.split('/')[1]))?names:[]
}
function publicLink(rows){
  const base=location.protocol==='file:'?$('onlineSite').href.split('#')[0]:location.origin+location.pathname;
  return base+(rows.length===1?'#project/':'#compare/')+rows.map(r=>r.name).join(',')
}
const compareSet=new Map();
const dialog=$('inspector');
let shown=[],browse=[],returnTab='explore';
const number=n=>n==null?'—':n.toLocaleString('en-US');
const net=n=>n==null?'—':(n>0?'+':'')+number(n);
function compareState(btn){
  const on=compareSet.has(Number(btn.dataset.compare));
  btn.setAttribute('aria-pressed',String(on));
  btn.lastChild.textContent=on?'已选对比':'对比';
  btn.title=(on?'移出对比 ':'加入对比 ')+btn.dataset.name;
  btn.setAttribute('aria-label',btn.title)
}
function addCompareButton(parent,r){
  const btn=button(parent,'compareBtn','compare','对比');
  btn.dataset.compare=r.id;
  btn.dataset.name=r.name;
  compareState(btn);
  btn.onclick=()=>{
    if(compareSet.has(r.id))compareSet.delete(r.id);
    else if(compareSet.size<3)compareSet.set(r.id,r);
    else{
      if(dialog.open)panelMessage('最多对比 3 个项目，请先移除一个。');
      else notice('最多对比 3 个项目，请先移除一个。');
      return
    }
    updateTray()
  };
  return btn
}
function updateTray(){
  document.querySelectorAll('[data-compare]').forEach(compareState);
  const size=compareSet.size;
  $('tray').hidden=!size;
  $('trayCount').textContent='对比 '+size+' / 3';
  $('compareNow').disabled=size<2;
  $('compareNow').textContent=size<2?'再选一个':'开始对比';
  $('chosen').replaceChildren();
  for(const r of compareSet.values()){
    const remove=node($('chosen'),'button','');
    node(remove,'span','',r.name.split('/')[1]);
    remove.append(icon('close'));
    remove.setAttribute('aria-label','移除 '+r.name);remove.title=r.name+' · '+r.asOf;
    remove.onclick=()=>{compareSet.delete(r.id);updateTray()}
  }
  const jump=$('compareFromDetail');
  if(jump)jump.hidden=size<2
}
$('clearCompare').onclick=()=>{compareSet.clear();updateTray()};
$('compareNow').onclick=()=>openComparison([...compareSet.values()]);

function panelMessage(text){
  $('panelNotice').textContent=text;
  clearTimeout(panelMessage.timer);
  panelMessage.timer=setTimeout(()=>$('panelNotice').textContent='',2400)
}
function prepare(rows,heading){
  shown=rows;
  clearTimeout(panelMessage.timer);
  $('panelNotice').textContent='';
  $('shareFallback').hidden=true;
  $('share').hidden=!rows.length;
  $('panelTitle').textContent=heading;
  dialog.classList.toggle('wide',rows.length>1);
  const root=$('panelBody');
  root.replaceChildren();root.scrollTop=0;
  if(!dialog.open)dialog.showModal();
  return root
}
$('share').onclick=async()=>{
  const url=publicLink(shown);
  try{
    await navigator.clipboard.writeText(url);
    panelMessage('已复制')
  }catch{
    $('shareFallback').hidden=false;
    $('shareText').value=url;$('shareText').select()
  }
};
$('dismiss').onclick=()=>dialog.close();
dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const box=dialog.getBoundingClientRect();
  if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close()
});
dialog.addEventListener('close',()=>{
  if(!dialog.open&&parseShared(location.hash.slice(1)).length)history.replaceState(null,'','#'+returnTab);
  if(!dialog.open){shown=[];browse=[]}
});
dialog.addEventListener('keydown',event=>{
  if(event.target.tagName==='INPUT'||event.altKey||event.ctrlKey||event.metaKey)return;
  if(shown.length!==1)return;
  if(event.key==='ArrowLeft')$('previousProject')?.click();
  if(event.key==='ArrowRight')$('nextProject')?.click()
});

function openDetails(row,sequence){
  browse=sequence.slice();
  const pos=browse.findIndex(r=>r.id===row.id);
  const root=prepare([row],'项目详情');
  const section=node(root,'section','detail');
  const top=node(section,'div','detailTop');
  node(top,'span','tag',row.category);
  node(top,'span','',row.asOf+' 快照');
  if(pos>=0&&browse.length>1){
    const pagination=node(top,'div','pagination');
    const prev=button(pagination,'','prev','');prev.id='previousProject';
    prev.disabled=pos===0;prev.setAttribute('aria-label','上一个项目');
    prev.onclick=()=>openDetails(browse[pos-1],browse);
    node(pagination,'span','',(pos+1)+' / '+browse.length);
    const next=button(pagination,'','next','');next.id='nextProject';
    next.disabled=pos===browse.length-1;next.setAttribute('aria-label','下一个项目');
    next.onclick=()=>openDetails(browse[pos+1],browse)
  }
  const heading=node(section,'h2','');
  const [owner,repo]=row.name.split('/');
  node(heading,'span','',owner+' / ');heading.append(repo);
  chinese(section,row,'description');
  if(row.stage){
    const stage=tab==='coding'&&category||row.stage;
    const widget=!scene&&componentInfo(row);
    node(section,'p','trial',scene?evaluateFor(scene,row):widget?widget.part.tip+' '+widget.part.check:stage+' · '+(resources.tasks[stage]||''));
    showSkills(section,row)
  }
  const actions=node(section,'div','projectActions');
  const integration=componentInfo(row);
  if(integration)node(actions,'button','','接入指南').onclick=()=>openGuide(integration.option.name);
  const github=link(actions,'primary','https://github.com/'+row.name,'GitHub');
  github.append(icon('external'));
  const save=button(actions,'saveDetail','bookmark','收藏');
  const notebook=button(actions,'noteDetail','pencil','学习笔记');
  notebook.onclick=()=>{
    if(!bookmarks.has(row.id))save.click();
    editStudy(row)
  };
  function refreshSave(){
    notebook.lastChild.textContent=bookmarks.has(row.id)?'学习笔记':'收藏并记笔记';
    markState(save,row);
    save.lastChild.textContent=bookmarks.has(row.id)?'已收藏':'收藏'
  }
  refreshSave();
  save.onclick=()=>{
    toggleMark(save,row);
    document.querySelectorAll('[data-project="'+row.id+'"]').forEach(b=>markState(b,row));
    refreshSave()
  };
  addCompareButton(actions,row);
  const jump=node(actions,'button','','开始对比');
  jump.id='compareFromDetail';jump.hidden=compareSet.size<2;
  jump.onclick=$('compareNow').onclick;
  const stats=node(section,'dl','stats');
  for(const [label,value] of [['星标总数',number(row.stars)],row.stage?['最近推送',row.pushed]:['昨日净增',net(row.delta)],['派生仓库',number(row.forks)]]){
    const box=node(stats,'div','');node(box,'dt','',label);node(box,'dd','',value)
  }
  const info=node(section,'dl','facts');
  for(const [label,value] of [['主要语言',row.language],['许可证',row.license||'未识别'],['创建日期',row.created]]){
    node(info,'dt','',label);node(info,'dd','',value)
  }
  if(row.topics?.length){
    const tags=node(section,'div','topics');
    for(const topic of row.topics)node(tags,'span','tag',topic)
  }
  if(row.insight){
    node(section,'h3','','AI 解读');
    node(section,'p','readme',row.insight)
  }
  originalText(section,row);
  link(section,'readLink','https://github.com/'+row.name+'#readme','阅读项目说明 ↗');
  if(row.stage)return;
  node(section,'h3','','星标走势');
  renderChart(node(section,'div','chart'),row)
}

function openComparison(rows,part=null){
  if(rows.length<2)return;
  const root=prepare(rows,'项目对比');
  const summary=node(root,'p','tableHint','横线表示没有记录。分享链接将打开各仓库最近的上榜记录。');
  if(rows.length===3&&matchMedia('(max-width: 620px)').matches)summary.prepend('左右滑动查看三列。');
  if(new Set(rows.map(r=>r.asOf)).size>1)summary.prepend('这些项目来自不同日期。');
  const table=node(root,'table','matrix');
  table.setAttribute('aria-label','仓库信息对比');
  const head=node(node(table,'thead'),'tr');
  node(head,'th','','项目').scope='col';
  for(const r of rows){
    const th=node(head,'th');
    th.scope='col';
    node(th,'small','',r.name.split('/')[0]+' /');
    const github=link(th,'','https://github.com/'+r.name,r.name.split('/')[1]);
    github.append(icon('external'));
  }
  const body=node(table,'tbody');
  const fields=[
    ['快照日期',r=>r.asOf],['主要用途',r=>r.summary||(r.mt?r.mt+'（机译）':r.description)||'—'],
    ['星标',r=>number(r.stars)],['昨日净增',r=>net(r.delta)],['派生仓库',r=>number(r.forks)],
    ['对比起点',r=>r.from?.slice(0,16).replace('T',' ')||'—'],
    ['区间净增',r=>net(r.gain)],['增长率',r=>percentage(r.rate)],
    ['主要语言',r=>r.language],['许可证',r=>r.license||'未识别'],['创建日期',r=>r.created],
    ['类别',r=>r.category],['标签',r=>r.topics?.join(' · ')||'—'],['AI 解读',r=>r.insight||'—']
  ];
  if(rows.some(r=>r.stage))fields.splice(2,0,
    ['开发环节',r=>r.stage||'—'],['资源类型',r=>r.kind||'—'],['最近推送',r=>r.pushed||'—']);
  if(part){
    const choices=new Map(part.options.map(o=>[o.row.id,o]));
    fields.unshift(['适用技术栈',r=>choices.get(r.id).stack.join(' / ')],['选型侧重',r=>choices.get(r.id).note]);
    summary.textContent=part.title+' · '+part.check+'  分享链接仅包含仓库。'
  }
  if(scene&&rows.every(r=>scenePosition(scene,r)>=0)){
    fields.unshift(['调研重点',r=>evaluateFor(scene,r)]);
    summary.textContent=scene.name+' · '+scene.check+'  分享链接仅包含仓库。'
  }
  for(const [label,read] of fields){
    if(label==='昨日净增'&&rows.every(r=>r.stage))continue;
    if(['对比起点','区间净增','增长率'].includes(label)&&!rows.some(r=>r.from))continue;
    if(label==='AI 解读'&&!rows.some(r=>r.insight))continue;
    const tr=node(body,'tr');
    node(tr,'th','',label).scope='row';
    for(const r of rows){
      const td=node(tr,'td','',read(r));
      if(label==='星标'){
        const scale=Math.max(1,...rows.map(p=>p.stars));
        node(td,'div','scale').style.width=(100*r.stars/scale)+'%'
      }
    }
  }
  table.classList.toggle('three',rows.length===3)
}
function openShared(names){
  returnTab=tab;
  const rows=names.map(name=>[...latest.values()].find(row=>row.name===name));
  if(rows.some(row=>!row)){
    const root=prepare([],'历史项目');
    const content=node(root,'div','detail');
    node(content,'p','','部分项目已不在最近 30 份快照中。可以直接前往 GitHub 查看。');
    for(const name of names)link(content,'readLink','https://github.com/'+name,name+' ↗')
  }else if(rows.length===1)openDetails(rows[0],rows);
  else openComparison(rows)
}
window.addEventListener('hashchange',navigate);
navigate();
