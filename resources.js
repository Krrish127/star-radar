// Each entry represents a repository. Skill links point to source files, never installers.
let resourceKind='';
const skillStages={
  '需求与设计':/brainstorm|writing-plans|define-goal|spec-driven|autoplan/,
  'Agent 编排':/agents?-sdk|multi-agent|subagent|parallel-agents/,
  '上下文与检索':/search|context-|retrieval|vector-store/,
  '代码生成':/codex|executing-plans|code-gen|skill-creator/,
  '应用搭建':/app-builder|low-code|app-bootstrap|web-artifacts/,
  '界面与表单':/frontend|figma|web-design|react-|design-system/,
  '表格与报表':/xlsx|spreadsheet|charts?|dashboard/,
  '接口与后端':/openapi|aspnet|fastapi|api-management|backend/,
  '数据与迁移':/postgres|sql|redis|database|cosmos|migration/,
  '身份与权限':/identity|entra-|oauth|authentication|rbac/,
  '流程与审批':/workflow|approval|durable-functions/,
  '办公与文档':/docx|xlsx|pptx|pdf|spreadsheet|slides|doc-coauthor|word-|slack/,
  '工具与集成':/mcp|cli-creator|github-/,
  '运行与预览':/sandbox|preview/,
  '测试与评估':/test|debug|playwright|benchmark|^qa$|evalua/,
  '代码审查':/code-review|reviewing-|design-review|^review$|gh-address-comments/,
  '交付与监控':/deploy|monitor|telemetry|sentry|github-actions|gh-fix-ci|ci-audit/
};
function skillLinks(row,q,stage){
  const paths=row.skills||[];
  const scoped=stage&&skillStages[stage]?paths.filter(p=>skillStages[stage].test(p.split('/').at(-2)||'')):[];
  const pool=scoped.length?scoped:stage&&stage!==row.stage?[]:paths;
  const hits=q?pool.filter(p=>p.toLowerCase().includes(q)):[];
  return hits.length?hits:pool
}
function shownSkills(row){
  if(scene&&row.name==='anthropics/skills'){
    const selected=skillLinks(row,'', ['stores','timesheet','expense','quotes'].includes(scene.slug)?'表格与报表':'办公与文档');
    if(selected.length)return selected
  }
  return skillLinks(row,$('query').value.trim().toLowerCase(),tab==='coding'?category:'')
}
function showSkills(parent,row){
  if(!row.skills?.length)return;
  const paths=shownSkills(row);
  const details=node(parent,'details','skillFiles');
  node(details,'summary','',paths.length+' 个技能文件 · 查看 SKILL.md');
  details.open=paths.length<row.skills.length&&paths.length<=12;
  const list=node(details,'div');
  for(const path of paths){
    const a=link(list,'','https://github.com/'+row.name+'/blob/HEAD/'+path,path.split('/').at(-2)||row.name);
    a.title=path
  }
}
function resourceControls(){
  for(const kind of ['','SDK','Skill','MCP','项目']){
    const count=resources.items.filter(r=>!kind||r.kind===kind).length;
    const btn=node($('kinds'),'button','',kind==='项目'?'框架与工具':kind||'全部');
    node(btn,'span','',count);
    btn.dataset.kind=kind;
    btn.onclick=()=>{resourceKind=kind;render()}
  }
  $('sourceMode').onchange=render;
  $('report').onclick=()=>{
    const intro=scene?systemReport(scene,selection):resourceMode==='weekly'?weeklySummary(resources,selection).join('\n\n')+'\n\n':'';
    const md=researchReport(selection,resources.tasks,resources.checked.slice(0,10),category,shownSkills,intro,scene);
    const name=scene?scene.name:resourceMode==='weekly'?'开发资源周报':'开发资源调研';
    saveMarkdown(md,name)
  }
}
function matchesResource(r){
  const mode=$('sourceMode').value;
  return (!resourceKind||resourceKind===r.kind)&&(!mode||(mode==='found')===!!r.topic)
}
function resourceCard(r,list){
  const card=node(list,'article','resource');
  const head=node(card,'div','resourceHead');
  node(head,'b','',r.kind==='项目'?'框架与工具':r.kind);
  const stage=category||r.stage;
  node(head,'span','',scene?roleFor(scene,r):stage);
  if(r.added)node(head,'span','',r.added.slice(5)+' 收录');
  node(head,'small',r.topic?'found':'',r.topic?'自动发现':'持续跟踪');
  const mark=button(card,'mark','bookmark','');
  mark.dataset.project=r.id;
  markState(mark,r);mark.onclick=()=>toggleMark(mark,r);
  const title=link(card,'projectName','https://github.com/'+r.name);
  const [owner,repo]=r.name.split('/');
  const name=node(title,'span');
  node(name,'span','owner',owner+' / ');name.append(repo);
  title.append(icon('external'));
  chinese(card,r,'description');
  showSkills(card,r);
  const trial=node(card,'div','trial');
  const related=scene?[]:relatedCases(resources.industries,r);
  const widget=!scene&&componentInfo(r);
  if(widget){
    node(trial,'strong','','组件验收');trial.append(widget.part.check);
    node(trial,'a','systemLink','查看同类组件 →').href='#coding/components/repo/'+r.id
  }else if(related.length){
    node(trial,'strong','',r.topic?'行业线索':'关联系统');
    for(const c of related)node(trial,'a','systemLink',c.name+' →').href='#coding/'+c.slug
  }else{
    node(trial,'strong','',scene?'调研重点':'建议验证');
    trial.append(scene?evaluateFor(scene,r):resources.tasks[stage])
  }
  const facts=node(card,'div','resourceFacts');
  node(facts,'span','',r.language);
  node(facts,'span','',r.license||'许可待核对');
  node(facts,'span','',r.pushed+' 推送');
  const meta=node(card,'div','meta');
  node(meta,'span','stars metric',number(r.stars)).prepend(icon('star'));
  const detail=button(meta,'openDetail','info','详情');
  detail.setAttribute('aria-haspopup','dialog');
  detail.onclick=()=>openDetails(r,selection);
  addCompareButton(meta,r)
}
function researchReport(rows,tasks,date,filter='',files=()=>[],intro='',current=null){
  const clean=s=>s.replace(/[\r\n]+/g,' ').replace(/[\\`*_{}[\]()<>|#!~&]/g,c=>'\\'+c);
  const lines=['# 开发资源调研 · '+date,'',intro+'共 '+rows.length+' 个候选仓库。试用前需核对许可证、依赖、数据访问范围与运行环境。',''];
  for(const r of rows){
    const stage=filter||r.stage;
    lines.push('## ['+r.name+'](https://github.com/'+r.name+')','',
      '- '+stage+' · '+r.kind+' · '+(r.topic?'自动发现':'持续跟踪')+' · '+r.asOf+' 采集'+(r.added?' · '+r.added+' 首次收录':''),
      '- '+clean(r.summary||(r.mt?r.mt+'（机译）':r.description)),
      '- '+clean(r.language)+' · '+clean(r.license||'许可待核对')+' · '+r.stars+' 星 · '+r.pushed+' 推送',
      ...files(r).slice(0,5).map(p=>'- ['+clean(p.split('/').at(-2)||'SKILL.md')+'](https://github.com/'+r.name+'/blob/HEAD/'+p+')'),
      current?'- 建议验证　'+current.check:'- 建议验证　'+tasks[stage],
      '- [ ] 记录现有方案和试用方案的耗时、通过用例数及人工修改次数',
      '- [ ] 核对权限、使用成本与集成条件，填写结论（采用 / 继续验证 / 暂缓）','')
  }
  return lines.join('\n')
}
if(typeof module!=='undefined')module.exports={researchReport,skillLinks};
