import {chromium} from './chrome.mjs'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {compareChecklist,readPrevious} from '../tools/review-diff.mjs'

const current=JSON.parse(await readFile('.work/review.json','utf8'))
const prior=structuredClone(current)
prior.digest='a'.repeat(64)
const edited=prior.rows.find(r=>r.key==='graph/G31')
edited.description='<img src=x onerror=alert(1)>旧版用语'
const gone=prior.rows.find(r=>r.key==='motion/valves')
gone.key='motion/old-example'
prior.missing[prior.missing.indexOf('motion/valves')]=gone.key
const file=data=>({name:'review.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
const browser=await chromium.launch({channel:'chrome'})
await mkdir('.work/next',{recursive:true})
try{
 for(const width of [320,1280]){
   const p=await browser.newPage({viewport:{width,height:850},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(new URL('../.work/review.html',import.meta.url).href)
   await p.fill('#q','graph/G31')
   await p.fill('#noteText','当前意见')
   await p.click('#clear')
   await p.click('#comparison summary')
   await p.setInputFiles('#oldList',file(prior))
   await p.waitForSelector('#diffKind')
   assert.match(await p.innerText('#diffStatus'),/新增 1 · 内容修改 1 .*移除 1/)
   await p.click('#retired summary')
   assert.match(await p.innerText('#retired'),/motion\/old-example/)
   await p.selectOption('#diffKind','linked')
   assert(await p.locator('[data-key="shot/relation/G31"]').count())
   await p.selectOption('#diffKind','edited')
   await p.click('.diffDetail summary')
   assert.match(await p.innerText('.diffDetail'),/旧版用语/)
   assert.equal(await p.locator('img').count(),0)
   assert.equal(await p.inputValue('#noteText'),'当前意见')
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   await p.setInputFiles('#oldList',file({notes:[]}))
   await p.waitForFunction(()=>document.getElementById('diffError').textContent.includes('保留'))
   assert.equal(await p.inputValue('#diffKind'),'edited')
   assert.equal(await p.inputValue('#noteText'),'当前意见')
   const [download]=await Promise.all([p.waitForEvent('download'),p.click('#export')])
   const csv=await readFile(await download.path(),'utf8')
   assert(csv.includes(prior.digest)&&csv.includes('内容修改')&&!csv.includes('旧版用语'))
   await p.click('#clearDiff')
   assert(await p.isHidden('#diffKind'))
   if(process.argv[2]){
     const diff=compareChecklist(current.rows,readPrevious(await readFile(process.argv[2],'utf8')))
     await p.setInputFiles('#oldList',process.argv[2])
     await p.waitForSelector('#diffKind')
     await p.selectOption('#diffKind','added')
     assert.equal(await p.locator('#items button').count(),diff.counts.added)
     await p.locator('#comparison').scrollIntoViewIfNeeded()
     await p.screenshot({path:'.work/next/compare-review-'+width+'.png'})
     console.log('与既往包比对',diff.counts)
   }
   await p.reload()
   assert(await p.isHidden('#diffKind'))
   await p.fill('#q','graph/G31')
   assert.equal(await p.inputValue('#noteText'),'当前意见')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('通过清单变动、引用、旧数据隔离与本机记录保留',width)
 }
}finally{await browser.close()}
