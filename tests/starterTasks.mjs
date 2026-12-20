import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {starterTasks} from '../src/contributionTasks.js'
import {packageKey} from '../src/extensionPacks.js'

for(const phone of [true,false])await preview(async({p,tap,shot})=>{
 const network=[]
 p.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url())})
 const files=[]
 async function checkDownloads(){
   for(const {pack} of starterTasks){
     const name=pack.id+'.json'
     const pending=p.waitForEvent('download')
     await tap('.starterTasks a[download="'+name+'"]')
     const file=await pending
     const buffer=await readFile(await file.path())
     assert.equal(file.suggestedFilename(),name)
     assert.deepEqual(JSON.parse(buffer),pack)
     files.push({name,mimeType:'application/json',buffer})
   }
 }
 await tap('#help')
 await tap('#practicePacks summary')
 await checkDownloads()
 assert(await p.locator('#manual').evaluate(el=>el.clientWidth+1>=el.scrollWidth))
 await p.locator('.starterTasks li:first-child').scrollIntoViewIfNeeded()
 await shot('starter-tasks-'+p.viewportSize().width)
 await tap('#practicePreview')
 for(const file of files){
   const pack=JSON.parse(file.buffer)
   await p.setInputFiles('#packFile',file)
   const entry=p.locator('#packInspect [data-pack="'+pack.id+'"]')
   await entry.waitFor()
   const label=await entry.textContent()
   assert(label.includes(pack.source))
   assert.match(label,/待独立复核/)
   assert.match(await p.innerText('#packStatus'),/尚未安装/)
   if(pack.kind==='story')assert.match(label,/右跟骨.*左跟骨/)
   if(pack.kind==='resource')assert.match(label,/frame:qi\.in/)
   if(pack.kind==='locale')assert.match(label,/我的收藏 → Favoritos/)
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),packageKey),null)
 }
 await p.goto(new URL('../release/site/progress.html',import.meta.url).href)
 await checkDownloads()
 assert.deepEqual(network,[])
},{phone,...phone?{viewport:{width:320,height:568}}:{}})
