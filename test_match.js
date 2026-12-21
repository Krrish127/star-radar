// Run with node test_match.js. Only the pure ranking functions are loaded.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const context = {rules:[['AI 智能体',/agent/],['创意设计',/photo/]]};
vm.runInNewContext(fs.readFileSync('match.js','utf8'), context);
const sample = [
  {id:1, name:'demo/photo', created:'2026-12-21', stars:11, forks:50, delta:null},
  {id:2, name:'demo/agent', created:'2026-12-15', stars:120, forks:1, delta:5}
];
const saved = new Map([[1,{category:'创意设计'}]]);
function top(interests, useSaved){
  return context.recommend(sample,new Set(interests),saved,useSaved,'2026-12-21')[0];
}
assert.equal(top([],false).id,1);
assert.equal(top(['AI 智能体'],true).id,2);
assert.match(top([],true).reasons[0],/收藏/);
assert.doesNotMatch(top([],false).reasons.join(' '),/收藏|新增/);
assert.match(top(['AI 智能体'],false).reasons.join(' '),/新增 5 Star/);
assert.equal(sample[0].score,undefined);
