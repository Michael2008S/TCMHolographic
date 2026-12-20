import {test} from 'node:test'
import assert from 'node:assert/strict'
import {storySheet} from '../src/storySheet.js'
import {storySteps} from '../src/extensionPacks.js'
import {displayShot} from '../src/storyboard.js'
import {shotReviewKey,shotEvidence} from '../src/shotEvidence.js'
import samples from '../data/addon-samples.json' with {type:'json'}

const draft=structuredClone(samples.find(p=>p.kind==='story'))
draft.data.scenes=['frame:cardiac.4.eject','frame:pulmonary.25.inhale','solo:ankle.1:R','chain:G31','point:LU7:R','frame:qi.in'].map(key=>({key,seconds:10}))
draft.data.scenes[0].note='保留原文和简体字'
draft.author='Creator 作品 1'
test('三语讲义保持六镜、原文、署名、分发许可、限制、来源与兼容目标',()=>{
 const before=JSON.stringify(draft)
 for(const lang of ['zh-CN','zh-Hant','en']){
   const html=storySheet(draft,lang)
   assert(html.includes('<html lang="'+lang+'">'))
   assert.equal(html.match(/<article>/g).length,6)
   assert(!/<script|<img|<iframe|javascript:/i.test(html))
   for(const s of storySteps(draft)){
     const spot=shotReviewKey(s)
     assert(html.includes(spot),spot)
     for(const locale of new Set([lang,'zh-CN'])){
       const copy=displayShot(s,locale)
       for(const text of [copy.title,copy.note,...copy.cues.map(c=>c[1])])assert(html.includes(text.replaceAll('&','&amp;').replaceAll('"','&quot;')),text)
     }
     for(const r of shotEvidence(s))assert(html.includes(r.label.replaceAll('&','&amp;').replaceAll('"','&quot;')),spot)
   }
   assert(html.includes('CC BY-SA 4.0'))
   assert(html.includes('BodyParts3D'))
   assert(html.includes('保留原文和简体字'))
   assert(html.includes('Creator 作品 1'))
   assert(html.includes('#scene/1/shot/frame/cardiac.4.eject/auto/0'))
   assert(html.includes('#scene/1/study/cardiac/L/4/0'))
   assert(html.includes('#scene/1/parts/feet/foot/R/-'))
   if(lang==='en')assert.match(html,/3\.8 fallback · graph only/)
   assert.equal(html.match(/<blockquote/g)?.length||0,lang==='zh-CN'?0:6)
 }
 assert.equal(before,JSON.stringify(draft))
 assert.equal(storySheet(draft,'xx"><script>'),storySheet(draft))
})
