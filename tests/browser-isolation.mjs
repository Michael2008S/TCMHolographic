// Only run in a browser job. Verify isolation on the same origin and same server.
import assert from 'node:assert/strict'
import {groupBrowser,openBrowser} from './browser-pool.mjs'
const pool=await groupBrowser('core')
try{
 for(const write of [true,false]){
   const browser=await openBrowser(pool.wsEndpoint())
   try{
     const context=await browser.newContext()
     const page=await context.newPage()
     await page.route('**/*',route=>route.fulfill({body:'OK',contentType:'text/html'}))
     await page.goto('http://127.0.0.1/')
     assert.equal(await page.evaluate(()=>localStorage.getItem('marker')),null)
     assert.deepEqual(await context.cookies(),[])
     if(write)await page.evaluate(()=>{localStorage.setItem('marker','1');document.cookie='state=1'})
   }finally{await browser.close()}
 }
}finally{await pool.close()}
