import {chromium} from './chrome.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:320,height:650},offline:true})
 const external=[],errors=[]
 p.on('request',r=>{if(r.url().startsWith('http'))external.push(r.url())})
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(new URL('../docs/guide-trial.html',import.meta.url).href)
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.match(await p.innerText('output'),/成本待測/)
 const num=(key,n)=>p.fill('[name="'+key+'"]',String(n))
 for(const key of ['manual','assisted']){
   for(const name of ['prepare','revise','review','send'])await num(key+'_'+name,key==='manual'?10:5)
   await num(key+'_model',key==='manual'?0:2)
   await num(key+'_hosting',1)
   await p.selectOption('[name="'+key+'_result"]','合格')
 }
 await num('productionRate',60)
 await num('reviewRate',120)
 assert.match(await p.innerText('output'),/節省 50.0%/)
 await p.selectOption('[name=assisted_result]','接收失敗')
 assert.doesNotMatch(await p.innerText('output'),/50.0%/)
 const receipt=p.waitForEvent('download')
 await p.click('[type=submit]')
 const result=JSON.parse(await readFile(await (await receipt).path(),'utf8'))
 assert.equal(result.saving,null)
 assert.equal(result.stats.assisted.cost,28)
 assert.equal(result.stats.manual.cost,51)
 assert.equal(result.fields.manual_retries,null)
 await p.click('[type=reset]')
 await p.waitForFunction(()=>document.querySelector('output').textContent.includes('成本待測'))
 const good=structuredClone(result)
 Object.assign(good.fields,{assisted_result:'合格',receiver:'V2 Plus',interactive:3.5,source:'是',replay:'需協助'})
 good.stats.assisted.cost=0
 const other=structuredClone(good)
 Object.assign(other.fields,{role:'開發者演練',assisted_model:null,source:'未測',replay:'無測驗'})
 const files=async(...items)=>{
   await p.setInputFiles('#batch',items.map((row,i)=>({name:i+'.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(row))})))
   await p.waitForFunction(()=>document.getElementById('totals').textContent.length>0)
   return p.innerText('#totals')
 }
 const report=await files(result,good,other)
 assert.match(report,/已讀取 3 份/)
 assert.match(report,/合格 1\/2\s+每份合格成本 HK\$56\.00/)
 assert.match(report,/合格 2\/2\s+每份合格成本 HK\$51\.00/)
 assert.match(report,/配對合格且工時可比 1 組，觀絡總工時減少 50\.0%/)
 assert.match(report,/首次可操作中位數 3\.50 秒/)
 assert.match(report,/獨立查原文 1\/1（需協助 0）\s+獨立回看 0\/1（需協助 1）/)
 assert.match(report,/開發者演練[\s\S]+成本待測/)
 assert.match(report,/獨立查原文 未測\s+獨立回看 未測/)
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 assert.match(await files(result),/無合格交付/)
 for(const bad of [{currency:'USD'},{fields:{...result.fields,manual_model:-1}},{fields:{...result.fields,theme:'<b>test</b>'}}]){
   const rejected=await files(good,{...result,...bad})
   assert.match(rejected,/沒有合併/)
   assert.doesNotMatch(rejected,/HK\$|<b>/)
 }
 await p.click('#clearBatch')
 assert.equal(await p.innerText('#totals'),'')
 assert.deepEqual(errors,[])
 assert.deepEqual(external,[])
 console.log('Anonymous trial, incomplete data, costs, failed delivery offline export and aggregated cost per successful delivery passed')
}finally{await browser.close()}
