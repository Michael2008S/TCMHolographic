import test from 'node:test'
import assert from 'node:assert/strict'
import {frameGroups,framePose,selectedFrame} from '../src/teachingFrames.js'
import {describeShare,parseScene,readSharedText,publicAtlas} from '../src/shareLink.js'
import {shareTarget,receiverPolicy} from '../src/shareTarget.js'
import {cardCopy} from '../src/mediaCard.js'
import {rhythm} from '../src/rhythm.js'
import {valvePhase} from '../src/valveCycle.js'

test('九个定格逐一往返，3.8 保留部件，3.3 回到旧目录，不传用户输入与时钟',()=>{
 const urls=new Set()
 for(const [group,frames] of Object.entries(frameGroups)){
   for(const f of frames){
     const plate={study:group==='air'?'pulmonary':'cardiac',focus:group==='air'?25:4,solo:group==='air'?-1:4}
     const s=group==='qi'?{kind:'image',symbol:'qi',layers:{xray:{symbol:'qi',phase:f.phase,moving:false}}}:
       {kind:'anatomy',anatomy:{plate,closeSide:'L'},pose:framePose({rate:.5},f)}
     if(group==='heart')assert.equal(valvePhase(rhythm(f.time).cardiac).label,f.label)
     const frame=selectedFrame(s).id
     const {hash,label}=describeShare({...s,frame,text:'PRIVATE',token:'PRIVATE'})
     assert(!hash.includes('PRIVATE'))
     assert(hash.endsWith('~hold.'+f.id))
     assert(label.endsWith('定格'+f.label))
     const exact=shareTarget(hash)
     assert.equal(readSharedText(exact.url).frame,f.id)
     assert.equal(exact.url,publicAtlas+hash)
     const copy=cardCopy(hash)
     assert(copy.label.endsWith(f.label))
     assert(copy.detail.includes(f.label))
     assert.equal(copy.source[1],f.source.url)
     assert(copy.refs.some(r=>r.url===f.source.url))
     urls.add(exact.url)
     for(const choice of ['v38','legacy']){
       const c=shareTarget(hash,receiverPolicy('',choice))
       assert.equal(c.original,hash)
       assert(c.withoutFrame&&c.reduced)
       assert(!c.url.includes('~'))
       assert(readSharedText(c.url))
       if(choice==='v38')assert.equal(c.url,publicAtlas+hash.split('~')[0])
     }
   }
 }
 assert.equal(urls.size,9)
})
test('非法相位、跨场景动作、不显示节律的独立部件及混合图层均拒绝',()=>{
 for(const part of ['image/qi~hold.inhale','image/qi~hold.out~mix.auto','image/qi~hold.toString','image/duality~hold.out',
   'study/wrist/R/54/1~hold.fill','study/cardiac/L/0/1~hold.fill','study/cardiac/L/4/1~hold.inhale',
   'study/pulmonary/L/25/0~hold.-4','home~hold.exhale','hour/0~hold.','route/LU/-/R~hold.in']){
   assert.equal(parseScene('#scene/1/'+part),null,part)
 }
 const s={kind:'study',id:'cardiac',focus:4,side:'L',solo:true}
 assert.equal(selectedFrame({...s,pose:{...framePose({},frameGroups.heart[0]),paused:false}}),undefined)
 assert.equal(selectedFrame({...s,pose:{time:.58,beating:false}}),undefined)
})
