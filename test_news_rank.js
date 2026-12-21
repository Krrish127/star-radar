const assert=require('node:assert/strict');
const {rankNews}=require('./news_rank.js');
const fixture=Array.from({length:48},(_,i)=>({
  source:['OpenAI','Google AI','arXiv','GitHub','IT之家','TechCrunch'][i%6],
  topic:['模型发布','研究进展','开发工具'][i%3],
  priority:65-i,date:'2026-12-10',id:i
}));
fixture.push({id:'ad',topic:'开发工具',source:'广告',priority:0});
const first=rankNews(fixture,new Set());
assert.equal(first.length,18);
assert.equal(first[0].id,0);
assert.equal(new Set(first.slice(0,4).map(a=>a.source)).size,4);
assert.equal(first.filter(a=>a.source==='arXiv').length,2);
for(const {source} of first)assert(first.filter(a=>a.source===source).length<=4);
const custom=rankNews(fixture,new Set(['开发工具']));
assert.equal(custom[0].topic,'开发工具');
assert(!custom.some(a=>a.id==='ad'));
assert.deepEqual(first,rankNews(fixture,new Set()));
assert.equal(fixture.length,49);
assert.deepEqual(rankNews([],new Set()),[]);
