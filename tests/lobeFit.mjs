import {chromium} from './chrome.mjs'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 await mkdir('.work/next',{recursive:true})
 const p=await browser.newPage({viewport:{width:1320,height:980},offline:true})
 const errors=[]
 p.on('pageerror',err=>errors.push(err.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.goto(new URL('../release/review/lobe-fit.html',import.meta.url).href)
 await p.waitForSelector('#fitCanvas')
 assert(!(await p.isVisible('#canvasIssue')))
 assert.match(await p.textContent('#summary'),/278.*12.*23/)
 const image=()=>p.locator('#fitCanvas').screenshot()
 const first=await image()
 assert.equal(await p.inputValue('#branch'),'FJ2973')
 assert.match(await p.textContent('#rows'),/10.91/)
 await p.click('[data-axis=x]')
 assert(!first.equals(await image()))
 await p.locator('#shiftX').fill('3.25')
 await p.selectOption('#flag','source')
 await p.click('#zoom')
 await p.click('[data-axis=z]')
 await p.screenshot({path:'.work/next/lobe-fit.png'})
 const wait=p.waitForEvent('download')
 await p.click('#export')
 const draft=JSON.parse(await readFile(await (await wait).path(),'utf8'))
 assert.deepEqual(draft.offsets.FMA7333,[3.25,0,0])
 assert.deepEqual(draft.flags,{FJ2973:'source'})
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 const upload=async d=>{
   await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))})
   await p.waitForFunction(()=>document.querySelector('#result').textContent.length>0)
 }
 await p.click('#reset')
 await upload({...draft,digest:'fake'})
 assert.match(await p.innerText('#result'),/不符/)
 assert.equal(await p.inputValue('#shiftX'),'0')
 await upload(draft)
 await p.waitForSelector('#apply')
 assert.equal(await p.inputValue('#shiftX'),'0')
 await p.locator('#shiftZ').fill('-1')
 assert(!await p.isVisible('#apply'))
 await upload(draft)
 await p.click('#apply')
 assert.equal(await p.inputValue('#shiftX'),'3.25')
 assert.equal(await p.inputValue('#shiftZ'),'0')
 let total=0,axis=0,other=0
 for(const l of await p.locator('#lobe option').evaluateAll(items=>items.map(x=>x.value))){
   await p.selectOption('#lobe',l)
   for(const kind of ['axis','diagonal','all']){
     await p.selectOption('#filter',kind)
     const n=await p.locator('#branch option').count()
     if(kind==='all')total+=n
     else if(kind==='axis')axis+=n
     else other+=n
   }
   await p.click('#next')
   await p.click('#prev')
 }
 assert.deepEqual([total,axis,other],[278,12,11])
 await p.setViewportSize({width:320,height:568})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 await p.screenshot({path:'.work/next/lobe-fit-320.png',fullPage:true})
 await p.reload()
 assert.equal(await p.inputValue('#shiftX'),'0')
 assert.equal(await p.inputValue('#flag'),'')
 assert.deepEqual(errors,[])
 console.log('肺叶复核通过，逐叶核对 278 段、12 个三轴及 11 个斜向候选，离线导入导出与重置正常')
}finally{await browser.close()}
