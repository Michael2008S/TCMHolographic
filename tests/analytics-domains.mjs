// Test the official build against intercepted origins only. No live traffic.
import {chromium} from './chrome.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {officialSites,officialId} from '../tools/analytics-config.mjs'
const tag=process.env.GUANLUO_TEST_TAG
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
try{
 for(const base of [...officialSites,'https://mirror.example.org/']){
   const ctx=await browser.newContext({serviceWorkers:'block'})
   const requests=[],hits=[]
   const p=await ctx.newPage()
   const standalone=base.includes('edgeone')
   if(standalone)await p.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
   await ctx.route('**/*',async route=>{
     const req=route.request(),url=new URL(req.url())
     if(url.href.startsWith(base)){
       const asset=url.pathname.split('/').pop()||'index.html'
       if(/^mesh-[a-z]+-[0-9a-f]{16}\.bin$/.test(asset))return route.fulfill({body:await readFile('release/site/'+asset)})
       if(['ga.html','index.html','atlas.html'].includes(asset))return route.fulfill({contentType:'text/html',body:await readFile('release/site/'+asset)})
     }else{
       requests.push(url.href)
       if(url.href==='https://www.googletagmanager.com/gtag/js?id='+officialId)return route.fulfill({
         contentType:'application/javascript',body:tag?await readFile(tag):'window.mockLoaded=true'})
       if(url.pathname==='/g/collect'){
         const body=req.postData()||''
         for(const row of body.split(/\r?\n/))hits.push(new URLSearchParams(url.search+'&'+row))
       }
     }
     return route.fulfill({status:204})
   })
   const suffix=standalone?'atlas.html':''
   await p.goto(base+suffix+'?query=test_private#test_private')
   if(!officialSites.includes(base)){
     assert.equal(await p.locator('#gaSettings').count(),0)
     assert.deepEqual(requests,[])
   }else{
     await p.waitForFunction(()=>document.querySelector('iframe[title="观络访问统计"]')?.contentWindow.dataLayer?.length>0,null,{timeout:10000})
     const events=await p.evaluate(()=>Array.from(document.querySelector('iframe[title="观络访问统计"]').contentWindow.dataLayer,x=>Array.from(x)).filter(a=>a[0]==='event'))
     assert.equal(events.filter(e=>e[1]==='page_view').length,1)
     assert.equal(events.some(e=>e[1]==='pwa_launch'),standalone)
     for(const [,name,params] of events){
       assert.equal(params.site_domain,new URL(base).hostname,name)
       assert.equal(params.page_location,base+suffix)
       assert.equal(params.send_to,officialId)
       assert.equal(params.app_platform,standalone?'pwa':'web')
       assert.equal(params.deployment_type,'official')
       assert.equal(params.display_mode,standalone?'standalone':'browser')
       assert(params.traffic_group&&params.app_version&&params.install_source&&params.ui_language&&params.entry_mode)
     }
     if(tag){
       for(let i=0;i<100&&hits.length<events.length;i++)await new Promise(r=>setTimeout(r,150))
       assert.equal(hits.filter(h=>h.get('en')==='page_view').length,1)
       for(const [,name,params] of events){
         const hit=hits.find(h=>h.get('en')===name)
         assert(hit,name)
         for(const key of ['site_domain','app_version','app_platform','display_mode','deployment_type','install_source','traffic_group','ui_language','entry_mode']){
           assert.equal(hit.get('ep.'+key),params[key],key)
         }
         assert(!hit.toString().includes('test_private'))
       }
     }
   }
   console.log(base,'通过',hits.length)
   await ctx.close()
 }
}finally{await browser.close()}
