import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {history} from '../tools/model-history.mjs'
import {base,attachDraft} from '../tools/center-draft.mjs'
import {modelId,collect} from '../tools/atlas-anchors.mjs'
import {pointTasks} from '../tools/atlas-tasks.mjs'

test('归档、复审、切换与回滚，拒绝未复审、过期和损坏的版本',()=>{
 const root=mkdtempSync(join(tmpdir(),'guanluo-history-'))
 try{
   const store=history(root),anchors=collect(),tasks=pointTasks(anchors)
   const anchor=anchors.find(a=>a.key==='LU1_L')
   const {triangle,weights,surface}=anchor
   const sample={track:'LU-L',at:2,triangle,weights,position:surface}
   const draft={version:1,modelId,base,notes:{},samples:[sample]}
   const original=store.original(),candidate=store.candidate(draft)
   assert.equal(store.candidate(draft),candidate)
   assert.equal(store.list().active,original)
   assert.throws(()=>store.activate(candidate))
   assert.throws(()=>store.rollback())
   assert.throws(()=>store.review(candidate,{version:1,modelId,events:[]}))
   attachDraft({anchors,tasks},draft)
   const {key,digest}=tasks.at(-1)
   const records={version:1,modelId,events:[{key,digest,status:'通过',reviewer:'测试',date:'2026-12-19',basis:'合成测试',opinion:'仅临时目录'}]}
   const other=store.candidate({...draft,samples:[{...sample,at:3}]})
   assert.throws(()=>store.review(other,records))
   const approved=store.review(candidate,records)
   assert.equal(store.list().active,original)
   assert.equal(store.activate(approved),approved)
   const checked=join(root,'verified')
   store.materialize(checked)
   assert.ok(!existsSync(join(checked,'records.json')))
   assert.throws(()=>store.materialize(checked))
   writeFileSync(join(root,approved,'paths.json'),'corrupt')
   assert.throws(()=>store.verify(approved))
   assert.equal(store.rollback(),original)
   assert.throws(()=>store.activate(approved))
   assert.equal(store.list().active,original)
   assert.throws(()=>store.verify('../outside'))
   const recovered=join(root,'restored')
   store.materialize(recovered)
   assert.deepEqual(readFileSync(join(recovered,'paths.json')),readFileSync('data/paths.json'))
   assert.throws(()=>store.rollback())
 }finally{rmSync(root,{recursive:true,force:true})}
})
