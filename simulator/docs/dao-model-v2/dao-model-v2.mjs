// 架空の比較試算のみ。node dao-model-v2.mjs --test
import assert from 'node:assert/strict'
const nat = n => assert(Number.isSafeInteger(n) && n >= 0)
export function divide(pool,rows) {
  nat(pool)
  assert(new Set(rows.map(r=>r.id)).size===rows.length)
  for (const {id,weight} of rows) {assert(typeof id==='string' && id.length);nat(weight)}
  const total=rows.reduce((s,r)=>s+BigInt(r.weight),0n)
  if (!total) return {state:'no_basis',reserve:pool,amounts:{}}
  const parts=rows.map(({id,weight})=>{
    const num=BigInt(pool)*BigInt(weight)
    return {id,base:Number(num/total),rem:num%total}
  }).sort((a,b)=>a.rem===b.rem?(a.id<b.id?-1:a.id>b.id?1:0):a.rem>b.rem?-1:1)
  const extra=pool-parts.reduce((s,p)=>s+p.base,0)
  return {state:'trial',reserve:0,amounts:Object.fromEntries(parts.map((p,i)=>[p.id,p.base+Number(i<extra)]))}
}
export function compare(pool,people,focus) {
  assert(Number.isInteger(focus)&&focus>=0&&focus<5)
  nat(pool)
  for(const p of people){
    assert(p.units.length===5)
    for(const n of p.units) if(n!==null){nat(n);assert(n<=6)}
  }
  if(people.some(p=>p.units.includes(null)))return {state:'pending',reserve:pool,amounts:{}}
  return divide(pool,people.map(p=>({id:p.id,weight:p.units.reduce((a,b)=>a+b,0)+p.units[focus]})))
}
// 1月=1。events は対象者・DAO・還元枠・基準版別の検証済み台帳。
// 同一の影響は初回だけ登録。訂正は元レコードを参照する停止イベント。
export function rate(events,month,scope){
  nat(month)
  const seen=new Set()
  let bp=0
  const stops=events.filter(e=>e.type==='stop'&&e.scope===scope&&e.known<=month&&e.start<=month)
  for(const e of events){
    if(e.type!=='award'||e.scope!==scope||e.known>month||e.start>month||month>=e.end||e.state!=='approved')continue
    assert(e.start>e.known && e.end===e.start+12 && [10,-10].includes(e.bp))
    if(stops.some(s=>s.ref===e.key))continue
    assert(!seen.has(e.key),'重複する影響ID')
    seen.add(e.key);bp+=e.bp
  }
  return 10000+Math.max(-1000,Math.min(1000,bp))
}
export function convert(base,bp){
  nat(base);nat(bp)
  const result=Number((BigInt(base)*BigInt(bp)+5000n)/10000n)
  nat(result);return result
}
if(process.argv.includes('--test')){
  const people=[[6,4,6,6,2],[6,6,6,0,6],[4,6,6,2,6]].map((units,i)=>({id:'ABC'[i],units}))
  const row=weights=>weights.map((weight,i)=>({id:'ABC'[i],weight}))
  assert.deepEqual(divide(1000,row([130,150,120])).amounts,{A:325,B:375,C:300})
  assert.equal(divide(1000,row([0,0])).reserve,1000)
  assert.deepEqual(divide(1,row([1,1]).reverse()).amounts,{A:1,B:0})
  for(let i=0;i<5;i++){
    const a=compare(12000,people,i).amounts
    console.log(i,a)
    assert.equal(Object.values(a).reduce((x,y)=>x+y),12000)
    assert.deepEqual(a,compare(12000,[...people].reverse(),i).amounts)
  }
  assert.equal(compare(12000,[{id:'A',units:[6,null,6,6,2]}],1).state,'pending')
  const e={type:'award',scope:'edu',key:'t1',bp:10,known:12,start:13,end:25,state:'approved'}
  const stop={type:'stop',scope:'edu',ref:'t1',known:18,start:19}
  const sum=(events,n)=>Array.from({length:n},(_,i)=>convert(100000,rate(events,13+i,'edu'))-100000).reduce((x,y)=>x+y,0)
  assert.equal(sum([e],36),1200)
  assert.equal(sum([e,stop],36),600)
  assert.equal(sum([{...e,bp:-10}],36),-1200)
  assert.equal(sum([{...e,state:'pending'}],36),0)
  assert.equal(rate([e],12,'edu'),10000)
  assert.equal(rate([e],13,'other'),10000)
  assert.throws(()=>rate([e,e],13,'edu'))
  for(const sign of [-1,1])assert.equal(rate(Array.from({length:110},(_,i)=>({...e,bp:10*sign,key:String(i)})),13,'edu'),10000+sign*1000)
  assert.deepEqual(divide(300000,row([10010,10000,10000])).amounts,{A:100066,B:99967,C:99967})
  console.log('OK')
}
