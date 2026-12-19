// node reference.mjs で教材の期待値を確認。実際の付与・保存は行わない。
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const cases = JSON.parse(readFileSync(new URL('./cases.json',import.meta.url),'utf8'))
function count(records, day) {
  const visible = records.filter(r=>r.day<=day)
  return [new Set(visible.map(r=>r.id)).size,new Set(visible.map(r=>r.action)).size]
}
function skill(checks, rule) {
  if (rule==='A') return checks.includes(true)?true:checks.length<3?null:false
  return checks.length<3 || checks.slice(-3).includes(null)?null:checks.slice(-3).every(Boolean)
}
function future([met,pending,hours]) {
  assert([met,pending,hours].every(n=>Number.isInteger(n)&&n>=0)&&met+pending<=10)
  return {met,pending,missed:10-met-pending,hours}
}
assert.equal(new Set(cases.map(c=>c.id)).size,11)
for(const c of cases){
  const log=[1,2,3,4].map(id=>({id,day:id===1?0:id===4?2:1,action:id===4?c.id+'-02':c.actionId}))
  assert.deepEqual(count(log,0),[1,1])
  assert.deepEqual(count(log,1),[3,1])
  assert.deepEqual(count([...log,log[0]],2),[4,2])
  assert.equal(c.atReview.A,true)
  assert([false,null].includes(c.atReview.B))
  const f=c.future
  Object.values(f).forEach(future)
  assert(f.impact[0]>f.volume[0]&&f.delay[0]<f.volume[0])
}
assert.equal(skill([true,false,true],'A'),true)
assert.equal(skill([true,false,true],'B'),false)
assert.equal(skill([true,true],'B'),null)
assert.equal(skill([true,true,true],'B'),true)
assert.equal((50*30+90*70)*10/100,780)
console.log('教材11件、重複、基準日、次期の仮定、技能判定、金額例 OK')
