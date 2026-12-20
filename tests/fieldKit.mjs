import {cases} from '../tools/functional-cases.mjs'
import {preview} from './preview.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import '../tools/field-kit.mjs'
import {checked} from '../tools/field-study.mjs'
const guide=await readFile('release/acceptance/review.md','utf8')
assert.doesNotMatch(guide,/\]\((?:supplementary-models|review-center)\.md\)/)
for(const name of ['lobe-fit','surface'])assert(guide.includes('review/'+name+'.html'))
const url=new URL('../release/acceptance/index.html',import.meta.url).href
await preview(async({p,shot})=>{
 const packets=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))packets.push(r.url())})
 const separate=async()=>{
   const links=await p.locator('a').evaluateAll(links=>links.map(a=>a.target))
   assert(links.length>=2&&links.every(target=>target==='_blank'))
 }
 await separate()
 assert.equal(await p.locator('#people fieldset').count(),5)
 assert.equal(await p.locator('#phones fieldset').count(),2)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.match(await p.innerText('#result'),/0 \/ 5/)
 await shot('field-mobile')
 for(const k of ['wrist','explain','link','peer'])await p.locator('[data-field='+k+']').first().selectOption('1')
 assert.match(await p.innerText('#result'),/完整观察 1 \/ 5/)
 const d=p.waitForEvent('download')
 await p.click('#download')
 const buffer=await readFile(await (await d).path())
 const v=checked(JSON.parse(buffer),await p.innerText('#version'),await p.innerText('#build'))
 assert.equal(v.people[0].wrist,1)
 // A slow local read must not overwrite edits or revive an old confirmation.
 await p.evaluate(()=>{
   const original=File.prototype.text
   File.prototype.text=function(){
     File.prototype.text=original
     return new Promise(resolve=>{window.finishReading=async()=>resolve(await original.call(this))})
   }
 })
 await p.setInputFiles('#file',{name:'slow.json',mimeType:'application/json',buffer})
 await p.waitForFunction(()=>typeof window.finishReading==='function')
 await p.locator('[data-field=wrist]').first().selectOption('2')
 await p.evaluate(async()=>{await window.finishReading();await new Promise(resolve=>setTimeout(resolve,0))})
 assert(await p.isHidden('#confirm'))
 assert.equal(await p.locator('[data-field=wrist]').first().inputValue(),'2')
 assert.match(await p.innerText('#notice'),/仅保留在本页/)
 await p.reload()
 assert.match(await p.innerText('#result'),/0 \/ 5/)
 await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer})
 await p.click('#confirm')
 assert.match(await p.innerText('#result'),/完整观察 1 \/ 5/)
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 await p.goto(new URL('functional.html',url).href)
 await separate()
 assert.equal(await p.locator('article').count(),cases.length)
 assert.deepEqual(await p.locator('article').evaluateAll(list=>list.map(el=>el.id)),cases.map(([id])=>id))
 assert.match(await p.innerText('#cases'),/V3\.8\.1[\s\S]+V3\.9[\s\S]+V4\.0[\s\S]+完成一项新手贡献/)
 assert.equal(await p.innerText('#build'),v.build)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const first='article[id="34-side"] select'
 await p.selectOption('#environment','1')
 await p.selectOption(first,'2')
 await p.selectOption('#filter','2')
 assert.equal(await p.locator('article:visible').count(),1)
 await shot('functional-320')
 const pending=p.waitForEvent('download')
 await p.click('#export')
 const downloaded=await readFile(await (await pending).path())
 const rows=JSON.parse(downloaded)
 assert.equal(rows.context,1)
 assert.equal(rows.results['34-side'],2)
 assert.equal(Object.keys(rows.results).length,cases.length)
 await p.reload()
 const upload=data=>p.setInputFiles('#file',{name:'sheet.json',mimeType:'application/json',buffer:data})
 await upload(Buffer.from(JSON.stringify({...rows,build:'different'})))
 await p.getByText(/构建编号不匹配/).waitFor()
 assert(await p.isHidden('#replace'))
 await upload(downloaded)
 await p.waitForSelector('#replace')
 assert.equal(await p.inputValue(first),'0')
 await p.selectOption(first,'1')
 assert(await p.isHidden('#replace'))
 await upload(downloaded)
 await p.click('#replace')
 assert.equal(await p.inputValue(first),'2')
 assert.equal(await p.inputValue('#environment'),'1')
 await p.setViewportSize({width:1350,height:860})
 await shot('functional-1350')
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 assert.deepEqual(packets,[])
},{url,offline:true,viewport:{width:320,height:568}})
