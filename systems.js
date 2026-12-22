// Hash links contain public scenario slugs only. Filters and copied text stay local.
let resourceMode='',scene=null;
function resolveScene(groups,slug){
  for(const group of groups){
    const found=group.cases.find(c=>c.slug===slug);
    if(found)return {...found,group}
  }
  return null
}
function caseRows(bundle,current){
  const byName=new Map(bundle.items.map(r=>[r.name.toLowerCase(),r]));
  const direct=current.refs.map(name=>byName.get(name.toLowerCase())).filter(Boolean);
  return [...new Set([...direct,...bundle.items.filter(r=>r.topic===current.group.topic)])]
}
function scenePosition(c,r){
  return c.refs.findIndex(n=>n.toLowerCase()===r.name.toLowerCase())
}
function briefFor(c){
  return ['请用模拟数据搭建「'+c.name+'」系统。','用户角色　'+c.roles,'业务流程　'+c.flow,
    '关键字段　'+c.fields,'验收用例　'+c.check,
    '请先给出数据模型、角色权限和状态转换，再生成可运行的页面与接口。保留操作历史，提供正常流程和上述异常用例的测试步骤。'].join('\n')
}
function evaluateFor(c,r){
  const pos=scenePosition(c,r);
  if(pos<0)return '行业搜索候选，先核对项目是否覆盖「'+c.name+'」中的业务流程。';
  if(pos<2)return c.focus[pos]+'。';
  const use={
    'openmrs/openmrs-core':'用模拟人员档案验证一次改约不会新建重复档案。',
    'temporalio/sdk-python':'模拟任务重试，核对状态转换和记录是否重复。',
    'larksuite/oapi-sdk-python':'在测试群预览状态通知，确认接收人与业务角色一致。',
    'microsoftgraph/msgraph-sdk-python':'用模拟文件验证分发对象、版本和访问权限。',
    'openai/openai-agents-python':'用模拟工具测试任务交接，确认不向客户暴露内部信息。',
    'anthropics/skills':'用示例单据生成表格或报告，核对汇总与源记录。',
    'microsoft/playwright-mcp':'让测试助手操作页面，分别验证正常和异常流程。',
    'microsoft/playwright':'将上面的验收用例写成可重复运行的浏览器测试。',
    'TanStack/table':'用关键字段搭建列表，核对筛选、分页和汇总。',
    'exceljs/exceljs':'导入或导出两批模拟数据，核对重复行和汇总。',
    'prisma/orm':'为单据建立唯一约束，测试事务失败后能否正确恢复。',
    'bpmn-io/bpmn-js':'绘制角色泳道、审批节点与退回分支。',
    'flowable/flowable-engine':'配置人工任务和退回分支，核对每一步的处理权限。',
    'rjsf-team/react-jsonschema-form':'用关键字段生成表单，检查必填项和联动规则。',
    'apache/echarts':'用模拟事件绘制状态看板，核对汇总数据。',
    'frePPLe/frepple':'增加交期冲突，观察排程如何体现资源约束。'
  };
  return use[r.name]||'用不同角色测试同一条记录，检查读取、修改和转交权限。'
}
function roleFor(c,r){
  const i=scenePosition(c,r);
  return i<0?'行业线索':i<2?'业务参考':'配套工具'
}
function relatedCases(groups,r){
  if(r.stage!=='行业应用')return [];
  return groups.flatMap(g=>g.cases.filter(c=>scenePosition(c,r)>=0||g.topic===r.topic))
}
function routeFor(c){
  return '先用 '+c.refs[0].split('/')[1]+' 对照业务流程，再用 '+c.refs[1].split('/')[1]+' 比较另一种实现。'
}
function systemReport(c,rows){
  const lines=['## '+c.group.title+' · '+c.name,'',briefFor(c),'','### 调研重点','',routeFor(c),''];
  for(const row of rows)lines.push('- '+roleFor(c,row)+' · '+row.name+'　'+evaluateFor(c,row));
  return lines.join('\n')+'\n\n'
}
function weeklySummary(data,rows){
  const tracked=rows.filter(r=>!r.topic).length;
  const counts=new Map();
  for(const r of rows)counts.set(r.kind,(counts.get(r.kind)||0)+1);
  return [data.since+' 至 '+data.checked.slice(0,10)+' · 首次收录 '+rows.length+' 个仓库',
    '持续跟踪 '+tracked+' 个，自动发现 '+(rows.length-tracked)+' 个',
    [...counts].map(([k,n])=>(k==='项目'?'框架与工具':k)+' '+n).join(' · ')].filter(Boolean)
}
function resourceDataset(){
  if(scene)return caseRows(resources,scene);
  return resourceMode==='weekly'?resources.recent:resources.items
}
function sceneLinks(parent,group){
  for(const c of group.cases){
    const a=node(parent,'a','',c.name);
    a.href='#coding/'+c.slug;
    if(scene?.slug===c.slug)a.setAttribute('aria-current','page');
    else a.append(icon('external'))
  }
}
function saveMarkdown(md,name){
  const a=document.createElement('a');
  a.download=name+'-'+resources.checked.slice(0,10)+'.md';
  a.href=URL.createObjectURL(new Blob([md],{type:'text/markdown;charset=utf-8'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function caseBook(groups){
  const lines=['# 行业系统开发与验收案例集','',
    '每轮使用同样的模拟数据、初始代码和时间限制。只将「开发需求」交给待评估的助手，独立执行验收用例。','',
    '建议记录生成耗时、通过用例数、人工修改轮数与未解决问题。业务参考项目仅供调研，未进行兼容性或上线验收。',''];
  for(const group of groups){
    lines.push('## '+group.title,'');
    for(const c of group.cases){
      lines.push('### '+c.name,'','**开发需求**','',
        ...briefFor(c).split('\n').filter(s=>!s.startsWith('验收用例')).map(s=>'> '+s.replace('上述异常用例','异常流程')+'<br>'),
        '','**独立验收**','',c.check,'','**方案对比**','');
      c.focus.forEach((focus,i)=>lines.push('- ['+c.refs[i]+'](https://github.com/'+c.refs[i]+')　'+focus+'。'));
      lines.push('','- [ ] 流程可运行，操作后数据正确保存。','- [ ] 角色权限、异常分支和操作历史符合预期。','',
        '耗时 ____　人工修改 ____ 轮　验收结果 ____　待改进 ____','')
    }
  }
  return lines.join('\n')
}
function industryIndex(panel){
  const top=node(panel,'div','industryTop');
  node(top,'h2','','想搭建什么系统？');
  const search=node(top,'input');
  search.type='search';search.placeholder='搜索行业、系统或业务字段';
  search.setAttribute('aria-label',search.placeholder);
  button(top,'primary','download','导出全部案例').onclick=()=>saveMarkdown(caseBook(resources.industries),'行业系统验收案例集');
  const grid=node(panel,'div','industryGrid');
  for(const group of resources.industries){
    const box=node(grid,'article');
    node(box,'h3','',group.title);
    sceneLinks(box,group);
    box.dataset.search=[group.title,...group.cases.flatMap(c=>[c.name,c.roles,c.fields,c.flow])].join(' ').toLowerCase()
  }
  const empty=node(panel,'p','empty','没有匹配的行业系统，请尝试其他业务关键词。');
  empty.hidden=true;
  search.oninput=()=>{
    for(const box of grid.children)box.hidden=!box.dataset.search.includes(search.value.toLowerCase().trim());
    empty.hidden=!!grid.querySelector('article:not([hidden])')
  }
}
function industryDetail(panel,c){
  const top=node(panel,'div','industryTop');
  node(top,'a','backIndustry','← 全部行业').href='#coding/industry';
  const select=node(top,'select','control');
  select.setAttribute('aria-label','切换行业');
  for(const group of resources.industries)select.add(new Option(group.title,group.cases[0].slug));
  select.value=c.group.cases[0].slug;
  select.onchange=()=>{location.hash='coding/'+select.value};
  sceneLinks(top,c.group);
  const box=node(panel,'div','caseBody');
  const left=node(box,'div','caseFlow');
  node(left,'h2','',c.name);
  node(left,'p','flowLine',c.flow);
  for(const [label,text] of [['使用角色',c.roles],['关键字段',c.fields]]){
    const p=node(left,'p');
    node(p,'b','',label);p.append(text)
  }
  const count=resources.components.filter(part=>part.cases.includes(c.slug)).length;
  if(count)node(left,'a','caseParts','查看 '+count+' 项适用组件 →').href='#coding/components/'+c.slug;
  const right=node(box,'div','caseCheck');
  node(right,'strong','','验收用例');
  node(right,'p','',c.check);
  const actions=node(right,'div');
  const copy=node(actions,'button','primary','复制开发需求');
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(briefFor(c));notice('已复制开发需求与验收用例')}
    catch{
      const field=right.querySelector('textarea')||node(right,'textarea');
      field.setAttribute('aria-label','开发需求');field.value=briefFor(c);field.select();
      notice('请复制选中的文字')
    }
  };
  const pair=caseRows(resources,c).filter(r=>[0,1].includes(scenePosition(c,r)));
  if(pair.length===2)node(actions,'button','caseCompare','对比两种方案').onclick=()=>openComparison(pair)
}
function setupResources(hash){
  const active=tab==='coding',slug=active?hash.split('/')[1]:'';
  scene=resolveScene(resources.industries,slug);
  resourceMode=scene?'case':['industry','weekly','components'].includes(slug)?slug:'';
  const index=['industry','components'].includes(resourceMode),weekly=resourceMode==='weekly';
  $('resourceViews').hidden=!active;
  $('codingPanel').hidden=!active||index;
  for(const el of [document.querySelector('.filters').parentElement,document.querySelector('.line'),$('board')])el.hidden=index;
  $('categories').hidden=!!scene||weekly;
  $('order').querySelector('[value=workflow]').textContent=scene?'方案优先':weekly?'收录日期':'开发流程';
  if(!active)return;
  $('report').lastChild.textContent=weekly?'导出新增周报':'导出调研清单';
  $('caseCount').textContent=resources.industries.reduce((n,g)=>n+g.cases.length,0);
  $('partCount').textContent=resources.components.length;
  $('recentCount').textContent=resources.recent.length;
  const target=scene?'#coding/industry':'#coding'+(resourceMode?'/'+resourceMode:'');
  for(const a of document.querySelectorAll('.resourceTabs a')){
    if(a.hash===target)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
  }
  const panel=$('scenarioPanel');
  panel.replaceChildren();panel.hidden=!resourceMode;
  panel.onBookmark=null;
  if(resourceMode==='industry')industryIndex(panel);
  if(resourceMode==='components')showComponents(panel,hash);
  if(scene)industryDetail(panel,scene);
  if(weekly){
    const box=node(panel,'div','weeklyBox');
    const [headline,...stats]=weeklySummary(resources,resources.recent);
    node(box,'h2','',headline);
    node(box,'p','',stats.join('　·　'));
    node(box,'small','','按北京时间统计首次收录，包含成熟项目。初始目录不计入新增。')
  }
  const items=resourceDataset();
  for(const btn of $('kinds').children){
    const count=items.filter(r=>!btn.dataset.kind||r.kind===btn.dataset.kind).length;
    btn.querySelector('span').textContent=count;
    btn.hidden=!!btn.dataset.kind&&!count
  }
}
if(typeof window!=='undefined')window.addEventListener('hashchange',event=>{
  if(location.hash.startsWith('#coding/')&&scrollY>200){
    requestAnimationFrame(()=>$('resourceViews').scrollIntoView({block:'start'}))
  }
});
if(typeof module!=='undefined')module.exports={resolveScene,caseRows,briefFor,weeklySummary,evaluateFor,systemReport,caseBook};
