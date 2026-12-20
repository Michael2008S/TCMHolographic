import test from 'node:test'
import assert from 'node:assert/strict'
import {muscleFamilies,stepPart} from '../src/handMuscles.js'
import {makeStudy,studies} from '../src/detailAtlas.js'
import {sceneIntent,sceneReply} from '../src/sceneContext.js'
import {lecturePlan} from '../src/lecture.js'
import {describeShare,parseScene} from '../src/shareLink.js'
import {receiverPolicy,shareTarget} from '../src/shareTarget.js'
import {cleanVisit,describe} from '../src/visits.js'
import {cardCopy} from '../src/mediaCard.js'
import {usesZa} from '../src/zaParts.js'

const scene=plate=>({kind:'anatomy',anatomy:{plate,selected:studies.wrist.ids,closeup:'',closeSide:'R',slice:null,mix:false},
 camera:{eye:[0,0,3],target:[0,0,0],zoom:2},pose:{time:1,rate:1,breathing:false,beating:false},
 layers:{labels:true,bones:true,stomach:false,particles:false,organs:true,skin:1,opacity:.24}})
test('肌群分组覆盖全部 30 项，换侧和讲解选取同组部件，不覆盖鱼际穴',()=>{
 const seen=new Set()
 for(const [name,positions] of muscleFamilies){
   const q='右手'+name
   const action=sceneReply(sceneIntent('看看'+q),{}).action
   assert.equal(action.family,true)
   assert.equal(action.side,'R')
   assert.equal(action.focus,positions[0])
   const plan=lecturePlan('用一分钟讲解'+q)
   assert(plan.length>=4&&plan.every(s=>s.side==='R'&&positions.includes(+s.id.split('.')[1])))
   for(const [i,focus] of positions.entries()){
     assert(!seen.has(focus));seen.add(focus)
     const p=makeStudy('wrist','R',focus,-1,true)
     assert.equal(p.pieces[focus].family,name)
     assert.equal(stepPart(p,1),positions[(i+1)%positions.length])
     assert.equal(stepPart(p,-1),positions[(i+positions.length-1)%positions.length])
     const view=cleanVisit(scene(p))
     assert.equal(view.anatomy.plate.family,true)
     assert.equal(describe(view,{})[2],name)
     const {hash}=describeShare(view)
     assert.equal(hash,'#scene/1/study/wrist/R/'+focus+'/2')
     assert.equal(parseScene(hash).family,true)
     assert.match(shareTarget(hash,receiverPolicy('','exact')).caption,/3\.8/)
     assert.match(shareTarget(hash,receiverPolicy('','legacy')).url,/parts\/hands\/hand\/R\/-$/)
     assert(!usesZa(cardCopy(hash)))
   }
 }
 assert.equal(seen.size,30)
 assert.equal(lecturePlan('用一分钟讲解鱼际')[0].id,'LU10')
})
test('单看、普通骨骼和非腕部场景不能伪造肌群模式',()=>{
 const group=makeStudy('wrist','R',17,-1,true)
 for(const patch of [{focus:3},{focus:55},{solo:17},{family:'true'}])assert.throws(()=>cleanVisit(scene({...group,...patch})))
 for(const token of ['wrist/L/0/2','wrist/L/56/2','wrist/L/17/02','wrist/R/37/3','pulmonary/R/17/2','cardiac/L/1/2'])assert.equal(parseScene('#scene/1/study/'+token),null)
})
