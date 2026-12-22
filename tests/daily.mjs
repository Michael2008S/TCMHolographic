import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {preview} from './preview.mjs'

const setup=async p=>{
 await p.addInitScript(()=>{
   const Native=Date
   window.testDay=19
   // Change only local calendar reads, keeping recording timestamps monotonic.
   window.Date=class extends Native{
     constructor(...args){super(...(args.length?args:[2026,11,window.testDay,12]))}
   }
 })
}
for(const phone of [false,true])await preview(async({p,tap,wait,shot})=>{
 const key='guanluo.library.v1.'
 const get=k=>p.evaluate(k=>localStorage.getItem(k),key+k)
 const counts=()=>p.locator('[data-count]').allTextContents()
 const empty=['0 / 5','0 / 14','0 / 362','0 / 6']
 const map=async()=>{
   await tap('#journeys')
   await tap('[data-journey=trail]')
   await p.waitForSelector('#atlasProgress')
 }
 const fits=()=>p.evaluate(()=>{const d=document.querySelector('#dialog');return d.scrollWidth<=d.clientWidth+1})
 const find=async text=>{
   await tap('#findAtlas');await p.fill('#findInput',text);await tap('#findOption0')
   await wait(440)
 }
 const upload=async data=>{
   await p.setInputFiles('#backupFile',{name:'地图.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
   await wait(160)
 }
 const suffix=phone?'small':'desktop'
 const changeDay=async day=>p.evaluate(d=>{window.testDay=d;document.dispatchEvent(new Event('visibilitychange'))},day)
 p.on('dialog',d=>d.accept())
 const network=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())})
 await p.locator('#todayTopic').scrollIntoViewIfNeeded()
 await shot('today-'+suffix)
 assert.match(await p.innerText('#todayTopic'),/12 月 19 日/)
 const title=await p.innerText('#todayTopic strong')
 await changeDay(20)
 assert.notEqual(await p.innerText('#todayTopic strong'),title)
 await changeDay(19)
 assert.equal(await p.innerText('#todayTopic strong'),title)
 await tap('#myAtlas')
 assert(await fits())
 assert.deepEqual(await counts(),empty)
 assert.equal(await get('track'),null)
 assert.equal(await get('visits'),null)
 await tap('#pickInterest')
 await tap('#interests [data-pin=LU]')
 await tap('#close')
 assert.match(await p.innerText('#todayTopic strong'),/少商.*LU11/)
 await tap('#todayTopic')
 assert.match(await p.innerText('#insight'),/少商/)
 await wait(1280)
 assert.equal(await get('visits'),null)
 assert.equal(await get('last'),null)
 await map()
 assert.deepEqual(await counts(),empty)
 await tap('#trackVisits')
 assert.equal(await get('track'),'yes')
 assert.deepEqual(await counts(),['0 / 5','1 / 14','1 / 362','0 / 6'])
 await tap('#close')
 await find('右侧列缺')
 await map()
 assert.deepEqual(await counts(),['0 / 5','1 / 14','2 / 362','0 / 6'])
 await tap('#atlasRoutes summary')
 assert(await fits())
 assert(await p.isVisible('[data-atlas="point:LU11"]'))
 await tap('[data-atlas="point:LU7"]')
 await map()
 assert.deepEqual(await counts(),['0 / 5','1 / 14','2 / 362','0 / 6'])
 await tap('[data-atlas="area:hand"]')
 await p.waitForSelector('.atlasTabs')
 await map()
 assert.equal(await p.getAttribute('[data-atlas="area:hand"]','data-seen'),'true')
 await tap('#atlasTours summary')
 await tap('[data-atlas="tube:right"]')
 await p.waitForSelector('#saveTube:enabled')
 assert.equal(await p.getAttribute('[data-tube=right]','aria-pressed'),'true')
 await tap('#saveTube');await tap('#leaveInside')
 await wait(480)
 await map()
 assert.deepEqual(await counts(),['1 / 5','1 / 14','2 / 362','1 / 6'])
 await shot('atlas-'+suffix)
 await tap('#trackVisits')
 assert.equal(await get('track'),null)
 await tap('#atlasBackup')
 const event=p.waitForEvent('download')
 await tap('#backup')
 const data=JSON.parse(await readFile(await (await event).path(),'utf8'))
 assert.deepEqual(data.visits.archive.points,['LU11'])
 assert(!JSON.stringify(data).includes('track'))
 const secret=structuredClone(data)
 secret.visits.archive.points=['<script>']
 await upload(secret)
 assert(!await p.isVisible('#acceptBackup'))
 assert.match(await p.innerText('#summary'),/未覆盖/)
 await tap('#clearVisits')
 assert.equal(await get('visits'),null)
 await tap('#close')
 await map()
 assert.deepEqual(await counts(),empty)
 await tap('#clearMap')
 await tap('#atlasBackup')
 await upload(data);await tap('#acceptBackup');await p.locator('#summary').filter({hasText:'已恢复'}).waitFor()
 assert.equal(await get('track'),null)
 await tap('#close')
 await tap('#home')
 assert.match(await p.innerText('#todayTopic strong'),/少商/)
 await changeDay(20)
 assert.match(await p.innerText('#todayTopic strong'),/原文/)
 await tap('#todayTopic')
 assert(await p.isVisible('#reading'))
 await map()
 assert.deepEqual(await counts(),['1 / 5','1 / 14','2 / 362','1 / 6'])
 await tap('#atlasResume')
 assert(!await p.isVisible('#dialog'))
 assert(await p.isVisible('.atlasTabs')||await p.isVisible('#passage[open]'))
 if(await p.isVisible('#passage[open]'))await tap('#leaveInside')
 await map()
 await tap('#clearVisits')
 assert.deepEqual(await counts(),empty)
 assert.equal(await get('visits'),null)
 assert.equal(await get('track'),null)
 assert.deepEqual(network,[])
 await tap('#close')
 await tap('#home')
 await tap('#stories [data-story=lu]')
 assert.equal(await get('last'),null)
 await tap('#saved')
 await p.evaluate(()=>{
   const normal=Storage.prototype.setItem
   Storage.prototype.setItem=function(key,value){
     if(key==='guanluo.library.v1.visits')throw new DOMException('Full','QuotaExceededError')
     return normal.call(this,key,value)
   }
 })
 await tap('#trackVisits')
 assert.match(await p.innerText('#trailStatus'),/存储不可用/)
 assert.equal(await get('track'),null)
 assert.equal(await p.getAttribute('#trackVisits','aria-pressed'),'false')
 assert.equal(await get('visits'),null)
},{phone,setup,viewport:phone?{width:320,height:568}:undefined})
