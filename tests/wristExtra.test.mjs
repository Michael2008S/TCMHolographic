import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {studyPieces,makeStudy} from '../src/detailAtlas.js'
import {detailTarget} from '../src/detailShots.js'
import {sceneIntent,sceneReply} from '../src/sceneContext.js'
import {shotEvidence} from '../src/shotEvidence.js'
import {lecturePlan} from '../src/lecture.js'
import {cardCopy} from '../src/mediaCard.js'
import {usesZa,zaUrl,zaLicense} from '../src/zaParts.js'
import {shareTarget,receiverPolicy} from '../src/shareTarget.js'
import {parseScene} from '../src/shareLink.js'
import {componentGeometry} from '../src/disassembly.js'
import wrist from '../data/za-wrist.json' with {type:'json'}

test('双腕分别取 18 个网格，全部顶点分侧、显示窗口与来源一致',()=>{
 const bytes=readFileSync('data/za-wrist.bin'),g=wrist.groups.wristExtra
 assert.equal(createHash('sha256').update(bytes).digest('hex'),wrist.sha256)
 assert.equal(wrist.licenseUrl,zaLicense)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(Float32Array.from(new Int16Array(bytes.buffer,bytes.byteOffset+g.offset,g.vertices*3),v=>v/32000),3))
 geo.setIndex(new T.BufferAttribute(new Uint32Array(bytes.buffer,bytes.byteOffset+g.facesOffset,g.indices),1))
 const ids=[]
 for(const side of ['L','R']){
   const list=studyPieces('wrist',side).filter(p=>p.id==='wristExtra')
   assert.deepEqual(list.map(p=>p.items.length),[3,6,1,1,1,1,1,1,1,1,1])
   const wristCenter=new T.Vector3(side==='R'?-.496:.496,.111,.022)
   for(const p of list){
     for(const item of p.items){
       assert.match(item.name,side==='R'?/^Right /:/^Left /)
       ids.push(item.source)
     }
     const local=componentGeometry(geo,p.items)
     assert.ok(local.boundingBox.distanceToPoint(wristCenter)<.04,p.label)
     assert.ok(side==='R'?local.boundingBox.max.x<-.30:local.boundingBox.min.x>.30)
   }
 }
 assert.equal(new Set(ids).size,36)
 assert.equal(ids.length,g.items.length)
})
test('神经和腕关节进入定位、讲解、资料与兼容分享，桡神经的可用范围限浅支',()=>{
 const {pieces}=makeStudy('wrist','L')
 for(const side of ['L','R'])for(let i=54;i<65;i++){
   const p=pieces[i],q=(side==='R'?'右':'左')+p.label
   const plan=lecturePlan('用一分钟讲解'+q)
   assert.equal(plan[0].id,'wrist.'+i,q)
   assert(plan.every(s=>s.side===side))
   for(const step of plan.slice(0,2)){
     const refs=shotEvidence(step)
     for(const url of [zaUrl,zaLicense,p.source.url])assert(refs.some(r=>r.url===url),q)
     const hash='#scene/1/study/wrist/'+side+'/'+i+'/'+Number(step.kind==='solo')
     assert(usesZa(cardCopy(hash)),q)
     assert.match(shareTarget(hash,receiverPolicy('','exact')).caption,/3\.8/)
     const legacy=shareTarget(hash,receiverPolicy('','legacy'))
     assert.equal(parseScene(new URL(legacy.url).hash).side,side)
     assert.match(legacy.caption,/仅打开/)
   }
 }
 assert.equal(detailTarget('左腕关节').focus,57)
 assert.equal(sceneReply(sceneIntent('看看右手桡神经'),{}).action.focus,56)
 assert.equal(pieces[56].label,'桡神经浅支')
 assert(!usesZa(cardCopy('#scene/1/study/wrist/L/1/1')))
 assert(usesZa(cardCopy('#scene/1/study/wrist/L/1/0')))
})
