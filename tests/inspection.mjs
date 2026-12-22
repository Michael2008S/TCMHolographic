import {chromium} from './chrome.mjs'
import {execFileSync} from 'node:child_process'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const view=new URL('../release/review/review.html',import.meta.url)
const original=await readFile('dist/index.html')
execFileSync(process.execPath,['tools/build.mjs','--review-kit'],{stdio:'inherit'})
assert(original.equals(await readFile('dist/index.html')),'复核包不能覆盖常规页面')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--mute-audio']})
await mkdir('.work/next',{recursive:true})
try{
 const c=await browser.newContext({viewport:{width:1320,height:860},offline:true})
 const errors=[]
 c.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 c.on('page',page=>page.on('pageerror',e=>errors.push(e.message)))
 const p=await c.newPage()
 await p.goto(view.href)
 const shot=(p,key)=>p.screenshot({path:'.work/next/inspect-'+key+'.png'})
 const open=async(row,token,check)=>{
   await p.fill('#q',row)
   await p.click('[data-key="'+row+'"]')
   if(token.startsWith('point/')){
     await p.click('.scenes summary')
     await shot(p,'list')
   }
   const [child]=await Promise.all([c.waitForEvent('page'),p.click('a[data-token="'+token+'"]')])
   await child.waitForLoadState()
   await child.waitForSelector('#loading',{state:'hidden'})
   await child.waitForTimeout(730)
   try{
     await check(child)
     assert.equal(await child.evaluate(()=>localStorage.getItem('guanluo.library.v1.visits')),null)
   }catch(e){await shot(child,'failed');throw e}
   await child.close()
   console.log('已对照',row,token)
 }
 await p.goto(new URL('first-pass.html',view).href)
 const focusLink=p.locator('a[href="review.html#shot/fork/LU"]')
 assert(await focusLink.isVisible())
 await focusLink.click()
 await p.waitForSelector('[data-key="shot/fork/LU"][aria-pressed=true]')
 assert.match(await p.innerText('#view'),/腕後/)
 await open('shot/fork/LU','clip/fork/LU/R',async q=>{
   assert.match(await q.innerText('#projectTitle'),/右侧腕后/)
   assert.equal(await q.inputValue('#projectSeek'),'840')
   assert.equal(await q.getAttribute('#projectSound','aria-pressed'),'false')
   assert.equal(await q.innerText('#projectPause'),'继续')
 })
 await open('shot/relation/G31','clip/relation/G31',async q=>{
   assert.equal(await q.locator('.linkedBodyLabel:visible').count(),2)
 })
 await open('observation/noon','observation/noon',async q=>{
   assert.match(await q.locator('#observation section').innerText(),/午时对应心经/)
   assert.equal(await q.evaluate(()=>localStorage.getItem('guanluo.stage.week.v1')),null)
 })
 await open('route/LU','point/LU7/R',async q=>{
   assert.match(await q.innerText('#content .heroRow'),/列缺\s*LU7/)
   assert.match(await q.innerText('#content'),/右侧/)
   await shot(q,'lu7')
   assert(parseInt(await q.textContent('#scale'))>220)
 })
 await open('motion/wrist','motion/wrist',async q=>{
   assert.equal(await q.inputValue('#projectSeek'),'840')
   assert.equal(await q.innerText('#projectPause'),'继续')
   assert.equal(await q.getAttribute('#projectSound','aria-pressed'),'false')
 })
 await open('reading/LU-fork','reading/LU-fork',async q=>assert.match(await q.innerText('#reading h3'),/從腕後/))
 await open('hour/LU','hour/LU',async q=>assert.match(await q.getAttribute('#dayTime','aria-valuetext'),/寅时/))
 await open('graph/R04','graph/R04',async q=>assert.match(await q.innerText('#graphMap'),/腕后/))
 await open('parts/heart','parts/heart',async q=>assert.equal(await q.locator('[data-part]').count(),8))
 await open('land/15','land/15',async q=>assert.equal(await q.inputValue('#scenery'),'15'))
 await open('passage/right','passage/right',async q=>{
   assert.equal(await q.getAttribute('[data-tube="right"]','aria-pressed'),'true')
   assert.equal(await q.getAttribute('#tubePlay','aria-pressed'),'false')
 })
 await open('case/heartCase','case/heartCase',async q=>assert(await q.isVisible('#labViews')))
 await open('symbol/generate','symbol/generate',async q=>assert.equal(await q.innerText('#symbolPlay'),'播放'))
 await open('story/first-walk','story/first-walk',async q=>assert(await q.isVisible('#walkPanel')))
 await p.goto(new URL('atlas.html#inspect/old/point/LU7/R',view).href)
 await p.waitForSelector('#toast')
 assert.match(await p.innerText('#toast'),/版本不同/)
 assert(await p.isVisible('#beginWalk'))
 assert.deepEqual(errors,[])
}finally{await browser.close()}
