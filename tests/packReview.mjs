import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {checkReport} from '../src/packReview.js'
import {packageKey} from '../src/extensionPacks.js'
import samples from '../data/addon-samples.json' with {type:'json'}

await preview(async({p,tap,shot})=>{
 await tap('#openCreator')
 await tap('#goExtensions')
 const sent=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))sent.push(r.url())})
 for(const sample of samples){
   await tap('[data-sample="'+sample.kind+'"]')
   const el=p.locator('#packInspect')
   assert.match(await el.innerText(),/生效范围/)
   await el.locator('.packChecks summary').click()
   await el.locator('[data-check=origin]').selectOption('checked')
   await el.locator('[data-check=rights]').selectOption('issue')
   assert.match(await el.locator('.packChecks small').innerText(),/已核对 1 .*有疑问 1/)
   if(sample.kind==='model')await shot('pack-checks')
   const file=p.waitForEvent('download')
   await el.locator('[data-pack-action=report]').click()
   const report=JSON.parse(await readFile(await (await file).path(),'utf8'))
   assert.deepEqual(await checkReport(sample,report),['rights','privacy','content'])
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),packageKey),null)
 }
 await tap('#installPack')
 await tap('#packList .packChecks summary')
 assert.match(await p.innerText('#packList .packChecks small'),/已核对 0/)
 assert.match(await p.innerText('#packList'),/待独立复核/)
 assert.deepEqual(sent,[])
},{viewport:{width:320,height:568}})
