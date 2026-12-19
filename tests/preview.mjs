import {chromium,devices} from 'playwright'
import {mkdir} from 'node:fs/promises'
import {basename} from 'node:path'
import assert from 'node:assert/strict'

async function runCase(browser,run,{phone=true,init,setup,url=process.env.PREVIEW_URL,viewport,offline=!url}={}){
 let context,p,shot,failed=false
 const script=basename(process.argv[1]||'preview.mjs')
 try{
   context=await browser.newContext({...(phone?devices[process.env.DEVICE||'iPhone 13']:{viewport:{width:1440,height:900}}),...(viewport?{viewport}:{}),deviceScaleFactor:1,offline})
   p=await context.newPage()
   const errors=[]
   p.setDefaultTimeout(16000)
   p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
   p.on('console',m=>{if(m.type()==='error'&&/Shader|WebGL|Uncaught/.test(m.text())){errors.push(m.text());console.log(m.text().slice(0,400))}})
   const tap=s=>phone?p.tap(s):p.click(s),wait=ms=>p.waitForTimeout(ms)
   shot=name=>p.screenshot({path:'.work/next/'+name+'.png'})
   if(init)await p.addInitScript(init)
   if(setup)await setup(p)
   await p.goto(url||new URL('../dist/index.html',import.meta.url).href,{timeout:100000})
   if(url&&process.env.RELOAD_OFFLINE){
     await p.waitForFunction(()=>document.querySelector('#cacheState')?.textContent.includes('离线就绪'),null,{timeout:160000})
     await p.context().setOffline(true)
     assert((await p.reload()).fromServiceWorker())
   }
   await p.waitForSelector('#loading',{state:'hidden'})
   await wait(700)
   const ask=async text=>{await p.fill('#pocketQuery',text);await tap('#pocketForm button')}
   await run({p,tap,wait,shot,ask,phone,viewport})
   assert.deepEqual(errors,[])
   console.log('通过',script,p.viewportSize())
 }catch(error){
   failed=true
   if(shot)await shot('failed-'+script.split('.')[0]).catch(()=>{})
   throw error
 }finally{try{await context?.close()}catch(error){if(!failed)throw error}}
}

export async function preview(run,options={}){
 const cases=Array.isArray(options)?options:[options]
 if(!cases.length)throw new TypeError('preview requires at least one option')
 await mkdir('.work/next',{recursive:true})
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
 try{
   for(const option of cases)await runCase(browser,run,option)
 }catch(error){
   await browser.close().catch(()=>{})
   throw error
 }
 await browser.close()
}
