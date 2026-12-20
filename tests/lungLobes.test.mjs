import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {studyPieces} from '../src/detailAtlas.js'
import {lobeViews,sameLungView,lungSource} from '../src/lungLobes.js'
import {detailTarget,detailScript} from '../src/detailShots.js'
import {lecturePlan} from '../src/lecture.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {cardCopy} from '../src/mediaCard.js'
import {usesZa,zaLicense,zaUrl} from '../src/zaParts.js'
import {describeShare,parseScene} from '../src/shareLink.js'
import {shareTarget,receiverPolicy} from '../src/shareTarget.js'
import {sceneLinks,sceneCatalog} from '../src/inspection.js'
import {lobeAudit} from '../tools/lobe-alignment.mjs'
import manifest from '../data/za-lobes.json' with {type:'json'}

test('肺叶 3+2 个不同来源网格与 278 个分支按叶对照，保持分视图和越界清单',()=>{
 const list=studyPieces('pulmonary')
 const lobes=list.filter(p=>p.lobe)
 assert.deepEqual(lobes.map(p=>p.label),['右肺上叶','右肺中叶','右肺下叶','左肺上叶','左肺下叶'])
 assert.equal(new Set(lobes.map(p=>p.items[0].source)).size,5)
 assert.equal(createHash('sha256').update(readFileSync('data/za-lobes.bin')).digest('hex'),manifest.sha256)
 const report=lobeAudit()
 assert.equal(sceneLinks('parts/lobe-fit',sceneCatalog()).length,20)
 assert.equal(report.reduce((sum,r)=>sum+r.count,0),278)
 assert.deepEqual(report.map(r=>r.outside.length),[1,1,3,4,3])
 for(const {label,code,outer} of report){
   assert(label[0]==='右'?outer.max[0]<0:outer.min[0]>0)
   assert(outer.min[1]>270&&outer.max[1]<525)
   const entries=lobeViews(list,lobes.find(p=>p.lobe===code))
   assert.equal(entries.length,4)
   for(const i of entries){
     assert.deepEqual(lobeViews(list,list[i]),entries)
     const steps=detailScript({study:'pulmonary',focus:i})
     assert.deepEqual(new Set(steps.map(s=>+s.id.split('.')[1])),new Set(entries))
     assert.equal(list.filter(p=>sameLungView(list[i],p)).length,i>=22?5:22)
   }
 }
})
test('肺叶单镜完整保留侧别和出处，旧站只打开同侧估算轮廓，禁止虚构左肺中叶',()=>{
 const parts=studyPieces('pulmonary')
 for(const [i,p] of parts.entries())if(p.lobe){
   const query='用一分钟讲解'+p.label
   const plan=lecturePlan(query)
   assert.equal(plan[0].id,'pulmonary.'+i)
   for(const step of plan.slice(0,2)){
     const refs=shotEvidence(step)
     for(const url of [lungSource.url,zaLicense,zaUrl])assert(refs.some(r=>r.url===url))
     const shot=describeShare({kind:'projection',plan:{steps:[step],index:0,t:.7}})
     for(const hash of [shot.hash,'#scene/1/study/pulmonary/L/'+i+'/'+Number(step.kind==='solo')]){
       const out=shareTarget(hash,receiverPolicy('','legacy'))
       assert.match(out.caption,/仅打开.*估算轮廓/)
       assert.equal(parseScene(new URL(out.url).hash).focus,p.label[0]==='右'?20:21)
       assert.match(shareTarget(hash,receiverPolicy('','exact')).caption,/3\.8/)
       assert(usesZa(cardCopy(hash)))
     }
   }
 }
 for(const word of ['左中叶','左肺中叶','左肺中叶气道','右肺中叶静脉以外'])assert.equal(detailTarget(word),undefined)
 for(const q of ['右肺分叶','左肺分叶']){
   const steps=lecturePlan('讲解'+q)
   assert.equal(new Set(steps.map(s=>s.id)).size,q[0]==='右'?3:2)
   assert(steps.every(s=>parts[+s.id.split('.')[1]].label.startsWith(q[0])))
 }
 assert(!usesZa(cardCopy('#scene/1/study/pulmonary/L/20/0')))
 assert.equal(parseScene('#scene/1/study/pulmonary/L/27/0'),null)
})
