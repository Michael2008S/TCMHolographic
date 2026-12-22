// Run against an isolated site build. Mock every network request, including
// the official host and Google, without touching a live Analytics property.
import {chromium} from './chrome.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {features} from '../src/analyticsEvents.js'
const id='G-TEST123456'
const base='https://atlas.example.org/TCMHolographic/'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
try{
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:1280,height:820}})
 const google=[],other=[],errors=[]
 await ctx.route('**/*',async route=>{
   const u=new URL(route.request().url())
   if(u.href==='https://www.googletagmanager.com/gtag/js?id='+id){
     google.push(route.request().headers().referer||'')
     return route.fulfill({contentType:'application/javascript',body:'window.gaStubLoaded=true'})
   }
   if(u.href.startsWith(base)){
     const asset=u.pathname.split('/').pop()||'index.html'
     if(/^mesh-[a-z]+-[0-9a-f]{16}\.bin$/.test(asset))return route.fulfill({body:await readFile('release/site/'+asset)})
     if(['index.html','atlas.html','ga.html'].includes(asset))return route.fulfill({contentType:'text/html',body:await readFile('release/site/'+asset)})
     return route.fulfill({status:204})
   }
   other.push(u.origin)
   return route.abort()
 })
 const p=await ctx.newPage()
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>errors.push(e.message))
 const ready=()=>p.waitForFunction(()=>document.querySelector('iframe[title="观络访问统计"]')?.contentWindow.gaStubLoaded)
 const events=()=>p.evaluate(()=>Array.from(document.querySelector('iframe[title="观络访问统计"]').contentWindow.dataLayer,a=>Array.from(a)).filter(a=>a[0]==='event'))
 const tap=x=>p.click(x)
 const key='guanluo.ga4.v1.'+id
 await p.goto(base+'?q=private#private')
 await ready()
 assert(p.frames().some(frame=>frame.url()===base+'ga.html'))
 assert.equal(google.length,1)
 const fields=(await events())[0][2]
 assert.equal(fields.site_domain,'atlas.example.org')
 assert.equal(fields.deployment_type,'self_hosted')
 assert.equal(fields.app_platform,'web')
 assert(fields.app_version)
 assert.equal(await p.locator('dialog[open]').count(),0)
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),null)
 await p.setViewportSize({width:360,height:700})
 await tap('#installAtlas')
 assert.equal(await p.getAttribute('#gaSettings','aria-checked'),'true')
 await tap('#gaSettings')
 assert.equal(await p.getAttribute('#gaSettings','aria-checked'),'false')
 for(const [lang,heading,label,notice] of [['en','Install','Off','study entries'],['zh-Hant','安裝','已關閉','提問原文'],['zh-CN','安装','已关闭','提问原文']]){
   await p.evaluate(lang=>document.documentElement.lang=lang,lang)
   assert.equal(await p.innerText('#installAtlas'),heading)
   assert.equal(await p.innerText('#gaSettings strong'),label)
   assert((await p.innerText('#gaNotice')).includes(notice))
   assert.equal(await p.getAttribute('#gaSettings','aria-checked'),'false')
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),'no')
 }
 await p.reload()
 assert.equal(google.length,1)
 assert.equal(await p.locator('dialog[open]').count(),0)
 await tap('#installAtlas');await tap('#gaSettings');await ready()
 await tap('#closeInstall')
 assert.equal(google.length,2)
 await p.setViewportSize({width:1280,height:820})
 await tap('#start')
 await tap('#start')
 await p.locator('#bar').fill('30')
 assert(!(await events()).some(a=>a[1]==='demo_complete'))
 await tap('#start')
 await p.waitForFunction(()=>document.getElementById('bar').value==='30'&&!document.getElementById('start').classList.contains('playing'),null,{timeout:50000})
 const home=await events()
 assert.equal(home.filter(a=>a[1]==='demo_complete').length,1)
 await tap('.enter');await ready()
 await p.waitForSelector('#loading',{state:'hidden'})
 await tap('#plus');await tap('#minus')
 await tap('#layerBtn');await tap('#xraySwitch');await tap('#xraySwitch');await tap('#layerBtn')
 await tap('#pins [data-region=hand]')
 await tap('#saved');await tap('#saveVisit');await tap('[data-visit=saved]')
 await tap('#journeys');await tap('[data-verse="0"]')
 await tap('#play')
 for(const [tab,action] of [['clock','[data-hour="0"]'],['lab','[data-lab=reverse]'],['land','#leaveLand']]){
   await tap('#journeys');await tap('[data-journey='+tab+']')
   if(tab==='land'){
     await p.waitForSelector('#scrollView[open]')
     await tap('#landNext')
   }
   await tap(action)
 }
 await tap('#openPocket')
 await p.fill('#pocketQuery','private');await tap('#pocketForm button')
 await p.fill('#pocketQuery','肺经经过哪里');await tap('#pocketForm button')
 await tap('#playPlan')
 await p.evaluate(()=>{
   document.getElementById('talk').setAttribute('aria-pressed','true')
   dispatchEvent(new Event('appinstalled'))
 })
 const atlas=await events()
 const all=home.concat(atlas),names=all.map(a=>a[1])
 console.log(names.join(', '))
 for(const name of features)assert(names.includes(name),name)
 for(const name of ['body_interact','pwa_install','atlas_enter','demo_complete','organ_explore','home_view','explore_active','neijing_open'])assert.equal(names.filter(x=>x===name).length,1)
 assert.equal(names.filter(x=>x==='page_view').length,2)
 assert(!/private|肺经/.test(JSON.stringify([all,google])))
 await tap('#projectStop')
 await p.evaluate(()=>{
   document.cookie='guanluo21_ga=123; Secure; Path=/TCMHolographic/'
   document.cookie='otherproject=keep; Secure; Path=/'
   localStorage.setItem('unrelated','keep')
 })
 const saved=await p.evaluate(()=>localStorage.getItem('guanluo.library.v1.visits'))
 assert(saved)
 const second=await ctx.newPage()
 await second.goto(base)
 await second.waitForFunction(()=>document.querySelector('iframe[title="观络访问统计"]')?.contentWindow.gaStubLoaded)
 await second.click('#installAtlas');await second.click('#gaSettings')
 await p.waitForSelector('iframe[title="观络访问统计"]',{state:'detached'})
 assert.equal(await second.locator('iframe[title="观络访问统计"]').count(),0)
 assert(await p.evaluate(key=>localStorage.getItem(key)==='no'&&!localStorage.getItem(key+'.first')&&localStorage.getItem('unrelated')==='keep'&&!document.cookie.includes('guanluo21')&&document.cookie.includes('otherproject'),key))
 assert.equal(await p.evaluate(()=>localStorage.getItem('guanluo.library.v1.visits')),saved)
 await second.close()
 const before=google.length
 await p.reload()
 assert.equal(google.length,before)
 await tap('#installAtlas');await tap('#gaSettings');await ready()
 await ctx.setOffline(true)
 await p.waitForSelector('iframe[title="观络访问统计"]',{state:'detached'})
 await ctx.setOffline(false);await ready()
 assert(!(await events()).some(a=>a[1]==='page_view'))
 await p.evaluate(()=>localStorage.clear())
 await p.goto(base);await ready()
 assert.equal(await p.locator('dialog[open]').count(),0)
 const finalCount=google.length
 await p.evaluate(k=>localStorage.setItem(k,'no'),key)
 await p.reload()
 assert.equal(google.length,finalCount)
 await p.evaluate(k=>localStorage.setItem(k,'yes'),key)
 await p.addInitScript(()=>Object.defineProperty(navigator,'globalPrivacyControl',{value:true}))
 await p.reload()
 assert.equal(await p.locator('dialog[open]').count(),0)
 await tap('#installAtlas')
 assert(await p.isDisabled('#gaSettings'))
 assert.equal(google.length,finalCount)
 const unavailable=await ctx.newPage()
 await unavailable.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('Blocked')}}))
 await unavailable.goto(base)
 await unavailable.click('#installAtlas')
 assert(await unavailable.isDisabled('#gaSettings'))
 assert.match(await unavailable.innerText('#gaStatus'),/关闭/)
 assert.equal(google.length,finalCount)
 await unavailable.close()
 assert.deepEqual(other,[])
 assert.deepEqual(errors,[])
 console.log('官网与图谱事件、去重和字段检查通过')
}finally{await browser.close()}
