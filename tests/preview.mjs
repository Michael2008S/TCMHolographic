import {evidence} from './artifacts.mjs'
import {openBrowser} from './browser-pool.mjs'
import {devices} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

export async function preview(run,{phone=true,init,setup,url=process.env.PREVIEW_URL,viewport,offline=!url}={}){
 await mkdir('.work/next',{recursive:true})
 const files=evidence()
 const browser=await openBrowser(process.env.GUANLUO_GROUP_BROWSER)
 try{
   return await exercise(browser)
 }finally{
   try{await files.finish()}finally{await browser.close()}
 }
 async function exercise(browser){
   const context=await browser.newContext({...(phone?devices[process.env.DEVICE||'iPhone 13']:{viewport:{width:1440,height:900}}),...(viewport?{viewport}:{}),deviceScaleFactor:1,offline})
   const p=await context.newPage()
   const errors=[]
   p.setDefaultTimeout(16000)
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
   p.on('console',m=>{if(m.type()==='error'&&/Shader|WebGL|Uncaught/.test(m.text())){errors.push(m.text());console.log(m.text().slice(0,400))}})
   const tap=async s=>{
     if(phone)await p.tap(s)
     else await p.click(s)
     if(s==='#workSave'||s==='#workDiscard')await p.waitForSelector('#creatorPage[aria-busy]',{state:'detached'})
   },wait=ms=>p.waitForTimeout(ms)
   const shot=async name=>files.submit('.work/next/'+name+'.png',await p.screenshot())
   try{
     // These previews exercise offline behavior, including against a local URL.
     if(url&&new URL(url).hostname==='127.0.0.1'){
       await p.addInitScript(()=>{if(window===top)localStorage.setItem('guanluo:flash-chat','off')})
       await p.route(/\/(?:sleep\/)?chat$/,r=>r.abort())
     }
     if(init)await p.addInitScript(init)
     if(setup)await setup(p)
     await p.goto(url||new URL('../dist/index.html',import.meta.url).href,{timeout:100000})
     if(url&&process.env.RELOAD_OFFLINE){
       await p.waitForFunction(()=>document.querySelector('#cacheState')?.textContent.includes('离线就绪'),null,{timeout:160000})
       await p.context().setOffline(true)
       assert((await p.reload()).fromServiceWorker())
     }
     await p.waitForSelector('#loading',{state:'hidden'})
     if(process.env.GUANLUO_GROUP_BROWSER){
       await p.evaluate(async()=>{
         await document.fonts.ready
         await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))
       })
     }else await wait(700)
     const ask=async text=>{await p.fill('#pocketQuery',text);await tap('#pocketForm button')}
     await run({p,tap,wait,shot,ask})
     assert.deepEqual(errors,[])
     console.log('通过',process.argv[1].split('/').pop(),p.viewportSize())
   }catch(e){await shot('failed-'+process.argv[1].split('/').pop().split('.')[0]).catch(()=>{});throw e}
 }
}
