import {chromium} from './chrome.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({offline:true,viewport:{width:1440,height:900}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message)&&console.log(e.message.slice(0,180)))
 p.setDefaultTimeout(10000)
 await p.goto(pathToFileURL('dist/index.html').href)
 await p.waitForFunction(()=>document.querySelector('#loading').hidden)
 async function search(name){
   await p.fill('#query',name)
   await p.press('#query','Enter')
   await p.waitForTimeout(850)
 }
 await search('龈交')
 const original=await p.innerText('#scale')
 await p.click('#localDetail')
 await p.waitForSelector('#localAnatomy canvas')
 assert.match(await p.innerText('#localAnatomy'),/上牙龈候选/)
 await p.keyboard.press('Escape')
 await p.waitForSelector('#localAnatomy',{state:'detached'})
 await p.waitForTimeout(300)
 assert.equal(await p.innerText('#scale'),original)
 await p.emulateMedia({reducedMotion:'reduce'})
 await search('跗阳')
 await p.click('#localDetail')
 await p.waitForSelector('#localAnatomy canvas')
 assert.match(await p.innerText('#localAnatomy'),/跟腱示意/)
 await p.click('#localAnatomy [data-close]')
 await p.click('#autoTissue')
 assert.match(await p.innerText('#tissueArea'),/踝部.*跟腱/)
 await search('龈交')
 assert.match(await p.innerText('#tissueArea'),/头面/)
 await p.click('#autoTissue')
 assert.equal(await p.locator('#tissueArea').count(),0)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
