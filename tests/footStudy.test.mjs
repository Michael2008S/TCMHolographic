import {strict as assert} from 'node:assert'
import test from 'node:test'
import {detailTarget} from '../src/detailShots.js'
import {lecturePlan} from '../src/lecture.js'
import {parseScene} from '../src/shareLink.js'
import {receiverPolicy,shareTarget} from '../src/shareTarget.js'
import {revisit} from '../src/revisit.js'
import {studyPieces} from '../src/detailAtlas.js'
import {detailMark} from '../src/detailProgress.js'
test('足踝与手腕口语区分，讲解和切换保留侧别',()=>{
 for(const [query,focus] of [['右足舟骨',2],['右脚的舟骨',2],['右侧的脚后跟',1],['右大脚趾',12],['右脚第五趾',23],['右腓骨',41],['右脚第三跖骨',9]]){
   assert.deepEqual(detailTarget(query),{study:'ankle',focus,side:'R'},query)
 }
 for(const name of ['右手跟骨','右脚手舟骨','右脚桡骨','右手足舟骨','拇趾中节趾骨'])assert(!detailTarget(name),name)
 assert.equal(detailTarget('左手舟骨').study,'wrist')
 const list=lecturePlan('用一分钟讲解左距骨和右距骨')
 assert.equal(list.map(v=>v.side).join(''),'LLLRRR')
 assert.deepEqual(list.map(v=>v.id).filter(id=>id==='ankle.0').length,4)
})
test('足踝全目录，公开分享、旧版足部回退、明日换侧均使用同一条目',()=>{
 const now=new Date(2026,11,20)
 for(const side of ['L','R'])for(const [focus,piece] of studyPieces('ankle',side).entries()){
   const hash='#scene/1/study/ankle/'+side+'/'+focus+'/1'
   const link=shareTarget(hash)
   assert.match(link.caption,/4\.0/)
   assert.equal(new URL(link.url).hash,hash)
   for(const mode of ['v38','legacy']){
     const backup=shareTarget(hash,receiverPolicy('',mode))
     const scene=parseScene(new URL(backup.url).hash)
     assert.deepEqual(scene.ids,[piece.id==='sole'?'sole':'feet'])
     assert.equal(scene.side,side)
     assert.equal(scene.closeup,'foot')
   }
   const scene={kind:'anatomy',anatomy:{plate:{study:'ankle',focus,solo:focus},closeSide:side}}
   assert.equal(detailMark(scene).component.key,'ankle.'+side+'.'+focus)
   const entry=revisit({saved:[{at:+now-1,scene}],recent:[]},now,false)
   assert.deepEqual(entry.alternatives[0].scene,{kind:'study',id:'ankle',focus,side:side==='R'?'L':'R',solo:true})
 }
 for(const extra of ['R/42/1','M/0/0','L/1/2','R/1/1~hold.inhale'])assert(!parseScene('#scene/1/study/ankle/'+extra))
})

test('腕部与足部的同名词保留原有手腕指向，显式足趾提问取足部',()=>{
 for(const [side,prefix] of [['L','左'],['R','右']]){
   for(const name of ['拇短伸肌','手拇短伸肌','手腕拇短伸肌'])assert.deepEqual(detailTarget(prefix+name),{study:'wrist',focus:29,side})
   for(const name of ['足拇短伸肌','脚的拇短伸肌','拇趾短伸肌','足踝拇短伸肌'])assert.deepEqual(detailTarget(prefix+name),{study:'ankle',focus:27,side})
 }
 const names=new Set(studyPieces('wrist').map(p=>p.label))
 assert(!studyPieces('ankle').some(p=>names.has(p.label)))
})
