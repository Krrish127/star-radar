// Run the library data path in isolation. No network or personal data is used.
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const db = new Map();
const bookmarks = new Map();
const env = {
  bookmarks, render:()=>{}, latest:new Map(), $:()=>({}), classify:()=>'其他',
  load:(key,fallback)=>JSON.parse(db.get('radar.'+key)??'null')??fallback,
  store:(key,val)=>{db.set('radar.'+key,JSON.stringify(val));return true},
  localStorage:{getItem:key=>db.get(key)??null,setItem:(key,v)=>db.set(key,v),removeItem:key=>db.delete(key)}
};
env.studyEntry=vm.runInNewContext(fs.readFileSync('study.js','utf8')+'\n;studyEntry',env);
const row = {id:23,name:'demo/example',stars:15,language:'Python',created:'2026-12-19',asOf:'2026-12-21'};
bookmarks.set(row.id,row);
assert.equal(env.studyEntry(row).stage,'待体验');
env.persistStudy(row,{stage:'学习中',note:'private sample'});
const backup=env.backupData();
assert.ok(!JSON.stringify([...bookmarks.values()]).includes('private sample'));
assert.equal(env.parseBackup(backup)[0].record.note,'private sample');
assert.throws(()=>env.parseBackup({rows:[row]}));
for(const name of ['../oops','https://example.org','a/..']){
  const invalid=JSON.parse(JSON.stringify(backup));
  invalid.items[0].row.name=name;
  assert.throws(()=>env.parseBackup(invalid))
}
env.persistStudy(row,{stage:'已掌握',note:'local copy'});
bookmarks.clear();
env.mergeBackup(env.parseBackup(backup));
assert.equal(bookmarks.size,1);
assert.equal(env.studyEntry(row).note,'local copy');
const original=db.get('radar.saved');
const set=env.localStorage.setItem;
env.localStorage.setItem=(key,value)=>{
  if(key==='radar.study')throw Error('quota');
  set(key,value)
};
assert.throws(()=>env.mergeBackup([{row:{...row,id:99},record:backup.items[0].record}]));
assert.equal(db.get('radar.saved'),original);
assert.equal(bookmarks.size,1);
