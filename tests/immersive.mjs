import {chromium,devices} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({...devices[process.env.DEVICE||'iPhone 13'],deviceScaleFactor:1})
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(12000)
 const tap=s=>p.tap(s),wait=ms=>p.waitForTimeout(ms)
 await p.goto(process.argv[2]||new URL('../dist/index.html',import.meta.url).href,{timeout:90000})
 await p.waitForSelector('#loading',{state:'hidden'})
 await wait(800)
 for(const id of ['abdomen','face','chest','foot','hand']){
  await tap('#pins [data-region='+id+']')
  await wait(850)
  const scale=parseInt(await p.textContent('#scale'))
  console.log(id,scale)
  assert(scale>125)
  await tap('#closeViews [data-view=rear]')
  await wait(750)
  assert.equal(await p.textContent('#viewSide'),'背面')
  await tap('#closeViews [data-view=reset]')
  if(id!=='hand'){await tap('#home');await wait(700)}
 }
 // next
 assert.deepEqual(errors,[])
}finally{await browser.close()}
