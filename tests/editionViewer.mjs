import assert from 'node:assert/strict'
import {chromium} from './chrome.mjs'
import {mkdir,mkdtemp,rm,readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {join} from 'node:path'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'
import {prepareEdition,writeCandidate} from '../tools/edition-release.mjs'
import {checkMotion} from './pixels.mjs'
await mkdir('.work/next',{recursive:true})
const dir=await mkdtemp('.work/edition-model-')
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const prepared=await prepareEdition(await reviewSnapshot(),['mesh/wrist.54/R','mesh/cardiac.4','mesh/pulmonary.25','symbol/qi'],'test')
 await writeCandidate(dir,prepared)
 const url=pathToFileURL(join(dir,'review.html')).href
 for(const width of [360,1320]){
   const p=await browser.newPage({viewport:{width,height:875},offline:true})
   p.setDefaultTimeout(12000)
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(r.url()!==url)errors.push(r.url())})
   p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,160))}})
   await p.goto(url)
   await p.waitForSelector('canvas')
   const sample=()=>p.screenshot()
   const area=async()=>Object.fromEntries(Object.entries(await p.locator('canvas').boundingBox()).map(([k,v])=>[k,Math.floor(v)]))
   assert.match(await p.innerText('article:visible h1'),/右正中神经/)
   const [file]=await Promise.all([p.waitForEvent('download'),p.click('#savePage')])
   const data=await readFile(await file.path(),'utf8')
   assert.match(data,/Z-Anatomy.*Lluís/)
   assert.match(data,/CC BY-SA 4.0/)
   assert.doesNotMatch(data,/左正中神经|二尖瓣|左肺上叶/)
   await p.evaluate(()=>window.scrollTo(0,0))
   const press=async key=>{await p.locator('canvas').press(key);await p.waitForTimeout(260)}
   // Keep the visible keyboard focus ring in both captures.
   await press('0')
   await p.waitForTimeout(440)
   const clip=await area()
   const front=await sample()
   await press('ArrowLeft')
   await checkMotion(p,'独立模型旋转',clip,front,await sample(),true)
   await press('0')
   await checkMotion(p,'独立模型复位',clip,front,await sample(),false)
   await press('=')
   await checkMotion(p,'独立模型缩放',clip,front,await sample(),true)
   await p.click('button[data-action=reset]')
   for(const [i,name] of ['右正中神经','二尖瓣','左肺上叶'].entries()){
     await p.locator('nav button').nth(i).click()
     await p.waitForTimeout(340)
     assert.equal(await p.innerText('article:visible h1'),name)
     assert.equal(await p.locator('canvas').count(),1)
     assert(await p.isVisible('canvas'))
     assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
     await p.screenshot({path:'.work/next/edition-3d-'+width+'-'+i+'.png'})
   }
   await p.locator('nav button').nth(3).click()
   assert.equal(await p.locator('canvas').count(),0)
   await p.reload()
   await p.waitForSelector('canvas')
   assert.deepEqual(errors,[])
   await p.close()
   console.log('独立三维读本断网交互和署名',width)
 }
 const page=await browser.newPage({offline:true})
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=()=>null})
 await page.goto(url)
 assert(await page.isVisible('article:visible .fallback'))
 assert.match(await page.innerText('article:visible'),/来源部件/)
 await page.click('#next')
 assert.match(await page.innerText('article:visible h1'),/二尖瓣/)
}finally{await browser.close();await rm(dir,{recursive:true,force:true})}
