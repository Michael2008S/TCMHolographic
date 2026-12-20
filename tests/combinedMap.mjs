import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import {pathKey} from '../src/networkPaths.js'
import {pathBetween} from '../src/graph.js'
import assert from 'node:assert/strict'

const paths=[['肺','大肠'],['LU7','大肠'],['肺','心'],['ST1','胃']].map(([from,to])=>({from,to,side:'R',via:pathBetween(from,to).map(e=>e.id)}))
for(const phone of [true,false])await preview(async({p,tap,shot})=>{
 const saved=JSON.stringify(paths)
 await p.evaluate(([key,json])=>{localStorage.setItem(key,json)},[pathKey,saved])
 await tap('#saved')
 await tap('#combinePaths')
 assert.equal(await p.locator('#combined input:checked').count(),0)
 await tap('#allPaths')
 assert.match(await p.textContent('#combineCount'),/4 条路径.*2 组/)
 await tap('#nonePaths')
 assert.equal(await p.locator('#combined svg').count(),0)
 for(let i=0;i<3;i++)await tap('#combined input[value="'+i+'"]')
 assert.match(await p.textContent('#combineCount'),/3 条路径.*5 个概念.*1 组/)
 assert.equal(await p.locator('#combineResult details').count(),4)
 await p.locator('.mapFrame').scrollIntoViewIfNeeded()
 assert(await p.locator('.mapFrame').evaluate(el=>el.scrollWidth===el.clientWidth))
 await shot('combined-'+Number(phone))
 await tap('#scaleMap')
 assert(await p.locator('.mapFrame').evaluate(el=>el.scrollWidth>el.clientWidth))
 await tap('#scaleMap')
 assert(await p.evaluate(()=>document.querySelector('#dialog').scrollWidth<=document.querySelector('#dialog').clientWidth+1))
 const source=p.locator('#combineResult details').filter({hasText:'G31'})
 await source.locator('summary').click()
 assert.match(await source.innerText(),/肺 → 大肠.*表里/)
 assert.match(await source.locator('a').getAttribute('href'),/^https:/)
 for(const f of ['svg','png']){
   const complete=p.waitForEvent('download')
   await tap('[data-map-export='+f+']')
   const file=await complete
   assert(file.suggestedFilename().endsWith('.'+f))
   const bytes=await readFile(await file.path())
   if(f==='png'){
     assert.equal(bytes.toString('ascii',1,4),'PNG')
     assert(bytes.readUInt32BE(16)>=1000&&bytes.readUInt32BE(20)>1000)
   }else{
     const text=bytes.toString()
     assert(text.includes('G31')&&text.includes('列缺')&&!text.includes('承泣'))
     assert.equal(await p.evaluate(t=>new DOMParser().parseFromString(t,'image/svg+xml').querySelectorAll('parsererror').length,text),0)
   }
 }
 await tap('#backPaths')
 assert.equal(await p.locator('[data-saved-path]').count(),4)
 await tap('#combinePaths')
 await tap('#combined input[value="1"]')
 await tap('[data-map-path="0"]')
 await p.waitForSelector('#net3d[aria-pressed=true]')
 await tap('.netPoint[data-net-point=LU7]')
 assert.match(await p.innerText('#netSide'),/右侧/)
 assert.equal(await p.evaluate(k=>localStorage.getItem(k),pathKey),saved)
},{phone})
