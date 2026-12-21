import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {syntheticStudy,syntheticReview} from './trialFixture.mjs'

await preview(async({p,tap,wait,shot})=>{
 const open=async()=>{
   await tap('#openCreator')
   await tap('#trialPanel summary')
 }
 const data=syntheticStudy(await p.getAttribute('[name=guanluo-version]','content'),await p.getAttribute('[name=guanluo-build]','content'))
 const send=async value=>{
   await p.setInputFiles('#trialFile',{name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))})
   await p.waitForFunction(()=>!document.querySelector('#trialStatus').textContent.includes('正在核对'))
 }
 const eligible=()=>p.locator('#trialRows article[data-stage=consider]').count()
 await open()
 await send(data)
 assert.equal(await eligible(),0)
 assert.equal(await p.locator('#trialRows article[data-stage=observe]').count(),2)
 await send(await syntheticReview(data,rows=>rows[0].ios=2))
 assert.equal(await eligible(),0)
 assert.match(await p.innerText('#trialStatus'),/先处理设备问题/)
 assert.equal(await p.locator('#trialRows article[data-stage=repair]').count(),2)
 await send(await syntheticReview(data))
 assert.equal(await eligible(),2)
 await send({...data,build:'other'})
 assert.equal(await eligible(),0)
 assert.match(await p.innerText('#trialStatus'),/清空/)
 await send(await syntheticReview(data,rows=>rows.find(r=>r.key.startsWith('model:')).source=2))
 assert.equal(await eligible(),1)
 await wait(370);await shot('synthetic-review-panel')
 await tap('#trialRows [data-stage=consider] button:has-text("试编")')
 assert.match(await p.innerText('#deckEdit'),/胸骨柄 · 呼气末.*胸骨柄 · 吸气末/s)
 await tap('#close');await open()
 assert.equal(await eligible(),1)
 await tap('#trialClear')
 assert.equal(await p.locator('#trialRows article').count(),0)
 await send(await syntheticReview(data))
 await p.reload({timeout:100000})
 await p.waitForSelector('#loading[hidden]',{state:'attached'})
 await open()
 assert.equal(await p.locator('#trialRows article').count(),0)
 assert(!await p.evaluate(()=>/guanluo-field-review|guanluo-study|synthetic.json/.test(JSON.stringify(localStorage))))
},{viewport:{width:390,height:730}})
