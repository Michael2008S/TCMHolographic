// Run at the checkout root. Two disposable Chrome profiles under mobile
// emulation. Date changes are simulated on each document, with no system change.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {once} from 'node:events'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {chromium,devices} from './chrome.mjs'
import {serve} from '../tools/pwa-server.mjs'
import {decode} from './endpointReceiver.mjs'
import {viewDeckKey} from '../src/viewDeck.js'
import {verseKey} from '../src/versePlaces.js'
import {pairIds,versePair} from '../src/verseCatalog.js'
import {verseHash} from '../src/verseLink.js'
import {readingLink} from '../src/readings.js'
import {parseDeck} from '../src/deckLink.js'
const {build}=JSON.parse(await readFile('release/pwa/review-progress.json'))
const dir=resolve('.work/peers-'+build)
await mkdir(dir,{recursive:true})
const server=serve(pathToFileURL(resolve('release/pwa')+'/'),0)
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio','--disable-background-networking']})
const report={build,environment:'Two disposable Chrome contexts, mobile emulation, document clock simulation. No camera, phone or live users.',errors:[],outside:[],checks:[]}
const log=(test,detail)=>{report.checks.push({test,detail});console.log(test,detail)}
const key='guanluo.library.v1.visits'
let active
const shot=(p,name)=>p.screenshot({path:resolve(dir,name+'.png'),scale:'css'})
async function language(p,lang){
 await p.evaluate(lang=>{
   const key='guanluo.language.v1'
   localStorage.setItem(key,lang)
   window.dispatchEvent(new StorageEvent('storage',{key,newValue:lang}))
 },lang)
 await p.waitForFunction(lang=>document.documentElement.lang===lang,lang)
 await p.waitForTimeout(180)
}
// Keep the online header, including Install, in view on a first visit.
async function welcome(p){
 const original=p.viewportSize()
 for(const [width,height] of [[320,568],[360,640],[375,667],[393,727],[414,800],[430,830]]){
   await p.setViewportSize({width,height})
   for(const lang of ['en','zh-Hant','zh-CN']){
     await language(p,lang)
     const results=await p.evaluate(()=>{
       const rect=el=>el.getBoundingClientRect()
       const brand=rect(document.querySelector('.brand'))
       const controls=[...document.querySelectorAll('.headTools button,#beginWalk,#startAsk,#openVerses,#regionList summary')]
       const bad=[]
       for(const el of controls){
         const {left,width,right,height,top,bottom}=rect(el)
         if(!height||!width){
           if(['openVerses','beginWalk','installAtlas'].includes(el.id))bad.push([el.id,'hidden'])
           continue
         }
         const center=document.elementFromPoint(left+width/2,top+height/2)
         if(!el.contains(center)||left<-1||top<-1||right>innerWidth+1||bottom>innerHeight+1||el.scrollWidth>el.clientWidth+1||
           el.closest('.headTools')&&(top>brand.bottom||brand.right>left+1))
            bad.push([el.id||el.tagName,left,top,width,height,el.scrollWidth-el.clientWidth])
       }
       return {bad,width:document.documentElement.scrollWidth-innerWidth}
     })
     if(width===320||results.bad.length)await shot(p,'welcome-'+width+'-'+lang)
     assert.deepEqual(results,{bad:[],width:0},JSON.stringify([width,lang,results]))
   }
 }
 log('first screen with install action','6 widths × 3 languages')
 await p.setViewportSize(original)
 await language(p,'zh-CN')
}
async function installed(p,device){
 await p.tap('#installAtlas')
 await p.waitForFunction(()=>document.querySelector('#cacheState').textContent.includes('离线就绪'))
 const saved=await p.getAttribute('#cacheState','data-ready-after')
 for(const [lang,label,text] of [['en','Install','Ready offline'],['zh-Hant','安裝','離線就緒'],['zh-CN','安装','离线就绪']]){
   await language(p,lang)
   assert(await p.isVisible('#installation'))
   assert.equal(await p.innerText('#installAtlas'),label)
   assert((await p.innerText('#cacheState')).includes(text))
   assert((await p.innerText('#steps')).includes(device==='Pixel 5'?'Chrome':'Safari'))
   assert.equal(await p.getAttribute('#cacheState','data-ready-after'),saved)
   assert(await p.evaluate(()=>{const d=document.querySelector('#installation');return d.scrollWidth<=d.clientWidth+1}))
   if(lang==='en')await shot(p,device==='Pixel 5'?'install-android':'install-ios')
 }
 await p.tap('#closeInstall')
 log('offline install instructions',device+' · en, zh-Hant, zh-CN')
}
async function open(device,day=0,ctx){
 const c=ctx||await b.newContext({...devices[device],locale:'zh-CN',timezoneId:'Asia/Shanghai'})
 const p=active=await c.newPage()
 p.setDefaultTimeout(24000)
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('request',r=>{if(/^http/.test(r.url())&&!r.url().startsWith(url))report.outside.push(new URL(r.url()).origin)})
 await p.addInitScript(offset=>{
   const Real=Date
   const base=+new Real(2028,1,29+offset,12)-Real.now()
   window.Date=class extends Real{
     constructor(...args){super(...(args.length?args:[Real.now()+base]))}
     static now(){return Real.now()+base}
   }
 },day)
 const response=await p.goto(url,{timeout:95000})
 if(ctx)assert(response.fromServiceWorker())
 await p.waitForSelector('#loading',{state:'hidden'})
 await p.waitForTimeout(750)
 assert.equal(await p.getAttribute('meta[name=guanluo-build]','content'),build)
 if(!ctx){
   if(device==='iPhone 13')await welcome(p)
   await p.waitForFunction(()=>!!document.querySelector('#cacheState')?.dataset.readyAfter,null,{timeout:145000})
   await c.setOffline(true)
   assert((await p.reload({timeout:95000})).fromServiceWorker())
   await p.waitForSelector('#loading',{state:'hidden'})
   await p.waitForTimeout(750)
   await installed(p,device)
 }
 log('offline document',[device,day,...await p.evaluate(()=>[innerWidth,innerHeight,devicePixelRatio,new Date().toLocaleDateString()])])
 return p
}
const store=(p,k=key)=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k)
const share=async p=>{
 if(await p.isVisible('#shareScene'))await p.tap('#shareScene')
 else{await p.tap('#layerBtn');await p.tap('#shareLayer')}
}
try{
 const a=await open('iPhone 13')
 const parent=a.context()
 const next=()=>a.tap('#walkAdvance')
 await a.tap('#beginWalk')
 await next();await next();await a.tap('#walkLook')
 await a.tap('#walkQuiz button:nth-of-type(2)')
 await a.tap('#walkQuiz button:last-of-type')
 await a.tap('#walkQuiz button:nth-of-type(1)')
 await a.tap('#walkQuiz button:last-of-type')
 assert.equal(await store(a),null)
 await next();await a.waitForTimeout(800);await next();await next()
 const saved=await store(a)
 assert.equal(saved.saved.length,1)
 assert(await a.isHidden('#compareVisit'))
 log('optional save',saved.saved.length)
 await a.evaluate(()=>location.hash='#scene/1/study/wrist/R/54/1')
 await a.waitForSelector('#studyLabel')
 await a.waitForTimeout(800)
 await share(a);await a.tap('#compareStudy');await a.tap('#compareAll')
 // This exercise has a known 4.12+ peer. Ask for a full set explicitly.
 await a.selectOption('#groupMode','group')
 const address=await decode(a.locator('#groupQR'))
 assert.equal(address,await a.inputValue('#groupURL'))
 const code=await a.inputValue('#groupCode textarea')
 assert.equal(new URL(address).hash,code)
 const group=parseDeck(code)
 assert.equal(group.views.length,3)
 log('decoded sender QR',code)
 await a.locator('#groupQR').scrollIntoViewIfNeeded()
 await shot(a,'sender')
 await a.close()
 // Reopen from the service worker. Find a pair with simplified input,
 // choose an answer, bookmark only its sources, and pass the actual QR on.
 const author=await open('iPhone 13',0,parent)
 await author.tap('#findAtlas')
 await author.fill('#findInput','从腕后直出次指内廉')
 await author.tap('#findList [data-kind=verse]')
 assert.equal(await author.inputValue('#verseSet'),'0')
 await author.tap('[data-pick="1"]')
 assert.match(await author.innerText('#verseResult'),/找对了/)
 await author.tap('[data-verse-mode=source]')
 await author.tap('#verseMark')
 // Web Locks can complete after the tap, especially on an installed PWA.
 await author.locator('#verseStatus:not([aria-busy])').filter({hasText:/^(已保存|未保存)/}).waitFor()
 assert.match(await author.innerText('#verseStatus'),/^已保存/)
 const bookmark=[{pair:pairIds[0],plain:false,sources:3,mode:'source'}]
 assert.deepEqual(await store(author,verseKey),bookmark)
 await author.tap('#verseShare summary')
 await author.selectOption('#verseTarget','group')
 const link=await decode(author.locator('#verseQR'))
 assert.equal(link,await author.inputValue('#verseURL'))
 assert.equal(new URL(link).hash,verseHash(0))
 await author.locator('#verseQR').scrollIntoViewIfNeeded()
 await shot(author,'pair-send')
 log('offline pair QR',new URL(link).hash)
 await author.close()
 const r=await open('Pixel 5')
 const recipient=r.context()
 assert.equal(await store(r),null)
 await r.tap('#openVerses')
 await r.tap('#verseShare summary')
 await r.fill('#verseImport',link)
 await r.tap('#openVerseCode')
 const pair=versePair(0,'zh-CN')
 assert.equal(await r.inputValue('#verseSet'),'0')
 assert.equal(await r.innerText('#verseResult'),'')
 assert.equal(await r.locator('[data-pick][aria-pressed]').count(),0)
 assert.equal(await store(r,verseKey),null)
 await r.tap('[data-verse-mode=source]')
 const links=await r.locator('#verseCards .witness[open] a').evaluateAll(list=>list.map(a=>a.getAttribute('href')))
 assert.deepEqual(links,pair.lines.map(l=>readingLink(l.reading)))
 await r.tap('[data-bridge=R]')
 await r.waitForSelector('#courseRoom #atlas')
 assert((await r.innerText('#courseQuote')).includes(pair.lines[1].reading.line))
 await r.selectOption('#courseSelect','3')
 assert.equal(await r.innerText('#courseTime'),'表里关系')
 await r.tap('#courseExit')
 assert.equal(await r.locator('#verseCards .witness[open]').count(),2)
 assert.equal(await store(r,verseKey),null)
 await shot(r,'pair-receive')
 log('offline pair peer and trial return',{sources:links.length,bookmarks:0})
 await r.tap('#close')
 await share(r)
 await r.tap('#importScene summary')
 await r.fill('#sceneText',address);await r.tap('#openScene button')
 await r.waitForSelector('#groupPlay')
 assert.equal(await store(r,viewDeckKey),null)
 assert.equal(await r.locator('#groupViews li').count(),3)
 await shot(r,'recipient')
 await r.tap('#groupSave')
 assert.deepEqual(await store(r,viewDeckKey),[group])
 await r.tap('#groupPlay')
 const original=r.viewportSize()
 for(const [i,hash] of group.views.entries()){
   if(i){
     await r.setViewportSize(i===1?{width:original.height,height:original.width}:original)
     await r.waitForTimeout(590)
     await r.tap('#compareNext')
   }
   const name=hash.includes('/R/')?'右正中神经':'左正中神经'
   await r.waitForFunction(name=>document.querySelector('#studyLabel')?.innerText===name,name)
   await r.waitForTimeout(720)
   assert.equal(await r.getAttribute('#studySolo','aria-pressed'),String(hash.endsWith('/1')))
   assert(await r.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   await shot(r,'view-'+(i+1))
   await share(r)
   const current=await r.inputValue('#exactScene')
   assert.equal(current,hash)
   await r.tap('#closeShare')
   log('reshared view '+(i+1),current)
 }
 assert.equal(await store(r),null)
 await r.close()
 const nextDay=await open('iPhone 13',1,parent)
 await nextDay.tap('#openVerses')
 assert.equal(await nextDay.inputValue('#verseSet'),'0')
 assert.equal(await nextDay.getAttribute('[data-verse-mode=source]','aria-pressed'),'true')
 assert.equal(await nextDay.locator('#verseCards .witness[open]').count(),2)
 assert.equal(await nextDay.innerText('#verseResult'),'')
 await shot(nextDay,'pair-day2')
 log('offline pair restored next day',bookmark)
 await nextDay.tap('#close')
 await nextDay.tap('#compareVisit')
 assert.match(await nextDay.innerText('#yesterday'),/腕后两条线/)
 await shot(nextDay,'day2')
 await nextDay.tap('#yesterday button:has-text("從腕後")')
 assert.match(await nextDay.innerText('#reading h3'),/從腕後/)
 assert.equal(await store(nextDay,viewDeckKey),null)
 await nextDay.close()
 const week=await open('iPhone 13',6,parent)
 assert(await week.isHidden('#compareVisit'))
 assert.deepEqual(await store(week),saved)
 assert.deepEqual(await store(week,verseKey),bookmark)
 log('day 7 manual bookmark intact',pairIds[0])
 assert.match(await week.innerText('#resumeManual'),/续读/)
 assert(await week.isVisible('#resumeVisit'))
 await week.tap('#resumeVisit')
 await week.waitForTimeout(850)
 await shot(week,'day7')
 assert.equal(await week.innerText('#headline'),'手太阴肺经')
 assert.match(await week.innerText('#projectTitle'),/3\s*\/\s*3.*腕后.*拇指与食指/)
 log('day 7 saved frame',await week.innerText('#headline'))
 const reopened=await open('Pixel 5',6,recipient)
 assert.deepEqual(await store(reopened,viewDeckKey),[group])
 assert.equal(await store(reopened),null)
 assert.equal(await store(reopened,verseKey),null)
 await reopened.tap('#openCreator')
 await reopened.tap('#workShelf summary')
 // The native details toggle dispatches after the tap. Wait for the
 // collection itself, then play the stored sequence again from disk.
 const row=reopened.locator('#workShelf article').filter({hasText:'右正中神经'})
 await row.scrollIntoViewIfNeeded()
 assert.match(await row.innerText(),/右正中神经.*左正中神经.*右正中神经/)
 await shot(reopened,'recipient-day7')
 await row.locator('button:has-text("打开")').tap()
 await reopened.waitForSelector('#deckEdit article')
 assert.equal(await reopened.locator('#deckEdit article').count(),3)
 await reopened.tap('#deckPlay')
 await reopened.waitForFunction(()=>document.querySelector('#studyLabel')?.innerText==='右正中神经')
 await share(reopened)
 assert.equal(await reopened.inputValue('#exactScene'),group.views[0])
 assert.deepEqual(await store(reopened,viewDeckKey),[group])
 log('day 7 persisted and replayed',group.views[0])
 assert.deepEqual(report.outside,[])
 assert.deepEqual(report.errors,[])
 report.success=true
}catch(e){
 report.success=false
 report.errors.push(e.message)
 if(active&&!active.isClosed())await shot(active,'problem')
 throw e
}finally{
 await writeFile(resolve(dir,'peers.json'),JSON.stringify(report,null,2))
 server.close();server.closeAllConnections()
 await b.close()
}
