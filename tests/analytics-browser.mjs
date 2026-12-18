// Run against an isolated site build. Mock every network request, including
// the official host and Google, without touching a live Analytics property.
import {chromium} from 'playwright'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {features} from '../src/analyticsEvents.js'
const id='G-TEST123456'
const base='https://michael2008s.github.io/TCMHolographic/'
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
     if(['index.html','atlas.html'].includes(asset))return route.fulfill({contentType:'text/html',body:await readFile('release/site/'+asset)})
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
 assert.equal(google.length,0)
 await p.evaluate(key=>localStorage.setItem(key,'yes'),key)
 await p.reload();await ready()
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
   await tap('#journeys');await tap('[data-journey='+tab+']');await tap(action)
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
 for(const name of ['body_interact','pwa_install','atlas_enter','demo_complete','organ_explore','home_view','explore_active'])assert.equal(names.filter(x=>x===name).length,1)
 assert.equal(names.filter(x=>x==='page_view').length,2)
 assert(!/private|肺经/.test(JSON.stringify([all,google])))
 assert.deepEqual(other,[])
 assert.deepEqual(errors,[])
 console.log('官网与图谱事件、去重和字段检查通过')
}finally{await browser.close()}
