import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {sources} from '../src/graph.js'

await preview(async({p,tap,ask,wait,shot})=>{
 const query='右侧列缺与鱼际'
 const ids=['G78','G81']
 const evidence=async scope=>{
   assert.deepEqual(await p.locator(scope+' [data-evidence]').evaluateAll(ps=>ps.map(el=>el.dataset.evidence)),ids)
   assert.deepEqual(await p.locator(scope+' a').evaluateAll(as=>as.map(a=>a.href)),ids.map(()=>sources.STD.url))
 }
 await tap('#startAsk')
 await ask(query)
 await evidence('#pocketAnswer .pathReview')
 await tap('#pocketClose')
 await tap('#findAtlas')
 await p.fill('#findInput','用25秒讲解'+query+'的关系')
 assert.match(await p.innerText('#findOption0'),/逐条查阅 G78、G81/)
 await tap('#findOption0')
 assert.match(await p.innerText('#netSources'),/G78.*G81/s)
 for(const id of ids){
   const row='#netList [data-relation="'+id+'"]'
   assert.match(await p.innerText(row),new RegExp(id))
   await tap('#netSources [data-source-id="'+id+'"]')
   assert.equal(await p.getAttribute('#netDetail article a','href'),sources.STD.url)
   assert.match(await p.innerText('#netDetail article'),new RegExp(id))
 }
 assert(!await p.isVisible('#netCourse'))
 await tap('#netClose')
 await tap('#openCreator')
 await p.fill('#workTitle','我原来的草稿')
 const before=await p.innerText('#workScenes')
 for(const q of [query,'右侧LU7 LU10','讲解'+query+'的关系']){
   await p.fill('#workPrompt',q);await tap('#workGenerate')
   await evidence('#workOptions')
   assert.equal(await p.innerText('#workScenes'),before)
   assert.match(await p.innerText('#workStatus'),/暂没有整段讲解/)
 }
 await wait(450);await shot('creator-source-only')
 await p.fill('#workPrompt','我的列缺和鱼际痛怎么治')
 await tap('#workGenerate')
 assert(!await p.isVisible('#workOptions'))
 await p.fill('#workPrompt',query);await tap('#workGenerate')
 await tap('#workOptions [data-locate="LU10"]')
 await tap('#shareScene')
 assert((await p.inputValue('#sceneURL')).endsWith('/route/LU/LU10/R'))
 await tap('#closeShare');await tap('#journeys');await tap('[data-journey=create]')
 assert.equal(await p.inputValue('#workTitle'),'我原来的草稿')
 assert.equal(await p.innerText('#workScenes'),before)
},{viewport:{width:390,height:735}})
