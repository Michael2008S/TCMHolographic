import {chromium,_electron} from './chrome.mjs'
import assert from 'node:assert/strict'
import {checkMotion} from './pixels.mjs'
import {mkdir,mkdtemp,rm,realpath} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const feature=process.argv[2]||'all'
const check=k=>feature==='all'||feature===k
const exe=process.env.GUANLUO_STAGE_APP
if(exe)assert(process.platform==='darwin'&&process.arch==='arm64')
await mkdir('.work',{recursive:true})
const profile=exe?await mkdtemp(resolve('.work','stage-profile-')):null
const browser=exe?await _electron.launch({executablePath:resolve(exe),args:['--user-data-dir='+profile,'--stage-check','--mute-audio']}):await chromium.launch({channel:'chrome',args:['--mute-audio']})
const p=exe?await browser.firstWindow():await browser.newPage({viewport:{width:1280,height:800},offline:true})
p.setDefaultTimeout(15000)
async function resize(width,height){
 if(!exe)return p.setViewportSize({width,height})
 await browser.evaluate(({BrowserWindow},size)=>BrowserWindow.getAllWindows()[0].setContentSize(...size),[width,height])
}
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,200))})
p.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
p.on('request',r=>{if(/^(https?|wss?):/.test(r.url())&&!(exe&&['http://127.0.0.1:4188','ws://127.0.0.1:4188'].includes(new URL(r.url()).origin)))errors.push(r.url().slice(0,100))})
await mkdir('.work/stage',{recursive:true})
const click=s=>p.locator(s).click(), wait=ms=>p.waitForTimeout(ms)
const shot=async name=>{await wait(250);await p.screenshot({scale:'css',path:'.work/stage/'+name+'.png'})}
const ask=async q=>{await p.fill('#query',q);await p.press('#query','Enter')}
try{
 if(exe){
   const info=await browser.evaluate(({app})=>[process.arch,app.getPath('userData'),app.getVersion(),app.runningUnderARM64Translation])
   assert.equal(info[0],'arm64')
   assert.equal(await realpath(info[1]),await realpath(profile))
   assert(!info[3])
   console.log('native app',info[2],info[0])
   assert.equal(p.url(),'http://127.0.0.1:4188/')
   await resize(1280,800)
 }else await p.goto(pathToFileURL(resolve('dist/index.html')).href)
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
     await resize(width,height)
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
   const sample=()=>p.screenshot({scale:'css'})
   const first=await sample()
   await wait(1240)
   const second=await sample()
   await checkMotion(p,'胸部运动',crop,first,second,true)
   await click('#pulse')
   await wait(300)
   const still=await sample()
   await wait(600)
   await checkMotion(p,'胸部暂停',crop,still,await sample(),false)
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
 if(check('film')){
   await click('#tourHome')
   await wait(1200)
   assert.equal(await p.getAttribute('#follow','aria-pressed'),'true')
   await shot('film')
   await p.mouse.move(430,330);await p.mouse.down();await p.mouse.move(480,340);await p.mouse.up()
   assert.equal(await p.getAttribute('#play','title'),'播放循行')
   const t=await p.inputValue('#seek')
   await wait(200)
   assert.equal(await p.inputValue('#seek'),t)
   await click('#play')
   const names=new Set()
   for(let i=0;i<12;i++){
     if(i)await click('#nextRoute')
     await wait(510)
     assert.equal(await p.innerText('#routeNumber'),String(i+1).padStart(2,'0')+' / 12')
     names.add(await p.innerText('#headline'))
     assert(+await p.inputValue('#seek')>0)
     if(i===6)await shot('back')
   }
   assert.equal(names.size,12)
   await click('#home')
   assert(!await p.isVisible('#cinema'))
 }
 if(check('direct')){
   await click('#teacherBtn')
   await ask('演示肺经')
   await p.waitForFunction(()=>Number(document.querySelector('#seek').value)>0)
   await ask('暂停演示')
   const pos=Number(await p.inputValue('#seek'))
   assert(pos>0)
   await wait(200)
   assert.equal(Number(await p.inputValue('#seek')),pos)
   await ask('这里为什么分开？')
   assert.match(await p.innerText('#transcript'),/腕后分出/)
   await ask('看看心脏')
   assert.match(await p.innerText('#headline'),/心脏/)
   await ask('叠加膈肌')
   assert.match(await p.innerText('#subline'),/2 个图层/)
   await ask('继续循行')
   assert.match(await p.innerText('#headline'),/肺经/)
   assert(Number(await p.inputValue('#seek'))>=pos)
   await ask('等一下')
   const pausePoint=Number(await p.inputValue('#seek'))
   await ask('讲讲心肾不交')
   await p.waitForFunction(()=>document.querySelector('#headline').textContent.includes('心肾不交'))
   await ask('继续刚才的演示')
   assert.match(await p.innerText('#headline'),/肺经/)
   assert(Number(await p.inputValue('#seek'))>=pausePoint)
   await ask('下一条经脉')
   assert.match(await p.innerText('#headline'),/大肠经/)
   await click('#home')
 }
 if(check('classic')){
   await click('#journeys')
   assert.equal(await p.locator('[data-verse]').count(),12)
   await click('[data-verse="0"]')
   await wait(700)
   await p.waitForFunction(()=>parseInt(document.querySelector('#scale').innerText)>145)
   await shot('verse')
   for(let i=0;i<12;i++){
     if(i)await click('#nextVerse')
     assert((await p.innerText('#reading')).includes((i+1)+' / 12'))
     assert(await p.isVisible('#motion'))
   }
   await click('#home')
 }
 if(check('lab')){
   await click('#journeys')
   await click('[data-journey=lab]')
   await click('[data-lab=heartCase]')
   await p.locator('#labTime').fill('87')
   await click('[data-track="1"]')
   assert.equal(await p.inputValue('#labTime'),'87')
   assert.match(await p.innerText('#headline'),/心脾两虚/)
   await p.selectOption('#otherCase','fireCase')
   await wait(750)
   await shot('compare')
   await p.locator('#depth').fill('0')
   assert.match(await p.innerText('#caseLab'),/疏泄与肃降/)
   await click('#leaveLab')
   assert(!await p.isVisible('#caseLab'))
   await click('#home')
 }
 if(check('land')){
   await click('#journeys')
   await click('[data-journey=land]')
   await p.waitForSelector('#landLoad',{state:'hidden',timeout:30000})
   // Respect the stopped state left by the preceding reduced-motion check.
   if(await p.innerText('#landPlay')==='播放')await click('#landPlay')
   assert.equal(await p.innerText('#landPlay'),'暂停')
   await wait(900)
   await shot('mountains')
   assert.equal(await p.locator('#scenery option').count(),21)
   await p.selectOption('#scenery','15')
   await wait(1300)
   await shot('wheel')
   const area={x:205,y:195,width:500,height:415}
   const sample=()=>p.screenshot({scale:'css'})
   const a=await sample()
   await wait(700)
   await checkMotion(p,'水车运动',area,a,await sample(),true)
   await shot('wheel-motion')
   await click('#landPlay')
   await wait(250)
   const b=await sample()
   await wait(400)
   await checkMotion(p,'水车暂停',area,b,await sample(),false)
   await click('#leaveLand')
   assert(await p.isVisible('#home'))
 }
 if(check('clock')){
   const {period}=await import('../src/hours.js')
   assert.deepEqual([23,0,1,2,3,4,5,22].map(period),[10,10,11,11,0,0,1,9])
   await click('#journeys')
   await click('[data-journey=clock]')
   await shot('dial')
   await click('[data-hour="10"]')
   assert.match(await p.innerText('#reading'),/子时 · 足少阳胆经/)
   for(let i=0;i<12;i++){
     await click('#later')
     assert((await p.innerText('#reading')).includes(await p.innerText('#headline')))
   }
   await click('#hoursList')
   await click('#nowClock')
   assert.match(await p.innerText('#reading'),/本机此刻/)
   await click('#home')
 }
 if(check('trail')){
   await click('#journeys')
   await click('[data-journey=trail]')
   await click('#interests [data-pin=LU]')
   await click('#interests [data-pin=LI]')
   await click('[data-center=LI]')
   assert.equal(await p.locator('#dialog').evaluate(el=>el.scrollTop),0)
   await shot('trail')
   await p.reload()
   await p.waitForSelector('#loading',{state:'hidden'})
   await click('#journeys')
   await click('[data-journey=trail]')
   assert.equal(await p.getAttribute('#trail .core','data-open'),'LI')
   await click('[data-dest=LU]')
   assert(await p.isVisible('#graphMap'))
   await click('#journeys')
   await click('[data-journey=trail]')
   await click('#clearMap')
   assert(!await p.isVisible('#trail'))
   await click('#close')
   await click('#home')
 }
 if(check('resume')){
   await click('#home')
   await click('#openPocket')
   await p.fill('#pocketQuery','肺经经过哪里')
   await click('#pocketForm button')
   await click('#playPlan')
   await click('#projectNext')
   await p.locator('#projectSeek').fill('562')
   await wait(800)
   await click('#turnAsk')
   const askHere=async q=>{await p.fill('#turnText',q);await click('#turnForm button:last-child')}
   await askHere('这里为什么分开')
   assert.match(await p.innerText('#turnReply'),/腕后分出/)
   await askHere('叠加手骨')
   await p.check('#turnKeep input')
   await click('#saveScene')
   await shot('interruption')
   await p.reload()
   await p.waitForSelector('#loading',{state:'hidden'})
   await click('#resumeVisit')
   await wait(750)
   assert.equal(await p.inputValue('#projectSeek'),'562')
   assert.equal(await p.getAttribute('meta[name=guanluo-version]','content'),(await import('../package.json',{with:{type:'json'}})).default.version)
   const id=await p.getAttribute('meta[name=guanluo-build]','content')
   assert.match(id,/^[a-f0-9]{10}$/)
   await shot('resumed')
   console.log('分镜插问、叠加、重启页面恢复与版本核对通过',id)
   await click('#projectStop')
 }
 assert.deepEqual(errors,[])
 console.log('passed',feature,process.platform,process.arch)
}finally{
 await browser.close()
 if(profile)await rm(profile,{recursive:true,force:true})
}
