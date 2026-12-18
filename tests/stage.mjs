import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const feature=process.argv[2]||'all'
const check=k=>feature==='all'||feature===k
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
const p=await browser.newPage({viewport:{width:1280,height:800},offline:true})
p.setDefaultTimeout(8000)
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))})
p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().slice(0,100))})
await mkdir('.work/stage',{recursive:true})
const click=s=>p.locator(s).click(), wait=ms=>p.waitForTimeout(ms)
const shot=async name=>{await wait(250);await p.screenshot({path:'.work/stage/'+name+'.png'})}
const ask=async q=>{await p.fill('#query',q);await p.press('#query','Enter')}
try{
 await p.goto(pathToFileURL(resolve('dist/index.html')).href)
 await p.waitForSelector('#loading',{state:'hidden'})
 await wait(650)
 if(check('hand')){
   await click('#handPreview')
   await p.waitForSelector('#handTour #start:enabled')
   await shot('hand')
   await click('#handTour #start')
   await wait(900)
   await click('#handTour #more')
   assert.equal(await p.innerText('#handTour #start'),'继续演示')
   await p.keyboard.press('Escape')
   await click('#handTour #exit')
   await ask('演示肺经双线')
   await click('#handTour #segments button:last-child')
   assert(await p.isVisible('#handTour #fork'))
   await p.keyboard.press('Escape')
   await p.waitForSelector('#handTour',{state:'hidden'})
   assert(await p.isVisible('#pins button'))
 }
 if(check('home')){
   await shot('home')
   for(const [width,height] of [[1400,868],[1160,720],[900,618],[1280,800]]){
     await p.setViewportSize({width,height})
     await wait(630)
     for(const s of ['#handPreview','#tourHome','#query','#pins [data-region=hand]']){
       assert(await p.locator(s).evaluate(el=>{
         const r=el.getBoundingClientRect()
         return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
       }),s+' blocked at '+width)
     }
   }
   await click('#pins [data-region=chest]')
   await click('#home')
   await wait(650)
 }
 if(check('pulse')){
   const crop={x:559,y:221,width:162,height:112}
   const sample=()=>p.screenshot({clip:crop})
   const first=await sample()
   await wait(1240)
   const second=await sample()
   assert(!first.equals(second),'固定机位下胸部应有变化')
   await click('#pulse')
   await wait(300)
   const still=await sample()
   await wait(600)
   assert(still.equals(await sample()),'暂停后画面应稳定')
   await shot('pulse')
   await click('#pulse')
   await ask('查看心脏')
   await wait(700)
   assert(await p.isVisible('#pulse'))
   await shot('heart')
   await p.emulateMedia({reducedMotion:'reduce'})
   await p.waitForSelector('#pulse[aria-pressed=false]')
   await click('#home')
   await p.emulateMedia({reducedMotion:'no-preference'})
 }
 // cases
 assert.deepEqual(errors,[])
 console.log('passed',feature,process.platform,process.arch)
}finally{await browser.close()}
