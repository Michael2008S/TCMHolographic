import {chromium} from './chrome.mjs'
import {readFile,mkdir,mkdtemp,rm} from 'node:fs/promises'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {issueEdition,prepareEdition,writeCandidate} from '../tools/edition-release.mjs'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'
import {exampleEdition} from './editionFixture.mjs'

await mkdir('.work/next',{recursive:true})
const dir=await mkdtemp('.work/edition-browser-')
const browser=await chromium.launch({channel:'chrome'})
try{
 const {prepared,registry,raw}=await exampleEdition()
 const out=await issueEdition(dir,prepared,raw,registry)
 const proof=await prepareEdition(await reviewSnapshot(),['qi','noon'],'check')
 await writeCandidate(dir,proof)
 for(const width of [320,1366]){
   const p=await browser.newPage({viewport:{width,height:800},offline:true})
   const errors=[]
   p.on('request',r=>{if(!r.url().startsWith('file:')&&!r.url().startsWith('blob:'))errors.push(r.url())})
   p.on('pageerror',e=>errors.push(e.message))
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   const file=async()=>{
     const [download]=await Promise.all([p.waitForEvent('download'),p.click('#savePage')])
     return readFile(await download.path(),'utf8')
   }
   const check=()=>p.evaluate(async()=>({
     fits:document.documentElement.scrollWidth<=innerWidth,
     local:localStorage.length,
     cache:await caches.keys(),
     registrations:navigator.serviceWorker? (await navigator.serviceWorker.getRegistrations().catch(()=>[])).length:0
   }))
   await p.goto(pathToFileURL(join(out,'index.html')).href)
   const fits={fits:true,local:0,cache:[],registrations:0}
   assert.deepEqual(await check(),fits)
   assert.equal(await p.locator('#bad').count(),0)
   const one=await file()
   assert(one.includes('虚构篇目 one')&&one.includes('<img id=bad>')&&!/do-not-copy|excluded|篇目 two/.test(one))
   await p.click('#next')
   assert.match(await p.innerText('article:visible h1'),/two/)
   assert.doesNotMatch(await file(),/do-not-copy|excluded|篇目 one/)
   await p.reload()
   assert.match(await p.innerText('article:visible h1'),/one/)
   await p.goto(pathToFileURL(join(dir,'review.html')).href)
   assert.equal(await p.locator('nav button').count(),4)
   await p.screenshot({path:'.work/next/edition-qi-'+width+'.png'})
   const qi=await file()
   assert.match(qi,/待审样稿/)
   assert.doesNotMatch(qi,/心经|午间困意|三维模型/)
   await p.click('nav button:last-child')
   await p.click('.quiz [data-result=no]')
   assert(await p.isVisible('p[data-result=no]'))
   await p.click('.quiz [data-result=yes]')
   assert(await p.isHidden('p[data-result=no]'))
   assert(await p.isVisible('p[data-result=yes]'))
   assert.match(await file(),/参考答案/)
   assert.deepEqual(await check(),fits)
   await p.reload()
   assert(await p.isHidden('p[data-result=yes]'))
   assert.deepEqual(errors,[])
   await p.close()
   console.log('离线读本无请求、无本机记录和缓存，按当前页导出',width)
 }
}finally{await browser.close();await rm(dir,{recursive:true,force:true})}
