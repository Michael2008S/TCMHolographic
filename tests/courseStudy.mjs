import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import {courseCandidates} from '../tools/course-candidates.mjs'
import '../tools/field-kit.mjs'

await preview(async({p,shot})=>{
 const people=p.locator('#people fieldset')
 const n=1+courseCandidates.findIndex(c=>c.name.includes('LI17')&&c.name.includes('LI20'))
 for(const i of [0,1]){
   const person=people.nth(i)
   const search=person.locator('.courseFilter input')
   await search.fill(i?'迎香 天鼎':'li17 li20')
   const field=person.locator('[data-field=course]')
   assert.equal(await field.locator('option').count(),2)
   await field.selectOption(String(n))
   await search.fill('PRIVATE')
   assert.equal(await field.inputValue(),String(n))
 }
 assert.match(await p.innerText('#priorities'),/重复反馈.*天鼎.*迎香.*扶突 LI18、口禾髎 LI19/s)
 assert.equal(await p.locator('#priorities .compare a').count(),2)
 assert.equal(await p.locator('#priorities details a').count(),2)
 await p.locator('#priorities').scrollIntoViewIfNeeded()
 await shot('synthetic-course-choice')
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const task=p.waitForEvent('download')
 await p.click('#downloadReview')
 const data=await readFile(await (await task).path(),'utf8')
 assert(!/PRIVATE|LI17|LI20|https:|天鼎/.test(data))
 assert.equal(JSON.parse(data).rows[0].key,'course:'+n)
 await p.locator('#people [data-field=course]').first().selectOption('0')
 assert(!await p.isVisible('.decision'))
 assert(await p.isHidden('#downloadReview'))
},{url:new URL('../release/acceptance/index.html',import.meta.url).href,viewport:{width:352,height:710},offline:true})
