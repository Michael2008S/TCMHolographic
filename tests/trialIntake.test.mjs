import test from 'node:test'
import assert from 'node:assert/strict'
import {trialIntake} from '../src/trialIntake.js'
import {syntheticStudy,syntheticReview} from './trialFixture.mjs'
import {checkedDeck,newDeck} from '../src/viewDeck.js'

test('按候选键重新核实复查结论。单次、普通文件、缺记录及设备阻塞不能作为试编条件',async()=>{
 const read=file=>trialIntake(file,'test','current')
 const d=syntheticStudy('test','current')
 assert((await read(d)).items.every(t=>t.stage==='observe'))
 const both=await read(await syntheticReview(d))
 assert.equal(both.items.length,2)
 for(const row of both.items){
   assert.equal(row.stage,'consider')
   assert.equal(checkedDeck(newDeck(row.hash)).origin,row.hash)
 }
 assert(!/people|phones|sha256|1900/.test(JSON.stringify(both)))
 const file=await syntheticReview(d,rows=>{rows.reverse();rows.find(r=>r.key.startsWith('motion:')).spatial=2})
 const mixed=await read(file)
 assert.equal(mixed.items.find(r=>r.kind==='motion').stage,'hold')
 assert.equal(mixed.items.find(r=>r.kind==='model').stage,'consider')
 await assert.rejects(trialIntake(file,'test','other'))
 file.rows[0].source=2
 await assert.rejects(read(file))
 for(const [mutate,stage] of [[rows=>rows[0].android=2,'repair'],[rows=>rows[0].ios=2,'repair']]){
   const report=await read(await syntheticReview(d,mutate))
   assert(report.items.every(t=>t.stage===stage))
 }
 d.phones.ios.eco=null
 assert((await read(await syntheticReview(d))).items.every(t=>t.stage==='measure'))
 d.phones.ios.eco=12
 assert((await read(await syntheticReview(d))).items.every(t=>t.stage==='repair'))
 d.people[0].motion=0
 assert.equal((await read(await syntheticReview(d))).items.length,1)
})
