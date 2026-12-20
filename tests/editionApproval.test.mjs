import test from 'node:test'
import assert from 'node:assert/strict'
import {reviewCatalog} from '../tools/review-catalog.mjs'
import {blankRecord,makePlan,authorize,auditRecord,sha256} from '../tools/edition-approval.mjs'
import {prepareEdition} from '../tools/edition-release.mjs'
import {choices,publicSources} from '../tools/edition-content.mjs'

const render=sha256('test renderer')
const report=reviewCatalog({},sha256('test source'))
const pick=(...keys)=>prepareEdition(report,keys,'test')
test('独立读本使用项目白名单并逐项追查引用、原文、镜头、资料和授权范围',async()=>{
 for(const [name] of choices){
   const {entries,plan}=await pick(name)
   assert(entries.every(item=>item.sources.length))
   assert(plan.subjects.every(row=>row.roles.includes('rights')&&row.roles.includes('medical')))
   assert.equal(auditRecord(plan).issues.length>0,true)
   assert(!JSON.stringify(entries).includes('七天观察'))
 }
 const keys=async name=>(await pick(name)).plan.subjects.map(row=>row.key)
 const themeKeys=await keys('lung-two-fingers'),quizKeys=await keys('check/noon')
 for(const dep of ['graph/G72','graph/R04','reading/LU-fork','shot/point/LU1','route/LU'])assert(themeKeys.includes(dep),dep)
 for(const dep of ['reading/HT-surface','clock/HT','hour/HT','route/HT','observation/noon'])assert(quizKeys.includes(dep),dep)
 assert((await keys('card/spread')).includes('graph/R06'))
 assert(auditRecord((await pick('noon')).plan).issues.some(msg=>msg.includes('reading/HT-surface')))
 assert(auditRecord((await pick('card/spread')).plan).issues.some(msg=>msg.includes('graph/R06')))
 for(const list of [[],['qi','qi'],['qi','symbol/qi'],['graph/none'],['signoff/digest'],['../../docs'],['toString'],['shot/point/LU1']])await assert.rejects(pick(...list))
 for(const url of ['http://example.org','javascript:void(0)','https://u:p@example.org'])assert.throws(()=>publicSources([{locator:'x',url}]))
})
// The positive path uses a made-up catalog in memory, never the real ledger.
function fixture(){
 const row=key=>({key,area:'example',roles:['medical','spatial'],contentReady:true,name:key,description:'fiction',details:[],sources:[],refs:[]})
 const input={rows:[row('example/one'),row('example/two')],digest:sha256('fiction')}
 const keys=['example/one'],entries=[{key:keys[0]}]
 const deps=k=>k===keys[0]?['example/two']:[]
 const build=()=>makePlan(input,keys,entries,deps,render,'test')
 const plan=build(),record=blankRecord(plan)
 for(const s of record.subjects)for(const v of Object.values(s.decisions)){
    Object.assign(v,{decision:'approved',reviewer:'fake',date:'2020-01-01',reference:'fixture'})
 }
 const register=raw=>({format:'guanluo-edition-register',version:1,approved:[{edition:plan.edition,recordHash:sha256(raw)}]})
 return {plan,record,register,build,input,entries}
}
test('逐项凭据与维护登记均绑定同一读本，旧意见、漏项、未通过原文或部分签核一律拒绝',()=>{
 const {plan,record,register,build,input,entries}=fixture()
 const raw=JSON.stringify(record)
 assert(authorize(plan,raw,register(raw)))
 assert.throws(()=>authorize(plan,raw,{...register(raw),approved:[]}))
 assert.throws(()=>authorize(plan,raw,register(raw+' ')))
 assert.throws(()=>authorize(plan,null,register(raw)))
 assert.throws(()=>authorize(plan,'{"notes":[]}',register(raw)))
 for(const change of [
   a=>a.edition=sha256('older'),a=>a.digest=sha256('other'),a=>a.subjects.pop(),a=>a.subjects[1]=a.subjects[0],
   a=>a.subjects[0].fingerprint=render,a=>delete a.subjects[0].decisions.rights,a=>a.subjects[1].extra=true,
   a=>a.subjects[1].decisions.medical.date='2026-02-30',a=>a.subjects[0].decisions.spatial.date='2999-01-01',
   a=>a.subjects[1].decisions.spatial.decision='pending',a=>a.subjects[0].decisions.rights.reviewer='',
   a=>a.subjects[1].decisions.medical.reference=' '
 ]){
   const copy=structuredClone(record)
   change(copy)
   const data=JSON.stringify(copy)
   assert.throws(()=>authorize(plan,data,register(data)))
 }
 entries[0].text='change'
 assert.throws(()=>authorize(build(),raw,register(raw)))
 delete entries[0].text
 input.rows[1].description='revision'
 assert.notEqual(build().subjects[1].fingerprint,plan.subjects[1].fingerprint)
 input.rows[1].contentReady=false
 assert(auditRecord(build()).issues.some(v=>v.includes('example/two')))
 assert.throws(()=>makePlan(input,plan.keys,entries,()=>['example/one'],render,'test'),/循环/)
 assert.throws(()=>makePlan(input,plan.keys,entries,()=>['example/missing'],render,'test'),/缺少/)
})
