import assert from 'node:assert/strict'
import {publicAtlas} from '../src/shareLink.js'
import {verseTarget,verseDefault} from '../src/verseLink.js'
import {versePair,pairCount} from '../src/verseCatalog.js'
import {verseKey} from '../src/versePlaces.js'
import {publicDestination} from '../src/receiverPolicy.js'
import {supports} from './compatCatalog.mjs'

// Open the real destination UI offline. A parser accepting a token cannot
// establish that the right words (or the right pair) were actually shown.
export async function checkVerseReceiver(browser,url,version){
 const page=await browser.newPage({offline:true,isMobile:true,hasTouch:true,viewport:{width:390,height:690},reducedMotion:'reduce'})
 const errors=[],passages=[],pairs=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 page.setDefaultTimeout(15000)
 const via=verseDefault(publicDestination(publicAtlas,version))
 assert.equal(via,supports(version,'4.13')?'group':'first',version)
 const visit=async(index,mode)=>{
   const hash=new URL(verseTarget(index,mode)).hash
   if(page.url()==='about:blank'){
     await page.goto(url+hash,{timeout:95000})
     await page.waitForSelector('#loading[hidden]',{state:'attached'})
     assert.equal(await page.getAttribute('[name=guanluo-version]','content'),version)
   }else await page.evaluate(h=>location.hash=h,hash)
   return hash
 }
 try{
   if(via==='group')for(let i=0;i<pairCount;i++){
     const hash=await visit(i,'group')
     await page.waitForFunction(n=>document.querySelector('#verseSet')?.value===String(n),i)
     const pair=versePair(i,'zh-CN')
     assert.equal(await page.innerText('#verseAsk'),pair.question)
     assert.deepEqual(await page.locator('#verseCards blockquote').allTextContents(),pair.lines.map(l=>l.reading.line))
     assert.equal(await page.innerText('#verseResult'),'')
     assert.equal(await page.evaluate(k=>localStorage.getItem(k),verseKey),null)
     pairs.push(hash)
     await page.tap('#close')
   }
   for(let i=0;i<pairCount;i++)for(const [n,mode] of ['first','second'].entries()){
     const hash=await visit(i,mode)
     const line=versePair(i,'zh-CN').lines[n].reading.line
     await page.waitForFunction(line=>document.querySelector('#reading h3')?.textContent===line,line)
     await page.waitForSelector('#reading h3')
     passages.push(hash)
   }
   assert.deepEqual(errors,[])
   return {version,via,passages,pairs}
 }catch(e){console.error('原典接收失败',version,page.url().split('#').at(-1));throw e}
 finally{await page.close()}
}
