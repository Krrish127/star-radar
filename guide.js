// Text-only recipes. Never inject executable HTML, fetch packages or run a snippet.
function guideKind(g){
  if(g.env==='Shell')return '服务或命令行';
  if(g.env==='Java')return '项目代码片段';
  return ['React','Vue','Web'].includes(g.env)?'前端项目示例':'本地代码示例'
}
function guideReport(parts,system,date,catalog=parts){
  const lines=['# '+(system?system.name+' · ':'')+'组件接入指南','',
    '目录快照 '+date+'。每份示例独立使用，请在空测试目录或隔离项目中操作，使用模拟数据。','',
    '“已试跑”仅指记录环境中的基础示例。示例未覆盖生产部署、权限、计费、协议兼容性和全部验收条件。安装前请核对上游发布说明并锁定依赖版本。',''];
  if(system)lines.push('业务流程　'+system.flow,'','业务验收　'+system.check,'');
  for(const p of parts){
    lines.push('## '+p.family+' · '+p.title,'',p.tip,'','验收用例　'+p.check,'');
    for(const o of p.options){
      const g=o.guide;
      if(!g)continue;
      lines.push('### ['+o.name+'](https://github.com/'+o.name+'#readme)','',
        o.note,'',g.env+' · '+guideKind(g)+' · 仓库许可 '+(o.row.license||'待核对'),'',
        g.tested?'已试跑　'+g.tested:'未实跑，请先验证当前版本。','',
        '**环境与准备**','',g.setup.replace(/<[^>]*>/g,tag=>'`'+tag+'`'),'',g.note,'',
        '**'+(g.env==='Java'?'Maven 坐标':'安装或启动')+'**','','~~~',g.install,'~~~','',
        '**关键接口**　'+g.api,'','~~~'+g.language,g.code,'~~~','',
        '**预期结果**　'+g.expected,'')
      const alternatives=catalog.find(item=>item.title===p.title)?.options.filter(alt=>alt.name!==o.name)||[];
      for(const alt of alternatives)lines.push('- 备选 ['+alt.name+'](https://github.com/'+alt.name+'#readme)　'+alt.note);
      lines.push('')
    }
  }
  return lines.join('\n')
}
function guideCopy(parent,label,value){
  const b=button(parent,'guideCopy','copy',label);
  b.onclick=async()=>{
    const status=$('guideMessage');
    try{
      await navigator.clipboard.writeText(value);
      status.textContent='已复制';
      $('guideFallback').hidden=true
    }catch{
      const area=$('guideFallback');
      area.hidden=false;area.value=value;area.select();
      status.textContent='请手动复制选中文字'
    }
    clearTimeout(guideCopy.timer);
    guideCopy.timer=setTimeout(()=>status.textContent='',2200)
  }
}
function guideBlock(parent,title,source){
  const top=node(parent,'div','guideBlockHead');
  node(top,'h3','',title);guideCopy(top,'复制',source);
  node(node(parent,'pre','guideSource'),'code','',source)
}
function openGuide(name,current=null){
  const catalog=componentCatalog(resources);
  const part=catalog.find(p=>p.options.some(o=>o.name===name));
  if(!part)return;
  const o=part.options.find(a=>a.name===name),g=o.guide;
  const box=$('guideDialog'),body=$('guideBody');
  body.replaceChildren();
  $('guideFallback').hidden=true;$('guideMessage').textContent='';
  const title=node(body,'div','guideBadges');
  node(title,'span','tag',g.env+' · '+guideKind(g));
  node(title,'span',g.tested?'proof':'',g.tested?'已试跑 · '+g.tested:'未实跑');
  const a=link(body,'guideTitle','https://github.com/'+o.name+'#readme',o.name);
  a.append(icon('external'));
  node(body,'p','guideIntro',o.note);
  node(body,'p','guideContext',(current?current.name+' / ':'')+part.title+' · '+(o.row.license||'许可待核对'));
  node(body,'h3','','接入位置');
  node(body,'p','',part.tip);
  node(body,'h3','','环境与准备');
  node(body,'p','',g.setup);
  node(body,'p','guideNote',g.note);
  guideBlock(body,g.env==='Java'?'Maven 坐标':'安装或启动',g.install);
  node(body,'h3','','关键接口');
  node(body,'p','guideApi',g.api);
  guideBlock(body,g.env==='Shell'?'本地检查':'示例代码',g.code);
  node(body,'h3','','预期结果');node(body,'p','',g.expected);
  node(body,'h3','','接入后验收');node(body,'p','',part.check);
  if(current)node(body,'p','guideNote',current.check);
  const others=part.options.filter(x=>x!==o);
  if(others.length){
    node(body,'h3','','同类替代方案');
    for(const alt of others){
      const b=node(body,'button','guideAlt');
      node(b,'b','',alt.name+' →');node(b,'span','',alt.note);
      b.onclick=()=>openGuide(alt.name,current)
    }
  }
  link(body,'guideUpstream','https://github.com/'+o.name+'#readme','查看上游 README ↗');
  node(body,'small','guideDisclaimer','示例仅使用测试数据。试跑仅验证当时环境下的基础行为，未覆盖全部验收项。升级前请核对版本、许可证和运行成本。');
  const one=[{...part,options:[o]}];
  $('guideDownload').onclick=()=>saveMarkdown(guideReport(one,current,resources.checked.slice(0,10),catalog),o.name.replace('/','-')+'接入指南');
  const share=$('guideShare');share.replaceChildren();
  guideCopy(share,'复制链接',($('onlineSite').href.split('#')[0])+'#coding/components/guide/'+o.row.id);
  if(!box.open)box.showModal();
  body.scrollTop=0;$('closeGuide').focus({preventScroll:true})
}
if(typeof module!=='undefined')module.exports={guideReport,guideKind};
