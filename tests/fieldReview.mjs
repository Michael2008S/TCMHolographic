import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import '../tools/field-kit.mjs'
import {sheet,phoneTasks} from '../tools/field-study.mjs'

const url=new URL('../release/acceptance/index.html',import.meta.url).href
await preview(async({p,shot})=>{
 const packets=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))packets.push(r.url())})
 const data=sheet(await p.innerText('#version'),await p.innerText('#build'))
 for(const row of Object.values(data.phones)){
   for(const [key,,choices] of phoneTasks)row[key]=choices?1:key==='ms'?1900:60
 }
 for(const person of data.people.slice(0,2))person.motion=1
 const upload=value=>p.setInputFiles('#file',{name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))})
 await upload(data)
 await p.click('#confirm')
 const decision=()=>p.getAttribute('.decision','data-action')
 const choose=(key,n)=>p.selectOption('[data-check='+key+']',String(n))
 assert.equal(await decision(),'observe')
 for(const key of ['feedback','source','spatial','ios','android'])await choose(key,1)
 assert.equal(await decision(),'consider')
 await choose('spatial',2)
 assert.equal(await decision(),'hold')
 await choose('android',2)
 assert.equal(await decision(),'repair')
 assert.match(await p.innerText('#deviceAdvice'),/Android 重开遇阻.*胸骨柄/)
 await choose('android',1)
 await choose('spatial',1)
 assert.equal(await decision(),'consider')
 await p.locator('[data-field=high]').first().fill('42')
 assert.equal(await decision(),'repair')
 assert.equal(await p.inputValue('[data-check=ios]'),'0')
 assert.equal(await p.inputValue('[data-check=android]'),'1')
 await p.locator('[data-field=high]').first().fill('')
 assert.equal(await decision(),'measure')
 assert.match(await p.textContent('#deviceGaps'),/iPhone 高清 FPS/)
 await p.locator('[data-field=high]').first().fill('60')
 assert.equal(await decision(),'check')
 await p.locator('[data-field=motion]').nth(2).selectOption('1')
 assert.equal(await decision(),'observe')
 await choose('feedback',1)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.locator('#priorities legend').scrollIntoViewIfNeeded()
 await shot('field-recheck-synthetic')
 await p.locator('[data-field=motion]').nth(1).selectOption('0')
 await p.locator('[data-field=motion]').nth(2).selectOption('0')
 assert.equal(await p.locator('[data-check]').count(),0)
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 assert.deepEqual(packets,[])
},{url,offline:true,viewport:{width:320,height:599}})
