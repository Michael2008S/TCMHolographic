import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {preview} from './preview.mjs'
import {empty} from '../tools/functional-cases.mjs'
import {envelope} from '../tools/review-notes.mjs'
import {sheet} from '../tools/field-study.mjs'
import {blankWork,mark,exportChecks} from '../tools/group-work.mjs'
const url=new URL('../release/review/groups.html',import.meta.url).href
const catalog=JSON.parse(await readFile('release/review/groups.json'))
const {groups,version,build,digest}=catalog
const packets=[]
for(const phone of [true,false])await preview(async({p,tap,shot})=>{
 const choose=async g=>phone?p.selectOption('#choose',g.id):tap('#list button[data-group="'+g.id+'"]')
 const upload=async d=>{
   await p.setInputFiles('#file',{name:'check.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(d))})
   await p.waitForFunction(()=>!document.querySelector('#preview').hidden||document.querySelector('#notice').innerText.includes('无法读入'))
 }
 const save=async id=>{
   const [download]=await Promise.all([p.waitForEvent('download'),tap(id)])
   return JSON.parse(await readFile(await download.path(),'utf8'))
 }
 const width=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'有横向溢出')
 assert((await p.innerText('#revision')).includes(build))
 assert.equal(await p.locator('#list > button').count(),13)
 assert.match(await p.innerText('#totals'),/待核材料\s*86/)
 await width()
 if(phone)assert(await p.evaluate(()=>document.querySelector('#name').getBoundingClientRect().bottom<=innerHeight))
 else assert(await p.evaluate(()=>[...document.querySelectorAll('#list button')].every(b=>b.scrollHeight<=b.clientHeight+1)))
 await shot('group-review-'+(phone?320:1280))
 for(const g of groups){
   await choose(g)
   assert.equal(await p.innerText('#name'),g.title)
   assert.equal(await p.locator('[data-check]').count(),g.facets.filter(f=>!f.absent).length)
   assert.equal(await p.getAttribute('#views a:first-child','href'),'atlas.html'+g.hash)
   await p.evaluate(()=>document.querySelectorAll('#facets details').forEach(el=>el.open=true))
   const links=await p.locator('#facets a').evaluateAll(as=>as.map(a=>a.getAttribute('href')))
   assert.deepEqual(links,g.facets.flatMap(f=>f.rows.map(r=>r[2]).filter(Boolean)))
   await width()
 }
 await choose(groups[0])
 await p.selectOption('[data-check=source]','source')
 const before=await save('#save')
 assert.equal(before.checks[0].choice,'source')
 const old=blankWork(),g=groups[0]
 for(const f of g.facets)mark(catalog,old,g,f,'checked')
 const previous=exportChecks(catalog,old)
 previous.build='01230abcde'
 for(const r of previous.checks){
   r.build=previous.build
   if(/\/(en|rights)$/.test(r.key))r.stamp='5'.repeat(64)
 }
 await upload(previous)
 assert.match(await p.innerText('#description'),/可补 4.*冲突 1.*材料已变 2/s)
 await tap('#cancel')
 assert.deepEqual(await save('#save'),before)
 await upload(previous)
 await p.selectOption('[data-check=source]','rights')
 assert(await p.isHidden('#preview'))
 await upload(previous)
 await tap('#confirm')
 assert.equal(await p.inputValue('[data-check=source]'),'rights')
 assert.equal(await p.inputValue('[data-check=quote]'),'checked')
 assert.equal(await p.inputValue('[data-check=en]'),'')
 assert.equal(await p.locator('#facets .warning').count(),2)
 await upload(previous)
 await tap('#override')
 await tap('#confirm')
 assert.equal(await p.inputValue('[data-check=source]'),'checked')
 const data=empty(version,build)
 data.results[g.id]=2
 data.results[groups[1].id]=3
 data.context=2
 await upload({...data,build:'0123456789'})
 assert(await p.isHidden('#preview'))
 await upload(data)
 await tap('#confirm')
 const key=g.keys[0]
 const privateText='PRIVATE<img src="https://example.invalid/" onerror="throw 1">'
 const notes=envelope(digest,new Map([[key,{key,stage:'change',basis:'PRIVATE',comment:privateText,updated:12}]]))
 await upload(notes)
 await tap('#confirm')
 await tap('#issues summary')
 assert((await p.innerText('.private')).includes(privateText))
 assert.equal(await p.locator('#issues img').count(),0)
 const d=sheet(version,build)
 d.people[0].findPair=1;d.phones.ios.pairLink=1
 await upload(d)
 await tap('#confirm')
 assert.match(await p.innerText('#figures'),/找到对读 1 \/ 1.*次日续读 未观察.*iPhone.*通过.*Android.*未测/s)
 await p.selectOption('#filter','needsChanges')
 assert.equal(await p.locator('#list button').count(),1)
 await p.selectOption('#filter','stale')
 assert.equal(await p.locator('#list button').count(),1)
 await p.evaluate(()=>scrollTo(0,0))
 await width()
 await shot('group-observation-'+(phone?320:1280))
 const result=await save('#report')
 assert.doesNotMatch(JSON.stringify(result),/PRIVATE|people|comment|basis|updated/)
 assert.equal(result.groups[0].test,'不符合')
 assert.equal(result.groups[0].reviewed,5)
 assert.equal(result.groups[0].stale,2)
 assert(result.groups[0].formalPending.length>0)
 const checked=await save('#save')
 assert.equal(checked.checks.length,5)
 await p.reload()
 assert.equal(await p.evaluate(()=>localStorage.length),0)
 await upload(checked)
 await tap('#confirm')
 assert.equal(await p.inputValue('[data-check=quote]'),'checked')
 assert.equal((await save('#report')).groups[0].test,'未测')
 assert.deepEqual(packets,[])
},{url,phone,offline:true,viewport:phone?{width:320,height:630}:{width:1280,height:840},
 setup:p=>p.on('request',r=>{if(/^https?:/.test(r.url()))packets.push(r.url())})})
