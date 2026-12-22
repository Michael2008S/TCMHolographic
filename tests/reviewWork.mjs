import {chromium} from './chrome.mjs'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {parseNotes} from '../tools/review-notes.mjs'
const {rows,digest}=JSON.parse(await readFile('.work/review.json','utf8'))
const all=new Map(rows.map(row=>[row.key,row]))
const browser=await chromium.launch({channel:'chrome'})
await mkdir('.work/next',{recursive:true})
try{
 for(const width of [320,1280]){
   const p=await browser.newPage({viewport:{width,height:820},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(new URL('../.work/review.html',import.meta.url).href)
   const download=async selector=>{
     const [file]=await Promise.all([p.waitForEvent('download'),p.click(selector)])
     return readFile(await file.path(),'utf8')
   }
   const count=()=>p.locator('#items button').count()
   for(const role of ['medical','spatial','rights']){
     await p.selectOption('#roleFilter',role)
     assert.equal(await count(),rows.filter(r=>r.roles.includes(role)&&!r.ready).length)
   }
   await p.selectOption('#area','motion')
   assert.equal(await count(),1)
   assert.match(await p.innerText('#view code'),/motion\/valves/)
   await p.selectOption('#roleFilter','spatial')
   await p.selectOption('#noteFilter','empty')
   await p.click('[data-key="motion/valves"]')
   await p.selectOption('#noteStage','check')
   assert.match(await p.innerText('#noteHint'),/待补依据和意见/)
   assert.match(await p.innerText('#match'),/已移出/)
   await p.fill('#noteBasis','测试用例，瓣膜三帧')
   await p.fill('#noteText','仅验证工作流')
   assert.match(await p.innerText('#noteHint'),/已填全/)
   assert(await p.isDisabled('#workNotes'))
   await p.click(width<500?'#noteNext':'#queueNext')
   assert.doesNotMatch(await p.innerText('#view code'),/motion\/valves/)
   await p.fill('#noteText','遗漏依据样例')
   await p.selectOption('#noteFilter','evidence')
   assert.equal(await count(),1)
   await p.selectOption('#noteFilter','handoff')
   assert.equal(await count(),1)
   assert.match(await p.innerText('#view code'),/待核对/)
   const subset=parseNotes(await download('#workNotes'),digest,all)
   assert.deepEqual([...subset.keys()],['motion/valves'])
   assert.equal(parseNotes(await download('#downloadNotes'),digest,all).size,2)
   const csv=await download('#export')
   assert(csv.includes('专业分工')&&csv.includes('已填全')&&!csv.includes('遗漏依据样例'))
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   await p.locator('#q').scrollIntoViewIfNeeded()
   await p.screenshot({path:'.work/next/review-work-'+width+'.png'})
   await p.click('#clear')
   assert.equal(await p.inputValue('#roleFilter'),'')
   await p.selectOption('#noteFilter','reference')
   assert.equal(await count(),rows.filter(r=>r.refs.some(id=>!all.get('graph/'+id)?.ready)).length)
   await p.evaluate(()=>location.hash='symbol/qi')
   await p.waitForSelector('button[data-key="symbol/qi"][aria-pressed=true]')
   assert.equal(await p.inputValue('#noteFilter'),'')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('通过专业分工、继续核对和筛选交接',width)
 }
}finally{await browser.close()}
