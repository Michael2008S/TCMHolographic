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
 // fixtures
 await p.goto(process.argv[2]||new URL('../dist/index.html',import.meta.url).href,{timeout:100000})
 if(process.argv[2]){
  await p.waitForFunction(()=>document.querySelector('#cacheState')?.textContent.includes('离线就绪'),null,{timeout:160000})
  await p.context().setOffline(true)
  assert((await p.reload()).fromServiceWorker())
 }
 await p.waitForSelector('#loading',{state:'hidden'})
 await wait(850)
 const shot=async id=>p.screenshot({path:'.work/phase-'+id+'.png'})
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
 // next
 assert.deepEqual(errors,[])
}finally{await browser.close()}
