import {chromium,devices} from './chrome.mjs'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
await mkdir('.work',{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({...devices[process.env.DEVICE||'iPhone 13'],deviceScaleFactor:1})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 const tap=s=>p.tap(s),wait=n=>p.waitForTimeout(n)
 p.setDefaultTimeout(14000)
 await p.addInitScript(()=>{
  class Speech{
   get processLocally(){return this.local}
   set processLocally(v){this.local=v}
   static async available(){return 'available'}
   start(){if(!this.local)throw Error('not local');window.listener=this}
   abort(){this.onend?.()}
   stop(){this.onend?.()}
  }
  window.SpeechRecognition=Speech
 })
 await p.goto(process.argv[2]||new URL('../dist/index.html',import.meta.url).href,{timeout:100000})
 if(process.argv[2]){
  await p.waitForFunction(()=>document.querySelector('#cacheState')?.textContent.includes('离线就绪'),null,{timeout:160000})
  await p.context().setOffline(true)
  assert((await p.reload()).fromServiceWorker())
 }
 await p.waitForSelector('#loading',{state:'hidden'})
 await wait(850)
 const shot=async id=>p.screenshot({path:'.work/phase-'+id+'.png'})
 if(!process.env.NET_ONLY){
 await tap('#pulse')
 await tap('#layerBtn')
 await tap('#xraySwitch')
 assert.equal(await p.locator('[data-density]').count(),6)
 await tap('[data-preset="骨骼肌肉"]')
 await tap('#layerBtn');await wait(400)
 const bone=await shot('bone')
 await tap('#layerBtn')
 await tap('[data-preset="血管走行"]')
 await p.locator('[data-density=skin]').fill('5')
 assert.equal(await p.innerText('.xray output:first-of-type >> nth=0'),'5%')
 await tap('#layerBtn');await wait(400)
 const vessel=await shot('vessel')
 assert(!bone.equals(vessel))
 await tap('#layerBtn');await tap('#xraySwitch');await tap('#layerBtn')
 console.log('layer presets and alpha OK')
 await tap('#tourHome')
 await tap('#play')
 await tap('#follow')
 await wait(850)
 const seek=async v=>{
  await p.locator('#seek').evaluate((el,x)=>{el.value=x;el.dispatchEvent(new Event('input'))},v)
  await wait(300)
 }
 await seek(460)
 const lit=await shot('stream')
 await tap('#layerBtn');await tap('[data-layer=particles]');await tap('#layerBtn')
 await wait(400)
 const plain=await shot('plain')
 assert(!lit.equals(plain))
 await tap('#layerBtn');await tap('[data-layer=particles]');await tap('#layerBtn')
 await seek(495);await shot('flow')
 for(const id of ['LI','ST','BL','LR']){
  await p.selectOption('#routePicker',id)
  await seek(420)
  assert.equal(await p.inputValue('#routePicker'),id)
 }
 console.log('stream toggle and sampling OK')
 await tap('#leaveFocus')
 const say=async text=>{
  await tap('#commandBtn')
  await tap('#listenCmd')
  await p.waitForFunction(()=>window.listener)
  await p.evaluate(text=>{
   const result=[{transcript:text}]
   result.isFinal=true
   window.listener.onresult({results:[result]})
   window.listener=null
  },text)
  await wait(500)
 }
 await say('不要播放肺经')
 assert(await p.isVisible('#commands'))
 await tap('#cmdClose')
 await say('播放肺经')
 assert.equal(await p.inputValue('#routePicker'),'LU')
 assert.equal(await p.getAttribute('#play','aria-label'),'暂停循行')
 await say('暂停')
 assert.equal(await p.getAttribute('#play','aria-label'),'播放循行')
 await say('查看手部')
 assert(await p.isVisible('#closeViews'))
 await say('转到背面');await wait(350)
 assert.equal(await p.textContent('#viewSide'),'背面')
 console.log('voice control OK')
 }
 await tap('#home')
 await tap('#openPocket')
 await p.locator('#pocketExamples').getByText('肺经的支脉',{exact:true}).tap()
 await p.getByText('查看关系图',{exact:true}).tap()
 await tap('#expandNet')
 assert(await p.locator('.netNode.second').count()>0)
 await tap('#netNext')
 await tap('#netPrev')
 await tap('#netPlus')
 await tap('.netEdge[data-net-edge="0"]')
 assert(await p.isVisible('#netDetail a'))
 await p.locator('.netNode.direct').first().tap()
 await tap('#netBack')
 await p.selectOption('#netFilter',{label:'经穴'})
 assert(await p.locator('.netNode.direct').count()>0)
 await shot('network')
 await tap('#netClose')
 console.log('network OK')
 await tap('#home')
 await tap('#openPocket')
 await tap('#pocketClear')
 await tap('#pocketMic')
 await p.waitForFunction(()=>window.listener)
 await p.evaluate(()=>{
  const result=[{transcript:'中府属于哪条经'}]
  result.isFinal=true
  window.listener.onresult({results:[result]})
 })
 assert.equal(await p.inputValue('#pocketQuery'),'中府属于哪条经')
 assert.equal(await p.innerText('#pocketAnswer'),'')
 await tap('#pocketForm button')
 await p.fill('#pocketQuery','这条经的支脉呢')
 await tap('#pocketForm button')
 assert.match(await p.innerText('#pocketAnswer'),/食指/)
 assert.equal(await p.locator('#turns article').count(),1)
 await tap('#readReply')
 assert.equal(await p.getAttribute('#readReply','aria-pressed'),'true')
 await tap('#readReply')
 await shot('chat')
 await tap('#pocketClear')
 assert.equal(await p.innerText('#turns'),'')
 assert.equal(await p.innerText('#pocketAnswer'),'')
 console.log('mobile conversation OK')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
