import test from 'node:test'
import assert from 'node:assert/strict'
import {creatorClip,creatorChoice} from '../src/creatorClip.js'
import {seriesSteps,publicStep} from '../src/wristShot.js'
import {describeShare,parseScene} from '../src/shareLink.js'
import {receiverPolicy,shareTarget} from '../src/shareTarget.js'
import {checkedLocalPlan,shotKey} from '../src/shotOptions.js'
import {shotMinimum} from '../src/packCatalog.js'
import {seriesShots} from '../src/seriesCard.js'
import {cardCopy} from '../src/mediaCard.js'
import {fromStep,storySteps} from '../src/extensionPacks.js'
import {displayShot} from '../src/storyboard.js'
import {shotEvidence,shotReviewKey} from '../src/shotEvidence.js'
import {themes} from '../src/themes.js'

test('左右腕与默认侧只保留公开手骨，分镜、草稿、分享、卡片和旧接收端保持一致',()=>{
 for(const side of ['L','R',undefined]){
   const plain={kind:'fork',id:'LU',...(side?{side}:{})}
   const enriched=publicStep(plain,['lungs','hands'])
   const key=shotKey(enriched)
   assert.equal(key,'fork:LU.hands'+(side?':'+side:''))
   assert.equal(shotMinimum(key),'4.1')
   const steps=checkedLocalPlan([key],[{index:0,seconds:8}])
   assert.deepEqual(steps,[{...plain,hands:true,seconds:8}])
   assert.deepEqual(storySteps({data:{scenes:steps.map(fromStep)}}),steps)
   assert.equal(shotReviewKey(enriched),'shot/fork/LU.hands')
   assert.match(displayShot(enriched,'en').title,/Hand bones/)
   assert(shotEvidence(enriched).some(r=>r.key==='reading/LU-fork'))
   const plan={steps:[plain],index:0,t:.84,extra:['hands','lungs']}
   const {hash}=describeShare({kind:'projection',plan})
   assert.equal(hash,'#scene/1/shot/fork/LU.hands/'+(side||'auto')+'/840')
   assert.deepEqual(creatorClip(hash),steps[0])
   assert.equal(shotKey(creatorChoice(hash,'zh-CN',false).clip),shotKey(plain))
   const target=choice=>shareTarget(hash,receiverPolicy('',choice))
   const full=target('exact'),old=target('v40')
   assert(full.hasV40&&full.url.endsWith(hash))
   assert(old.reduced&&old.original===hash)
   const dest=parseScene(new URL(old.url).hash)
   assert.equal(dest.t,.84)
   if(side==='R'){
     assert.equal(dest.steps[0].side,side)
     assert(!dest.steps[0].hands)
     assert.match(old.caption,/右侧.*省略手骨/)
   }else{
     assert.equal(dest.kind,'show')
     assert.deepEqual(dest.extra,['hands'])
     assert.match(old.caption,/左腕.*保留手骨/)
   }
   assert.match(target('legacy').caption,/省略.*手骨/)
   const pair=seriesShots([{...steps[0],memo:'私人语句'},{kind:'frame',id:'cardiac.4.eject.solo'}])
   assert.equal(pair[0].hash,hash)
   assert.equal(pair[0].copy.review,'shot/fork/LU.hands')
   assert.equal(pair[1].copy.review,'shot/frame/cardiac.4.eject.solo')
   assert(!JSON.stringify(pair).includes('私人语句'))
 }
})
test('漫游中的临时叠加只作用于当前腕后镜头，未知层、正中侧和其他镜头不能自造预设',()=>{
 const plan={steps:themes.find(t=>t.id==='lung-two-fingers').steps,index:2,t:.84,extra:['hands','lungs']}
 const {hash}=describeShare({kind:'projection',plan})
 assert.equal(hash,'#scene/1/show/lung-two-fingers/2/840/hands,lungs')
 const choice=creatorChoice(hash)
 assert.match(choice.notice,/保留手骨.*省略额外图层/)
 assert.equal(shotKey(choice.clip),'fork:LU.hands')
 assert.equal(cardCopy(hash).review,'shot/fork/LU.hands')
 assert.match(creatorChoice(hash,'en',false).notice,/hand bones overlay will be omitted/)
 const steps=seriesSteps(plan,plan.extra)
 assert(steps[2].hands&&!steps[0].hands&&!steps[1].hands&&!plan.steps[2].hands)
 assert.deepEqual(seriesSteps({...plan,index:0},plan.extra),plan.steps)
 assert.equal(creatorClip(hash.replace('hands,lungs','lungs')).hands,undefined)
 for(const fake of ['fork/LU.hands/M','fork/LU.hands.hands/L','fork/LU.lungs/R','fork/LI.hands/R','point/LU7.hands/R','route/LU.hands/L'])assert(!parseScene('#scene/1/shot/'+fake+'/840'))
})
