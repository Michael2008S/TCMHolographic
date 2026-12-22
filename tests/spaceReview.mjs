import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'

await preview(async({p,tap,shot})=>{
 const calls=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))calls.push(r.url())})
 const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)
 assert.match(await p.innerText('#summary'),/12.*11.*4 ＋ 5/)
 assert.equal(await p.locator('#where option').count(),39)
 assert.equal(await p.inputValue('#where'),'FJ2943')
 const section=async name=>assert.equal(await p.getAttribute('nav [aria-pressed=true]','data-which'),name)
 await section('lung')
 await p.selectOption('#where','FJ2940')
 assert.match(await p.innerText('#reason'),/斜向投影/)
 await p.selectOption('#action','source')
 await p.fill('#note','复查原件')
 await tap('#coordsToggle')
 assert.match(await p.innerText('#coords'),/branchFace/)
 assert(await fits())
 await tap('[data-which=wrist]')
 assert.match(await p.innerText('#sources'),/ZA-.*原始面.*简化面/s)
 await section('wrist')
 assert(await p.isVisible('#plot'))
 assert(await p.locator('#plot').evaluate(el=>{
   const pixels=el.getContext('2d').getImageData(0,0,352,352).data
   const points=[0,0]
   for(let i=0;i<pixels.length;i+=4){
     if(pixels[i]===255&&pixels[i+1]===194)points[0]++
     if(pixels[i]===68&&pixels[i+1]===217)points[1]++
   }
   return points.every(n=>n>50)
 }))
 assert(await fits())
 await tap('#next');await tap('#next')
 assert.match(await p.innerText('#reason'),/未采到/)
 await tap('[data-which=hip]')
 await p.selectOption('#where','hip-R-3')
 assert.match(await p.innerText('#heading'),/右腰髋/)
 await p.fill('#note','<b>仅供复查</b>')
 const wait=p.waitForEvent('download')
 await tap('#save')
 const draft=JSON.parse(await readFile(await (await wait).path(),'utf8'))
 assert.equal(draft.items.length,39)
 assert.equal(draft.items.find(r=>r.key==='FJ2940').action,'source')
 await p.reload()
 const load=async v=>{
   await p.setInputFiles('#file',{name:'space.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))})
   await p.waitForFunction(()=>document.querySelector('#status').textContent.length>0)
 }
 await load({...draft,stamp:'x'})
 assert.match(await p.innerText('#status'),/不符/)
 await load(draft);await tap('#cancel')
 await load(draft);await p.fill('#note','新说明')
 assert(await p.isHidden('#apply'))
 await load(draft);await tap('#apply')
 await p.selectOption('#where','hip-R-3')
 assert.equal(await p.inputValue('#note'),'<b>仅供复查</b>')
 await p.setViewportSize({width:1280,height:980})
 await section('hip')
 await p.evaluate(()=>scrollTo(0,0))
 await shot('space-review')
 await p.selectOption('#where','FJ2940')
 await section('lung')
 assert.equal(await p.inputValue('#note'),'复查原件')
 await tap('#link')
 await p.waitForSelector('#fitCanvas')
 await p.waitForFunction(()=>document.querySelector('#branch')?.value==='FJ2940')
 assert.equal(await p.inputValue('#lobe'),'FMA7370')
 assert.deepEqual(calls,[])
},{phone:false,offline:true,url:new URL('../release/review/space.html',import.meta.url).href,viewport:{width:320,height:650}})
