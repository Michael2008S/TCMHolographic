import test from 'node:test'
import assert from 'node:assert/strict'
import {trialScope} from '../src/trialPath.js'
import {courseCandidates} from '../tools/course-candidates.mjs'
import {describeShare,parseScene} from '../src/shareLink.js'
import {creatorSequence} from '../src/pathSequence.js'
import {readingLanguages} from '../src/relationLanguage.js'
import {validatePack,storySteps} from '../src/extensionPacks.js'

test('试读作品按三语和原方向重建，保留中间编号、待审提示和六镜头，不能由普通地址生成',()=>{
 let count=0
 for(const c of courseCandidates){
   const resolve=trialScope({kind:'course',stage:'consider',hash:c.hash,feedback:'PRIVATE'})
   const s=parseScene(c.hash)
   for(const [root,end] of [[s.root,s.end],[s.end,s.root]])for(const side of ['L','R']){
     const hash=describeShare({kind:'network',mode:'2d',side,root,end}).hash
     const path=resolve(root,end)
     assert(!creatorSequence(hash))
     for(const [lang] of readingLanguages){
       const q=creatorSequence(hash,lang,resolve)
       assert(q.label&&q.notice.includes(q.label)&&q.source.includes(q.label))
       assert(!JSON.stringify(q).includes('PRIVATE'))
       assert.deepEqual(q.ids,path.edges.map(e=>e.id))
       assert(q.source.includes(q.ids.join(' · '))&&q.source.includes(path.middle.join(' / ')))
       const pack=validatePack({format:'guanluo-pack',api:1,requires:'3.0',kind:'story',id:'local-test',version:'1.0.0',
         title:q.title,author:'本机作者',license:'CC-BY-4.0',source:q.source,data:{scenes:q.scenes}})
       assert.deepEqual(storySteps(pack),q.steps)
       assert.equal(q.steps.length,6)
       count++
     }
   }
 }
 assert.equal(count,7800)
})
