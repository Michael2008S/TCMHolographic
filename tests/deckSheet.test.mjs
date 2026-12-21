import test from 'node:test'
import assert from 'node:assert/strict'
import {deckSheet} from '../src/deckSheet.js'
import {deckMode,publicDestination} from '../src/receiverPolicy.js'
import {allViews,deckHash,deckTargets} from '../src/deckLink.js'
import {publicAtlas} from '../src/shareLink.js'
const png='data:image/png;base64,AQID'
test('图文对照按原顺序导出静态页，带完整地址、模型来源及单幅兼容入口',()=>{
 for(const id of ['cardiac/L/4/1~hold.eject','wrist/R/54/1','pulmonary/L/25/0~hold.inhale','ankle/R/0/0','cage/L/0/0~hold.inhale']){
   const deck=allViews('#scene/1/study/'+id)
   deck.views.reverse()
   for(const lang of ['zh-CN','zh-Hant','en'])for(const mode of ['legacy','v38','holds','group','here']){
     const urls=[]
     const html=deckSheet(deck,deck.views.map(()=>png),mode,lang,url=>{urls.push(url);return png})
     assert.equal(urls.length,deck.views.length+1)
     const option=mode==='here'?deckMode(publicDestination()):mode
     assert.equal(urls.at(-1),deckTargets(deck,option)[0].url)
     if(option!=='group')assert(!html.includes('href="'+publicAtlas+deckHash(deck)+'"'))
     assert(urls.every(u=>u.startsWith(publicAtlas+'#scene/')))
     assert.equal(html.split('<article>').length-1,deck.views.length)
     assert.equal(html.split('class="photo"').length-1,deck.views.length)
     assert(!/<script|<iframe|onload=|file:|localStorage|javascript:/i.test(html))
     assert.match(html,/Content-Security-Policy/)
     assert.match(html,/BodyParts3D/)
     assert.equal(html.includes('Z-Anatomy'),/^(wrist|pulmonary)/.test(id))
     if(mode==='legacy'&&id.includes('hold')){
       assert.match(html,/无定格|無定格|no phase/)
       assert.match(html,/共用|same legacy link/)
     }
     if(lang==='en'){
       assert.doesNotMatch(html.replace(/<details>.*?<\/details>/gs,''),/[\u3400-\u9fff]/)
       if(id.startsWith('cardiac'))assert.match(html,/Both groups closed/)
     }
   }
   assert.throws(()=>deckSheet({...deck,private:1},[]))
   assert.throws(()=>deckSheet(deck,deck.views.map(()=>'https://example.org')))
   assert.throws(()=>deckSheet(deck,deck.views.map(()=>png),'here','zh-CN',()=>'data:image/png;base64,<script>'))
 }
})
