import {chromium} from './chrome.mjs'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser=await chromium.launch({channel:'chrome'})
const stats=JSON.parse(await readFile('.work/review.json','utf8'))
await mkdir('.work/next',{recursive:true})
try{
 for(const width of [1366,375]){
   const p=await browser.newPage({viewport:{width,height:850},offline:true})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(new URL('../.work/review.html',import.meta.url).href)
   assert.equal(await p.locator('#items button').count(),stats.missing.length)
   assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
   await p.selectOption('#filter','new')
   assert.equal(await p.locator('#items button').count(),stats.rows.filter(r=>r.extended).length)
   await p.selectOption('#area','reading')
   assert.equal(await p.locator('#items button').count(),14)
   const [download]=await Promise.all([p.waitForEvent('download'),p.click('#export')])
   const csv=await readFile(await download.path(),'utf8')
   assert.equal(csv.charCodeAt(0),0xfeff)
   assert.equal(csv.split('\r\n').length,15)
   assert.ok(csv.includes('reading/LU-fork')&&csv.includes(stats.digest))
   await p.click('#clear')
   await p.fill('#q','R09')
   await p.click('[data-key="graph/R09"]')
   assert.match(await p.textContent('#view'),/北京市中医药管理局/)
   await p.screenshot({path:'.work/next/review-'+width+'.png'})
   await p.click('[data-go="question/cough/scope"]')
   assert.match(await p.innerText('#view dl'),/参考答案.*外感与内伤举例.*干扰项/s)
   await p.click('[data-go="graph/R09"]')
   await p.fill('#q','story/first-walk')
   assert.match(await p.innerText('#view dl'),/叠加手骨/)
   await p.fill('#q','GV24+ 印堂')
   assert.match(await p.innerText('#view dl'),/GV24\+ 印堂/)
   await p.fill('#q','graph/R09')
   assert.match(await p.textContent('#view h2'),/咳嗽/)
   await p.fill('#q','nothing-in-this-test')
   assert.match(await p.textContent('#view'),/没有匹配/)
   assert.deepEqual(errors,[])
   await p.close()
   console.log('复核索引断网检索、引用跳转与导出通过',width)
 }
}finally{await browser.close()}
