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
