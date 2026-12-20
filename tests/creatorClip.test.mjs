import test from 'node:test'
import {components} from '../src/detailProgress.js'
import {frameGroup,frameGroups} from '../src/teachingFrames.js'
import assert from 'node:assert/strict'
import {creatorClip,creatorChoice} from '../src/creatorClip.js'
import {fromStep,storySteps} from '../src/extensionPacks.js'
import {catalogRows} from './compatCatalog.mjs'
import * as shots from '../src/shotOptions.js'
import * as links from '../src/shareLink.js'
import {frameShots} from '../src/frameShots.js'

test('从公开编号重建全部目录分镜，不带私人编排和进度',()=>{
 for(const {key,hash} of catalogRows(shots,links,.843)){
   const step=creatorClip(hash)
   assert.equal(shots.shotKey(step),key)
   assert.deepEqual(storySteps({data:{scenes:[fromStep(step)]}}),[step])
   assert.equal(step.seconds,8)
   assert(Object.keys(step).every(k=>['kind','id','side','view','axis','seconds','hands'].includes(k)))
 }
 for(const shot of frameShots){
   const [id,focus,frame]=shot.id.split('.')
   const token=id==='qi'?'image/qi~hold.'+focus:'study/'+id+'/L/'+focus+'/0~hold.'+frame
   assert.equal(creatorClip('#scene/1/'+token)?.id,shot.id)
 }
})
test('仅将有对应分镜的公开场景带入创作，方向和侧别由目录校验',()=>{
 const read=s=>creatorClip('#scene/1/'+s)
 for(const [token,key] of [['study/ankle/R/1/1','solo:ankle.1:R'],['route/LU/LU7/R','point:LU7:R'],['route/LU/-/L','route:LU:L'],['season/0/1','topic:season.0.1'],['study/cardiac/L/4/0','detail:cardiac.4']])assert.equal(shots.shotKey(read(token)),key)
 assert.equal(read('parts/lungs/-/L/x42').axis,'x')
 assert.equal(read('shot/organ/lungs/rear/600').view,'rear')
 for(const bad of ['home','observe/noon','study/wrist/R/34/2','image/qi','study/cardiac/L/4/1~hold.inhale','parts/feet/foot/R/-','parts/heart,lungs/-/L/-','shot/frame/qi.in/auto/0?note=private'])assert.equal(read(bad),null,bad)
 assert.equal(creatorClip({hash:'#scene/1/image/qi~hold.in'}),null)
})

test('所有允许的部件定格均有创作选择，未收录的动作只有用户明确选择才按原观察方式带入结构',()=>{
 let n=0,missing=0
 for(const {scene:r} of components.values())for(const solo of [false,true]){
   const group=frameGroup({...r,solo})
   for(const f of frameGroups[group]||[]){
     const hash=['#scene/1/study',r.id,r.side,r.focus,+solo].join('/')+'~hold.'+f.id
     const choice=creatorChoice(hash)
     n++
     if(choice.structureOnly){
       missing++
       assert.equal(creatorClip(hash),null)
       assert.equal(choice.clip.kind,solo?'solo':'detail')
       assert.equal(choice.clip.id,r.id+'.'+r.focus)
       assert(choice.notice.includes(f.label))
       assert.match(choice.action,/仅用结构/)
       assert.match(creatorChoice(hash,'en').notice,/phase/)
     }else{
       assert.equal(choice.clip.id,[r.id,r.focus,f.id].join('.')+(solo?'.solo':''))
       assert.deepEqual(choice.clip,creatorClip(hash))
     }
   }
 }
 assert.deepEqual([n,missing],[319,271])
 for(const invalid of ['study/cage/L/0/0~hold.eject','study/cardiac/L/4/1~hold.fake','study/ankle/R/1/1~hold.inhale','study/wrist/R/34/2','home','observe/noon','study/cage/L/0/0~hold.inhale~memo','study/cage/L/0/0~hold.inhale?query=abc'])assert.equal(creatorChoice('#scene/1/'+invalid),null,invalid)
 assert.match(creatorChoice('#scene/1/show/lung-two-fingers/2/840/hands').notice,/手骨/)
 assert.match(creatorChoice('#scene/1/study/cardiac/L/4/1~hold.eject').notice,/保留当前定格和单独观察/)
})
