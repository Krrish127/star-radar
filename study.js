// Private records are keyed by the stable GitHub repository ID, never added to public rows.
const stages=['待体验','学习中','已掌握'];
const study=new Map(load('study',[]));
const blankStudy={stage:stages[0],note:'',edited:0};
let stageFilter='',editing=null,dirty=false,pendingImport=[];
const studyEntry=row=>study.get(row.id)||blankStudy;
function paintStage(el,stage){
  el.dataset.stage=stages.indexOf(stage);
  el.setAttribute('aria-label',stage)
}
function persistStudy(row,entry){
  // Retain changes to other repositories made in another open tab.
  for(const [id,value] of load('study',[])){
    if(!study.has(id)||study.get(id).edited<value.edited)study.set(id,value)
  }
  study.set(row.id,{...entry,edited:Date.now()});
  return store('study',[...study])
}
function renderLibrary(items){
  const counts=stages.map(stage=>items.filter(row=>studyEntry(row).stage===stage).length);
  const percent=items.length?Math.round(100*counts[2]/items.length):0;
  $('mastery').textContent=items.length?'已掌握 '+percent+'%':'还没有学习记录';
  $('stages').replaceChildren();
  for(const [i,label] of ['全部收藏',...stages].entries()){
    const stage=i===0?'':label;
    const el=node($('stages'),'button','stageCard');
    el.dataset.stage=i-1;
    el.setAttribute('aria-pressed',String(stageFilter===stage));
    node(el,'span','',label);
    node(el,'strong','',i===0?items.length:counts[i-1]);
    el.onclick=()=>{
      stageFilter=stage;render();
      $('stages').children[i].focus({preventScroll:true})
    }
  }
  $('backup').disabled=!bookmarks.size
}
$('noted').onchange=render;

function studyControls(parent,row){
  const entry=studyEntry(row),wrap=node(parent,'div','studyRow');
  const line=node(wrap,'div','studyLine');
  const label=node(line,'label','stageChoice');
  paintStage(label,entry.stage);
  const select=node(label,'select');
  select.setAttribute('aria-label',row.name+' 的学习状态');
  for(const name of stages)select.add(new Option(name,name));
  select.value=entry.stage;
  select.onchange=()=>{
    if(persistStudy(row,{...studyEntry(row),stage:select.value}))notice('已标记为「'+select.value+'」');
    render()
  };
  const edit=button(line,'writeNote','pencil',entry.note.trim()?'编辑笔记':'写笔记');
  edit.onclick=()=>editStudy(row);
  if(entry.edited)node(line,'small','',new Date(entry.edited).toLocaleDateString('zh-CN')+' 编辑');
  if(entry.note.trim()){
    const preview=node(wrap,'button','excerpt',entry.note);
    preview.title='打开完整笔记';
    preview.onclick=edit.onclick
  }
}

function showEditorState(){
  for(const btn of $('noteStages').children)btn.setAttribute('aria-pressed',String(btn.textContent===editing.stage));
  $('noteLength').textContent=$('noteBody').value.length.toLocaleString('en-US')+' / 10,000'
}
function saveDraft(){
  dirty=!persistStudy(editing.row,{stage:editing.stage,note:$('noteBody').value});
  $('noteState').textContent=dirty?'保存失败，请先复制笔记或下载备份。':'已自动保存到本机';
  $('noteState').classList.toggle('neg',dirty);
  showEditorState()
}
function editStudy(row){
  const entry=studyEntry(row);
  editing={row,stage:entry.stage};
  dirty=false;
  $('noteRepo').textContent=row.name;
  $('noteBody').value=entry.note;
  $('noteState').textContent='仅保存在当前浏览器';
  $('noteState').classList.remove('neg');
  $('noteStages').replaceChildren();
  for(const stage of stages){
    const btn=node($('noteStages'),'button','',stage);
    paintStage(btn,stage);
    btn.onclick=()=>{editing.stage=stage;saveDraft()}
  }
  showEditorState();
  $('journal').showModal();
  $('noteBody').focus()
}
function closeNote(){
  if(dirty&&!confirm('笔记未能写入浏览器，刷新后可能丢失。确定关闭吗？'))return;
  const row=editing.row;
  $('journal').close();
  $('noteBody').value='';
  editing=null;
  if(tab==='saved'){
    render();
    if(!$('inspector').open)document.querySelector('[data-project="'+row.id+'"]')?.focus({preventScroll:true})
  }
}
$('saveNote').onclick=$('finishNote').onclick=closeNote;
$('noteBody').oninput=saveDraft;
$('journal').oncancel=event=>{event.preventDefault();closeNote()};

// A dedicated backup is the only export that includes private text.
function backupData(){
  return {format:'star-radar-library',version:1,exportedAt:new Date().toISOString(),
    items:[...bookmarks.values()].map(row=>({row,record:studyEntry(row)}))}
}
$('backup').onclick=()=>{
  const file=new Blob([JSON.stringify(backupData(),null,2)],{type:'application/json'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);
  a.download='star-radar-private-'+new Date().toISOString().slice(0,10)+'.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  notice('备份包含当前全部收藏与私人笔记，请妥善保管')
};
function parseBackup(data){
  if(data?.format!=='star-radar-library'||data.version!==1||!Array.isArray(data.items)||!data.items.length)
    throw Error('请选择 Star Radar 的笔记与收藏备份文件。');
  const ids=new Set();
  const text=(value,max=2000)=>typeof value==='string'&&value.length<=max;
  const integer=value=>Number.isSafeInteger(value)&&value>=0;
  return data.items.map(item=>{
    const r=item?.row,entry=item?.record;
    if(!r||!integer(r.id)||ids.has(r.id)||!text(r.name,140)||
      !/^[\w-]+\/[\w.-]+$/.test(r.name)||/\/\.{1,2}$/.test(r.name)||
      !integer(r.stars)||!(r.delta==null||Number.isSafeInteger(r.delta))||
      ![r.created,r.asOf].every(d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d)))||
      !text(r.language,120)||![r.description,r.summary,r.insight].every(v=>text(v??''))||
      !text(r.license??'',100)||!(r.forks==null||integer(r.forks))||
      !(r.topics==null||Array.isArray(r.topics)&&r.topics.length<=10&&r.topics.every(t=>text(t,120)))||
      !stages.includes(entry?.stage)||!text(entry.note,10000)||!integer(entry.edited)||entry.edited>8640000000000000)
      throw Error('备份数据不完整或格式异常，未导入。');
    ids.add(r.id);
    const {id,name,created,asOf,description,summary,insight,language,license,forks,topics,stars,delta}=r;
    const row={id,name,created,asOf,description,summary,insight,language,license,forks,topics,stars,delta};
    row.category=classify(row);
    return {row,record:{note:entry.note,stage:entry.stage,edited:entry.edited}}
  })
}
function mergeBackup(entries){
  const nextSaved=new Map(bookmarks), nextStudy=new Map(study);
  for(const {row,record} of entries){
    if(!nextSaved.has(row.id)){
      const current=latest.get(row.id);
      nextSaved.set(row.id,current&&current.asOf>=row.asOf?current:row)
    }
    if(!nextStudy.has(row.id)&&record.edited)nextStudy.set(row.id,record)
  }
  // Save before updating the view. Roll back the bookmark write on quota errors.
  const previous=localStorage.getItem('radar.saved');
  localStorage.setItem('radar.saved',JSON.stringify([...nextSaved.values()]));
  try{localStorage.setItem('radar.study',JSON.stringify([...nextStudy]))}
  catch(error){
    if(previous===null)localStorage.removeItem('radar.saved');
    else localStorage.setItem('radar.saved',previous);
    throw error
  }
  nextSaved.forEach((v,k)=>bookmarks.set(k,v));
  nextStudy.forEach((v,k)=>study.set(k,v))
}
$('restore').onclick=()=>$('backupFile').click();
$('backupFile').onchange=async()=>{
  const file=$('backupFile').files[0];
  $('backupFile').value='';
  if(!file)return;
  if(file.size>16*1024*1024){notice('文件过大，备份不能超过 16 MB');return}
  try{
    pendingImport=parseBackup(JSON.parse(await file.text()));
    const count=pendingImport.filter(x=>!bookmarks.has(x.row.id)).length;
    const notes=pendingImport.filter(x=>x.record.edited&&!study.has(x.row.id)).length;
    $('importSummary').textContent='将新增 '+count+' 个收藏、恢复 '+notes+' 条学习记录。相同项目已有的笔记和进度保持不变。';
    $('confirmImport').disabled=!count&&!notes;
    $('importDialog').showModal()
  }catch(error){notice(error instanceof SyntaxError?'无法读取 JSON 备份。':error.message)}
};
$('cancelImport').onclick=()=>$('importDialog').close();
$('importDialog').onclose=()=>{pendingImport=[]};
$('confirmImport').onclick=()=>{
  try{
    mergeBackup(pendingImport);
    $('importDialog').close();reset();notice('备份已合并，已有记录未覆盖')
  }catch{
    $('importSummary').textContent='浏览器未能保存备份，请检查存储空间或浏览器权限。'
  }
};
