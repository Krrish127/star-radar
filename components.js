// Resolve the hand-written integration guides against the latest public metadata.
function componentCatalog(data){
  const repos=new Map(data.items.map(row=>[row.name.toLowerCase(),row]));
  const cases=new Map(data.industries.flatMap(g=>g.cases.map(c=>[c.slug,{...c,industry:g.title}])));
  return data.components.map(part=>({...part,
    systems:part.cases.map(s=>cases.get(s)).filter(Boolean),
    options:part.options.map(o=>({...o,guide:data.guides?.[o.name],row:repos.get(o.name.toLowerCase())})).filter(o=>o.row)
  })).filter(part=>part.options.length)
}
const partAliases={
  '甘特图与项目进度':'工期 里程碑 项目管理 gantt',
  '排班日历与预约':'课表 排课 挂号 值班 预订 日程',
  '自动排程与资源分配':'规划 求解 调度 优化',
  '流程图与审批设计器':'低代码 流程设计器 审批流 BPMN 工作流',
  '动态表单与字段联动':'低代码 拖拽表单 自定义表单 问卷 schema',
  '在线电子表格':'在线 Excel 表格编辑 多维表格 spreadsheet',
  '电子签署与回执流转':'合同 签章 电子签名 签字 签约',
  '手写签名采集':'手写签字 签收 电子签名',
  '一维条码与标签':'条形码 条码打印 标签打印 SKU 货号',
  'OCR 文字与票据识别':'发票识别 图片转文字 回单 报销单',
  '小票与热敏打印':'POS 收银机 打印机',
  '统计图表与趋势':'可视化 大屏 仪表盘',
  '自助报表与数据看板':'BI 数据分析',
  '电子围栏与区域计算':'GIS 地理位置',
  '离线录入与同步':'弱网 缓存 断网 本地存储',
  '实时消息与状态刷新':'WebSocket 实时推送',
  '统一登录与身份接入':'SSO 单点登录',
  '角色与数据权限':'RBAC 授权 多租户',
  '建筑 BIM 与 IFC 查看':'三维建筑 建模 图纸',
  '金额精度与分摊':'财务 结算 货币 价格'
};
function filterComponents(parts,{system='',family='',stack='',license='',text='',saved=null,verified=false}={}){
  const words=text.trim().toLowerCase().split(/\s+/);
  return parts.flatMap(p=>{
    if((family&&p.family!==family)||(system&&!p.cases.includes(system)))return [];
    const base=[p.title,partAliases[p.title],p.family,p.tip,p.check,...p.systems.flatMap(s=>[s.industry,s.name])].join(' ').toLowerCase();
    const options=p.options.filter(o=>{
      if(verified&&!o.guide?.tested)return false;
      if(saved&&!saved.has(o.row.id))return false;
      if(stack&&!o.stack.includes(stack))return false;
      if(license&&license!==(o.row.license||'未识别'))return false;
      const terms=[base,o.name,o.note,...o.stack,o.guide?.install,o.guide?.api,o.guide?.env,o.row.language,o.row.license].join(' ').toLowerCase();
      return words.every(w=>terms.includes(w))
    });
    return options.length?[{...p,options}]:[]
  })
}
function componentText(p,c){
  return ['请为'+(c?'「'+c.name+'」':'现有业务系统')+'实现「'+p.title+'」。',
    ...(c?['业务流程　'+c.flow,'使用角色　'+c.roles,'关键字段　'+c.fields]:[]),
    '接入要求　'+p.tip,'组件验收　'+p.check,...(c?['业务验收　'+c.check]:[]),
    '先检查现有技术栈和授权条件，优先复用已有依赖。以下候选仅供比较，使用模拟数据验证，未经确认不接入付费服务。',
    ...p.options.map(o=>o.name+'（'+o.stack.join(' / ')+'）　'+o.note)].join('\n')
}
function componentReport(parts,c,date){
  const lines=['# '+(c?c.name+' · ':'')+'行业组件选型清单','',
    '截至 '+date+'，共 '+parts.length+' 项功能、'+parts.reduce((n,p)=>n+p.options.length,0)+' 个候选。仓库许可标识来自 GitHub，使用前需核查具体版本、功能、依赖和服务成本。',''];
  if(c)lines.push('业务流程　'+c.flow,'','使用角色　'+c.roles,'','关键字段　'+c.fields,'','业务验收　'+c.check,'');
  for(const p of parts){
    lines.push('## '+p.family+' · '+p.title,'','适用系统　'+(c?c.name:p.systems.map(s=>s.name).join('、')),'',
      '接入建议　'+p.tip,'');
    for(const o of p.options){
      lines.push('### ['+o.name+'](https://github.com/'+o.name+')','',
        o.note,'',o.stack.join(' / ')+' · 许可 '+(o.row.license||'待核对')+' · '+o.row.stars+' 星 · 推送于 '+o.row.pushed+' · 采集于 '+o.row.asOf,'')
    }
    lines.push('- [ ] '+p.check,'- [ ] 核对具体版本、授权、部署依赖与外部费用。','',
      '结论与证据　________________________','')
  }
  return lines.join('\n')
}
function componentInfo(row){
  for(const p of resources.components){
    const option=p.options.find(o=>o.name.toLowerCase()===row.name.toLowerCase());
    if(option)return {part:p,option}
  }
}
function componentCard(parent,part,current){
  const card=node(parent,'article','partCard');
  const top=node(card,'div','partTop');
  node(top,'span','',part.family);
  if(part.options.length>1){
    const compare=button(top,'partCompare','compare','对比方案');
    compare.onclick=()=>openComparison(part.options.map(o=>o.row),part)
  }
  node(card,'h3','',part.title);
  node(card,'p','partTip',part.tip);
  const list=node(card,'div','partOptions');
  for(const o of part.options){
    const r=o.row;
    const item=node(list,'div','partOption');
    const head=node(item,'div','partTop');
    const title=link(head,'partRepo','https://github.com/'+r.name,r.name);
    title.append(icon('external'));
    const save=button(head,'partSave','bookmark','');
    save.dataset.project=r.id;markState(save,r);
    save.onclick=()=>toggleMark(save,r);
    node(item,'p','',o.note);
    const meta=node(item,'div','partMeta');
    node(meta,'span','',o.stack.join(' / '));
    node(meta,'span','',r.license||'许可待核对');
    const stamp=node(meta,'span','',r.pushed+' 推送');
    stamp.title=r.asOf+' 采集';
    const detail=node(meta,'button','','详情');
    detail.setAttribute('aria-label','查看 '+r.name+' 详情');
    detail.onclick=()=>openDetails(r,part.options.map(x=>x.row));
    if(o.guide){
      const b=node(meta,'button','guideBtn','接入指南');
      b.setAttribute('aria-label',r.name+' 接入指南');
      b.setAttribute('aria-haspopup','dialog');
      if(o.guide.tested)b.title='已试跑 · '+o.guide.tested;
      b.onclick=()=>openGuide(o.name,current)
    }
  }
  const trial=node(card,'div','trial');
  node(trial,'strong','','验收');trial.append(part.check);
  const bottom=node(card,'div','partBottom');
  const more=node(bottom,'details');
  node(more,'summary','','适用系统 · '+part.systems.length);
  const links=node(more,'div','systemList');
  for(const c of part.systems)node(links,'a','systemLink',c.name+' →').href='#coding/'+c.slug;
  const copy=node(bottom,'button','copyPart','复制开发需求');
  copy.onclick=async()=>{
    const value=componentText(part,current);
    try{await navigator.clipboard.writeText(value);notice('已复制组件需求与验收用例')}
    catch{
      const field=card.querySelector('textarea')||node(card,'textarea');
      field.setAttribute('aria-label','组件开发需求');
      field.value=value;field.select();notice('请复制选中的文字')
    }
  }
}
function showComponents(panel,hash){
  const parts=componentCatalog(resources);
  const [, ,slug,ref]=hash.split('/');
  const all=parts.flatMap(p=>p.options);
  const initial=resolveScene(resources.industries,slug);
  const tools=node(panel,'div','partTools');
  const intro=node(tools,'div','partHeading');
  node(intro,'h2','','行业组件库');
  const caseLink=node(intro,'a','systemLink');
  const download=button(intro,'primary','download','导出选型清单');
  const manual=button(intro,'primary','download','导出接入指南');
  const filters=node(tools,'div','partFilters');
  const search=node(filters,'input');search.type='search';search.id='partSearch';
  search.placeholder='搜索功能、仓库或业务场景';search.setAttribute('aria-label',search.placeholder);
  function select(label,data){
    const field=node(filters,'select');
    field.setAttribute('aria-label',label);
    field.add(new Option(label,''));
    for(const text of new Set(data))field.add(new Option(text,text));
    return field
  }
  const system=select('全部系统',[]);
  for(const group of resources.industries){
    const options=node(system,'optgroup');options.label=group.title;
    for(const c of group.cases)options.append(new Option(c.name,c.slug))
  }
  system.value=initial?.slug||'';
  const family=select('全部功能组',parts.map(p=>p.family));
  const stack=select('全部技术栈',all.flatMap(o=>o.stack).sort());
  const license=select('全部许可证',all.map(o=>o.row.license||'未识别').sort());
  if(slug==='repo'&&ref){
    const hit=all.find(o=>String(o.row.id)===ref);
    if(hit)search.value=componentInfo(hit.row).part.title
  }
  const foot=node(tools,'div','partFoot');
  const count=node(foot,'span');count.setAttribute('role','status');
  const testLabel=node(foot,'label');
  const tested=node(testLabel,'input');tested.type='checkbox';tested.id='testedOnly';testLabel.append('仅看已试跑');
  const savedLabel=node(foot,'label');
  const saved=node(savedLabel,'input');saved.type='checkbox';savedLabel.append('仅看收藏');
  const resetBtn=button(foot,'','reset','重置');
  const warning=node(tools,'small','','组件供选型参考。仓库许可证不一定覆盖所有插件、托管服务或商业功能，接入前请核对。');
  if(resources.missing.length)warning.append(' 本次资源采集有 '+resources.missing.length+' 项未刷新。');
  const grid=node(panel,'div','partGrid');
  function update(){
    const c=resolveScene(resources.industries,system.value);
    const found=filterComponents(parts,{system:system.value,family:family.value,stack:stack.value,
      license:license.value,text:search.value,verified:tested.checked,saved:saved.checked?bookmarks:null});
    const total=found.reduce((n,p)=>n+p.options.length,0);
    caseLink.hidden=!c;
    if(c){caseLink.textContent='查看系统需求 →';caseLink.href='#coding/'+c.slug}
    const n=found.reduce((v,p)=>v+p.options.filter(o=>o.guide?.tested).length,0);
    count.textContent=found.length+' 项功能 · '+total+' 个候选 · '+n+' 个示例已试跑';
    manual.disabled=!total;
    manual.onclick=()=>saveMarkdown(guideReport(found,c,resources.checked.slice(0,10),parts),(c?.name||'行业组件')+'接入指南');
    download.disabled=!total;
    download.onclick=()=>saveMarkdown(componentReport(found,c,resources.checked.slice(0,10)),(c?.name||'行业组件')+'选型清单');
    grid.replaceChildren();
    if(!total)node(grid,'div','empty','暂无匹配的组件。试试更换技术栈或重置筛选。');
    for(const p of found)componentCard(grid,p,c)
  }
  function syncLink(){
    const route='#coding/components'+(system.value?'/'+system.value:'');
    history.replaceState(null,'',route);
    $('onlineSite').hash=route
  }
  system.onchange=()=>{syncLink();update()};
  family.onchange=stack.onchange=license.onchange=search.oninput=update;
  tested.onchange=saved.onchange=update;
  panel.onBookmark=()=>{if(saved.checked)update()};
  resetBtn.onclick=()=>{
    system.value=family.value=stack.value=license.value=search.value='';
    tested.checked=saved.checked=false;syncLink();update()
  };
  update();
  if(slug==='guide'){
    const option=all.find(o=>String(o.row.id)===ref);
    if(option)openGuide(option.name);
    else notice('该指南已不在当前组件库中')
  }
}
if(typeof module!=='undefined')module.exports={componentCatalog,filterComponents,componentText,componentReport};
