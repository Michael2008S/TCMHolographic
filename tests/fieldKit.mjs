import {preview} from './preview.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import '../tools/field-kit.mjs'
import {checked} from '../tools/field-study.mjs'
const url=new URL('../release/acceptance/index.html',import.meta.url).href
await preview(async({p,shot})=>{
 const packets=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))packets.push(r.url())})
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
 await p.reload()
 assert.match(await p.innerText('#result'),/0 \/ 5/)
 await p.setInputFiles('#file',{name:'test.json',mimeType:'application/json',buffer})
 await p.click('#confirm')
 assert.match(await p.innerText('#result'),/完整观察 1 \/ 5/)
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 assert.deepEqual(packets,[])
},{url,offline:true,viewport:{width:320,height:568}})
