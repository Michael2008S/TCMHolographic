import {chromium} from 'playwright'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const url=new URL('../.work/review.html',import.meta.url).href
const stats=JSON.parse(await readFile('.work/review.json'))
const browser=await chromium.launch({channel:'chrome'})
await mkdir('.work/next',{recursive:true})
try{
 for(const width of [1366,320]){
   const p=await browser.newPage({viewport:{width,height:880},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   p.on('dialog',d=>d.accept())
   await p.goto(url)
   const download=async selector=>{
     const [file]=await Promise.all([p.waitForEvent('download'),p.click(selector)])
     return readFile(await file.path(),'utf8')
   }
   await p.fill('#q','graph/R04')
   assert.match(await p.innerText('#view h2'),/腕后/)
   await p.selectOption('#noteStage','source')
   await p.fill('#noteBasis','灵枢 · 经脉第十，腕后段')
   await p.fill('#noteText','请核对整理稿版本和原文位置。')
   assert.match(await p.innerText('#noteState'),/已存本机/)
   await p.screenshot({path:'.work/next/notes'+width+'.png'})
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   await p.click('[data-go="story/first-walk"]')
   await p.fill('#noteText','=1+1\n<img src=x>')
   await p.reload()
   await p.selectOption('#noteFilter','marked')
   assert.equal(await p.locator('#items button').count(),2)
   await p.click('[data-key="story/first-walk"]')
   assert.equal(await p.inputValue('#noteText'),'=1+1\n<img src=x>')
   assert.equal(await p.locator('img').count(),0)
   const csv=await download('#export')
   assert(csv.includes("'=1+1")&&csv.includes('请核对整理稿'))
   await p.selectOption('#noteFilter','source')
   assert.equal(await p.locator('#items button').count(),1)
   assert.equal(await p.inputValue('#noteBasis'),'灵枢 · 经脉第十，腕后段')
   assert.match(await p.innerText('#view code'),/待核对/)
   const out=JSON.parse(await download('#downloadNotes'))
   assert.equal(out.digest,stats.digest)
   assert.equal(out.notes.length,2)
   assert(!Object.hasOwn(out,'approved'))
   await p.click('#dropNote')
   assert.equal(await p.locator('#items button').count(),0)
   await p.click('#clear')
   assert.equal(await p.locator('#items button').count(),stats.missing.length)
   await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new Error('QuotaExceededError')}})
   await p.fill('#noteText','尚未写入本机')
   assert.match(await p.innerText('#noteState'),/请及时导出/)
   assert((await download('#downloadNotes')).includes('尚未写入本机'))
   assert.deepEqual(errors,[])
   await p.close()
   console.log('逐条意见、断网恢复、筛选、备份与异常存储通过',width)
 }
}finally{await browser.close()}
