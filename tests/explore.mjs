import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {stories} from '../src/explore.js'

const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-unsafe-swiftshader']})
const p=await browser.newPage({viewport:{width:1280,height:720}})
const errors=[]
p.setDefaultTimeout(9000)
p.on('pageerror',e=>errors.push(e.message.slice(0,150)))
await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()})
const click=selector=>p.locator(selector).click()
try{
 await p.goto(new URL('../dist/index.html',import.meta.url).href)
 await p.waitForSelector('#loading',{state:'hidden'})
 await p.waitForTimeout(800)
 await p.screenshot({path:'.work/home-laptop.png'})
 const position=()=>p.locator('#pins [data-region=hand]').boundingBox()
 const start=await position()
 await click('#minus')
 await p.waitForTimeout(300)
 assert((await position()).x<start.x-5)
 for(const name of ['face','chest','hand','foot']){
   await click('#pins [data-region='+name+']')
   assert(await p.locator('.atlasTabs').isVisible())
   await click('#home')
   await p.waitForTimeout(620)
 }
 const found=new Set()
 for(let i=0;i<4;i++){
   for(const id of await p.locator('#stories button').evaluateAll(buttons=>buttons.map(b=>b.dataset.story))){
     if(found.has(id))continue
     await click('[data-story='+id+']')
     assert((await p.innerText('#insight')).includes(stories.find(a=>a[0]===id)[1]))
     await click('#source')
     assert((await p.innerText('#detail')).length>25)
     await click('#close')
     await click('#brand')
     found.add(id)
   }
   await click('#shuffle')
 }
 assert.equal(found.size,10)
 await click('#topics')
 await p.keyboard.press('Escape')
 assert(await p.locator('#nav').isHidden())
 await click('#tourHome')
 assert(await p.locator('#motion').isVisible())
 await click('#home')
 await p.setViewportSize({width:360,height:780})
 await p.waitForTimeout(900)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.screenshot({path:'.work/home-small.png',fullPage:true})
 assert.deepEqual(errors,[])
 console.log('四处锚点、十问及出处、缩放、专题菜单、循行与手机布局通过')
}finally{await browser.close()}
