import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'

const url=new URL('../release/review/contribution.html',import.meta.url)
const template=JSON.parse(await readFile(new URL('contribution.json',url),'utf8'))
await preview(async({p,tap,shot})=>{
 const calls=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))calls.push(r.url())})
 const count=async n=>{
   assert.equal(await p.locator('#results li').count(),13)
   assert.equal(await p.locator('#results li.changed').count(),n)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 const download=async id=>{
   const event=p.waitForEvent('download')
   await tap(id)
   return JSON.parse(await readFile(await (await event).path(),'utf8'))
 }
 const upload=async v=>{
   await p.setInputFiles('#file',{name:'建议.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))})
   await p.waitForFunction(()=>document.querySelector('#message').textContent.length>0)
 }
 await count(0)
 assert.equal(await p.innerText('#line'),template.line)
 assert.deepEqual(await download('#download'),template)
 await tap('[data-sample=en]')
 await count(1)
 assert.match(await p.innerText('#results li.changed'),/重核.*英语导读、授权范围/)
 const next=await download('#download')
 assert.notEqual(next.proposed.en,template.proposed.en)
 await tap('[data-sample=model]')
 await count(2)
 const report=await download('#report')
 assert.deepEqual(report.groups.filter(g=>g.affected.length).map(g=>g.id),['413-fingers','414-bridge'])
 await tap('[data-sample=rights]')
 await count(11)
 await upload({...next,approved:true})
 assert.match(await p.innerText('#message'),/不符/)
 await count(11)
 await upload(next)
 await tap('#cancel')
 await count(11)
 await upload(next)
 await p.fill('#text-en','Test')
 assert(await p.isHidden('#apply'))
 await upload(next)
 await tap('#apply')
 await count(1)
 await p.fill('#text-en','<img onerror=alert(1)>')
 assert(await p.isDisabled('#download'))
 assert.equal(await p.locator('img').count(),0)
 await tap('[data-sample=model]')
 await p.setViewportSize({width:1260,height:960})
 await shot('contribution-impact')
 await p.reload()
 await count(0)
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 assert.deepEqual(calls,[])
},{url:url.href,offline:true,phone:false,viewport:{width:320,height:670}})
