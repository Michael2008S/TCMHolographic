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
 assert.deepEqual(errors,[])
 assert.deepEqual(external,[])
 console.log('Anonymous trial, incomplete data, costs, failed delivery and offline export passed')
}finally{await browser.close()}
