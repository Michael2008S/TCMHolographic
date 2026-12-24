import {preview} from './preview.mjs'
import {once} from 'node:events'
import {readFile,writeFile} from 'node:fs/promises'
import {serve} from '../tools/pwa-server.mjs'
import assert from 'node:assert/strict'
import {grades} from '../src/deviceCheck.js'
import {readingsFile} from '../tools/field-measures.mjs'

const input=process.argv.slice(2).find(s=>s.startsWith('http://127.0.0.1:'))
const server=input?null:serve(new URL('../release/pwa/',import.meta.url),0)
if(server)await once(server,'listening')
const url=input||'http://127.0.0.1:'+server.address().port+'/'
try{
 await preview(async({p,tap,shot,wait})=>{
   const read=async()=>{
     const request=p.waitForEvent('download')
     await tap('#exportDevice')
     return JSON.parse(await readFile(await (await request).path(),'utf8'))
   }
   const open=async()=>{
     await tap('#layerBtn')
     await tap('#deviceCheck > summary')
   }
   await open()
   const first=await read()
   assert.ok(await p.isDisabled('#fieldReport'))
   await tap('#deviceCheck details summary')
   await p.selectOption('#deviceCheck details > select','Android')
   const exported=p.waitForEvent('download')
   await tap('#fieldReport')
   const form=JSON.parse(await readFile(await (await exported).path(),'utf8'))
   assert.ok(Object.values(form.cases).every(v=>v==='untested'))
   assert.equal(form.build,first.build)
   await tap('#deviceCheck details summary')
   assert(first.times[0]>0)
   assert.equal(first.times[1],null)
   await tap('#runDevice')
   assert.match(await p.innerText('#deviceCheck [role=status]'),/手动画质/)
   await tap('#layerBtn')
   await tap('#beginWalk')
   await tap('#walkAdvance')
   await p.waitForFunction(()=>document.getElementById('walkPanel').dataset.step==='2')
   await wait(1650)
   await tap('#walkExit')
   await p.waitForFunction(()=>document.querySelector('#cacheState')?.dataset.readyAfter,null,{timeout:140000})
   await open()
   const original=await read()
   assert.equal(original.format,'guanluo-draws/1')
   assert(original.times.every(n=>Number.isInteger(n)&&n>0),JSON.stringify(original))
   assert(original.times[1]>original.times[0])
   assert.deepEqual(original.rates,[null,null,null,null])
   assert.equal(original.build,await p.getAttribute('[name=guanluo-build]','content'))
   await p.selectOption('#renderMode','eco')
   await tap('#runDevice')
   const status='#deviceCheck [role=status]'
   await p.getByText(/还剩 .*秒，请勿切换/).waitFor()
   assert(await p.isDisabled('#exportDevice'))
   await tap('#runDevice')
   assert.match(await p.innerText(status),/未写入/)
   await tap('#runDevice')
   await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')))
   assert.match(await p.innerText(status),/中止/)
   await tap('#runDevice')
   await p.selectOption('#renderMode','smooth')
   assert.match(await p.innerText(status),/中止/)
   assert.deepEqual(await read(),original)
   const results=[]
   for(const grade of process.argv.includes('--all')?grades:['eco']){
     await p.selectOption('#renderMode',grade)
     await wait(850)
     const start=Date.now()
     await tap('#runDevice')
     await p.waitForFunction(()=>/完成|停止|手动画质/.test(document.querySelector('#deviceCheck [role=status]').textContent),null,{timeout:46000})
     const summary=await p.innerText(status)
     console.log(grade,summary)
     assert.match(summary,/完成/)
     assert(Date.now()-start>=29900)
     const record=await read()
     const fps=record.rates[grades.indexOf(grade)]
     assert(Number.isInteger(fps)&&fps>0&&fps<=70)
     assert.equal(readingsFile(record,original.version,original.build)[grade],fps)
     assert.deepEqual(record.times,original.times)
     assert.deepEqual(Object.keys(record),['format','version','build','times','rates'])
     results.push({grade,summary,fps})
   }
   await writeFile('.work/next/device-check-simulated.json',JSON.stringify({browser:'Chrome mobile emulation only',build:original.build,measurements:results},null,2))
   await shot('device-simulated')
   await tap('#deviceCheck details summary')
   assert.equal(await p.inputValue('#fieldPlatform'),'Android')
   await p.selectOption('#fieldPlatform','iPhone')
   assert.deepEqual((await read()).rates,[null,null,null,null])
   await tap('#deviceCheck details summary')
   assert.ok(await p.isDisabled('#clearDevice'))
   assert.deepEqual(await read(),original)
   assert(await p.evaluate(()=>document.getElementById('layers').scrollWidth<=document.getElementById('layers').clientWidth+1))
 },{url,viewport:{width:375,height:707}})
}finally{server?.close();server?.closeAllConnections()}
