import assert from 'node:assert/strict'
import test from 'node:test'
import {relationCard,cardPath} from '../src/relationCard.js'
import {pathReading} from '../src/relationLanguage.js'
import {publicPart} from '../src/publicScene.js'

test('两点动态卡从原图还原三语侧别、序号、来源和真实箭头',()=>{
 for(const [root,end,a,b] of [['LU7','LU8','Right','Right'],['LU8','LU7','Right','Right'],['LI19','LI20','Right','Left'],['LI20','LI19','Right','Left'],['GV1','GV2','Midline','Midline']]){
   const hash='#scene/1/'+publicPart({kind:'network',root,end,side:'R',mode:'2d'})
   const html=relationCard(hash,'en',undefined,()=>null)
   const path=cardPath(hash)
   const labels=path.edges.map(e=>pathReading(path,e,'R','en').a)
   assert.deepEqual(labels,[a+' · '+root,b+' · '+end])
   assert(html.includes(labels.join('  /  '))&&html.includes('4.4'))
   assert(html.includes(hash)&&html.includes('空间距离'))
   for(const [i,edge] of path.edges.entries()){
     for(const lang of ['zh-CN','zh-Hant','en']){
       const item=pathReading(path,edge,'R',lang)
       assert(item.a.includes([root,end][i]))
       for(const word of [item.a,item.b,item.id,item.locator,item.url])assert(html.includes(word),word)
     }
   }
 }
})
