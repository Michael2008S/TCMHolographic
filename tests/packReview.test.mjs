import test from 'node:test'
import assert from 'node:assert/strict'
import {checklist,checkReport,checks,packScope,canonical} from '../src/packReview.js'
import samples from '../data/addon-samples.json' with {type:'json'}
import {kinds} from '../src/extensionPacks.js'

test('五类扩展核对单不包含作者正文，顺序不同的字段可对照，内容改变或伪造签核会拒绝',async()=>{
 assert.deepEqual(Object.keys(packScope).sort(),Object.keys(kinds).sort())
 for(const pack of samples){
   const report=await checklist(pack,{origin:'checked',content:'issue'})
   assert.deepEqual(await checkReport(JSON.parse(canonical(pack)),report),['rights','privacy','content'])
   assert.match(report.sha256,/^[a-f0-9]{64}$/)
   assert(!JSON.stringify(report).includes(pack.author))
   await assert.rejects(checkReport({...pack,title:'更改过的内容'},report))
   await assert.rejects(checkReport(pack,{...report,approved:true}))
   await assert.rejects(checkReport(pack,{...report,items:{origin:'approved'}}))
   await assert.rejects(checkReport(pack,{...report,items:{content:'checked'}}))
   await assert.rejects(checkReport(pack,null))
   const all=await checklist(pack,Object.fromEntries(Object.keys(checks).map(k=>[k,'checked'])))
   assert.deepEqual(await checkReport(pack,all),[])
   assert.equal(all.scope,'local-notes-only')
 }
})
