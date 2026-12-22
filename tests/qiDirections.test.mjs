import {readPublicInput} from '../src/deckLink.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {directions,qiSource,qiStage,qiLegend} from '../src/qiDirections.js'
import {cycle,configureSymbol} from '../src/theory.js'
import {parseScene} from '../src/shareLink.js'
import {shareTarget,receiverPolicy} from '../src/shareTarget.js'
import {findEntries} from '../src/atlasIndex.js'
import {knowledge,evidenceCopy} from '../src/knowledgeCard.js'
import {sceneBasis} from '../src/reviewPanel.js'
import {sceneLinks,sceneCatalog} from '../src/inspection.js'

test('气机方向与文字相符，内外对称，手动逐格不依赖气血或五行动画',()=>{
 const state={}
 configureSymbol(state,'qi',true)
 assert.equal(state.moving,false)
 assert.equal(directions.map(d=>d.name).join(''),'升降出入')
 for(const [i,d] of directions.entries()){
   for(const step of [i/4,i/4+.2499,i/4+1]){
     assert.equal(qiStage(step).index,i)
     const {yin,qi,ring}=cycle('qi',step)
     assert(!yin&&!qi&&!ring)
   }
   assert.equal(d.arrows.length,i<2?1:2)
   for(const [[x,y],[u,v]] of d.arrows){
     if(i<2){assert.equal(x,u);assert.equal(v>y,i===0)}
     else{assert.equal(y,v);assert.equal(Math.abs(u)>Math.abs(x),i===2);assert(x*u>0)}
   }
   assert(qiLegend(i/4).includes('data-qi-index="'+i+'" aria-pressed="true"'))
 }
})
test('独立图例可检索、可复核，完整场景标识版本，旧版仅看宣发，图卡注明传统理论',()=>{
 for(const query of ['气机图例','氣機','气机','升降出入'])assert.equal(findEntries(query).matches[0].key,'qi')
 const hash='#scene/1/image/qi',scene=parseScene(hash)
 assert.equal(scene.symbol,'qi')
 const legacy=shareTarget(hash,receiverPolicy('','legacy'))
 assert.equal(new URL(legacy.url).hash,'#scene/1/lesson/spread')
 assert.equal(legacy.original,hash)
 assert.match(legacy.caption,/宣发/)
 const exact=shareTarget(hash,receiverPolicy('','exact'))
 assert.match(exact.caption,/3\.8/)
 assert.equal(new URL(exact.url).hash,hash)
 const source=evidenceCopy(scene,knowledge(scene))
 assert.equal(source.review,'symbol/qi')
 assert.equal(source.source[1],qiSource.url)
 assert.match(source.note,/不代表真实气流/)
 assert.equal(sceneLinks(source.review,sceneCatalog()).length,1)
 assert(sceneBasis({action:'all',symbol:'qi'}).sources.includes(qiSource))
})

test('九条旧课程编号及完整链接仍能打开，非法定格不能降级为课程',()=>{
 for(const id of ['inner','branch','cough','sink','spread','reverse','asthma','reflux','cold']){
   const hash='#scene/1/lesson/'+id
   for(const input of [hash,'https://example.org/'+hash]){
     const scene=readPublicInput(input)
     assert.equal(scene?.kind,'lesson',id)
     assert.equal(scene.id,id)
   }
 }
 for(const path of ['1/','1/cage/0/unknown','2/cage/0/in','spread/extra','unknown']){
   assert.equal(readPublicInput('#scene/1/lesson/'+path),null)
 }
})
