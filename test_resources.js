const assert=require('node:assert/strict');
const {skillLinks,researchReport}=require('./resources.js');
const row={name:'org/tool',stage:'办公与文档',kind:'Skill',asOf:'2026-12-21',language:'Python',
  description:'Example [link](https://example.com)\n# injected',stars:100,pushed:'2026-12-20',
  skills:['skills/docx/SKILL.md','skills/webapp-testing/SKILL.md'],note:'PRIVATE'};
assert.deepEqual(skillLinks(row,'','测试与评估'),[row.skills[1]]);
assert.deepEqual(skillLinks(row,'','流程与审批'),[]);
assert.deepEqual(skillLinks(row,'docx',''),[row.skills[0]]);
const report=researchReport([row],{'测试与评估':'用例验证'},'2026-12-22','测试与评估',
  r=>skillLinks(r,'','测试与评估'));
assert.match(report,/webapp-testing\/SKILL.md/);
assert.match(report,/用例验证/);
assert.doesNotMatch(report,/PRIVATE|docx|\n# injected|\[link\]\(/);

const {resolveScene,caseRows,briefFor,weeklySummary,systemReport}=require('./systems.js');
const groups=[{topic:'warehouse',title:'仓储',cases:[{
  slug:'stock',name:'库存',refs:['a/one','b/two','c/three','d/four'],roles:'库管',flow:'入库 → 出库',
  focus:['库位管理','批次追溯'],fields:'批号',check:'重复点击只出库一次'
}]}];
const current=resolveScene(groups,'stock');
assert.equal(resolveScene(groups,'invalid'),null);
const items=[{name:'e/five',topic:'warehouse'},{name:'b/two'},{name:'a/one'},{name:'x/new',topic:'education'}];
const selected=caseRows({items},current);
assert.deepEqual(selected.map(r=>r.name),['a/one','b/two','e/five']);
assert.match(briefFor(current),/库管.*|批号/);
assert.match(systemReport(current,selected),/批次追溯/);
assert.match(systemReport(current,selected),/重复点击只出库一次/);
assert.match(weeklySummary({since:'2026-12-16',checked:'2026-12-22'},[row]).join(' '),/首次收录 1 个仓库/);

const book=require('./systems.js').caseBook(groups);
assert.ok(book.indexOf('独立验收')<book.indexOf('重复点击只出库一次'));
assert.match(book,/github.com\/a\/one/);

const {componentCatalog,filterComponents,componentText,componentReport}=require('./components.js');
const partData=componentCatalog({industries:groups,items:[
  {id:1,name:'a/one',license:'MIT',pushed:'2026-11-10',stars:125,asOf:'2026-12-22',note:'PRIVATE'},
  {id:2,name:'b/two',pushed:'2026-12-10',stars:82,asOf:'2026-12-21'}
],components:[{title:'一维条码与标签',cases:['stock'],family:'标识',tip:'按原尺寸印刷',check:'前导零保留',
  options:[{name:'A/One',stack:['Vue'],note:'选项甲'},{name:'b/two',stack:['React'],note:'选项乙'},
           {name:'missing/tool',stack:['React'],note:'暂缺'}]}]});
const filtered=filterComponents(partData,{system:'stock',text:'仓储 条码打印',license:'MIT',stack:'Vue'});
assert.equal(filtered[0].options.length,1);
assert.equal(filterComponents(partData,{stack:'React',license:'MIT'}).length,0);
assert.equal(filterComponents(partData,{saved:new Set([2])})[0].options.length,1);
assert.equal(filterComponents(partData,{license:'未识别'})[0].options.length,1);
assert.equal(filterComponents(partData,{system:'other'}).length,0);
assert.match(componentText(filtered[0],current),/前导零保留/);
const sheet=componentReport(filtered,current,'2026-12-22');
assert.match(sheet,/重复点击只出库一次/);
assert.match(sheet,/选项甲/);
assert.doesNotMatch(sheet,/PRIVATE|选项乙|暂缺/);

const {guideReport}=require('./guide.js');
const guides=componentCatalog({items,industries:groups,
  guides:{'a/one':{env:'Node',language:'js',tested:'Node 24',api:'write',install:'npm install demo@1.0.0',code:'write(7)',expected:'输出 7',setup:'准备',note:'仅本机'}},
  components:[{title:'单据',family:'导出',tip:'核对编号',check:'不得丢失',cases:['stock'],options:[
    {name:'a/one',note:'甲',stack:['Node']},{name:'b/two',note:'乙',stack:['Web']}]}]});
const ready=filterComponents(guides,{verified:true});
assert.equal(ready[0].options.length,1);
const manual=guideReport(ready,current,'2026-12-22',guides);
assert.ok(manual.includes('write(7)')&&manual.includes('重复点击只出库一次')&&manual.includes('备选 [b/two]'));
assert.ok(!manual.includes('undefined'));
