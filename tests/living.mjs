import {chromium,devices} from 'playwright'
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
 await p.goto(process.argv[2]||new URL('../dist/index.html',import.meta.url).href,{timeout:100000})
 if(process.argv[2]){
  await p.waitForFunction(()=>document.querySelector('#cacheState')?.textContent.includes('离线就绪'),null,{timeout:160000})
  await p.context().setOffline(true)
  assert((await p.reload()).fromServiceWorker())
 }
 await p.waitForSelector('#loading',{state:'hidden'})
 await wait(850)
 const shot=async id=>p.screenshot({path:'.work/phase-'+id+'.png'})
 await tap('#slowPulse')
 assert.equal(await p.getAttribute('#slowPulse','aria-pressed'),'true')
 const sample=()=>p.screenshot({clip:{x:146,y:194,width:94,height:152}})
 const moving=await sample()
 await wait(850)
 assert(!moving.equals(await sample()))
 await tap('#pulse')
 await p.waitForSelector('#pulse[aria-pressed=false]')
 await wait(1200)
 await shot('rhythm')
 const still=await sample()
 await wait(600)
 await shot('rhythm2')
 assert(still.equals(await sample()))
 assert.deepEqual(errors,[])
 console.log('动态人体交互验证通过')
}finally{await browser.close()}
