import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {comparePixels} from './pixels.mjs'

const sizes=[[1440,900],[320,568],[844,390]]
await preview(async({p,tap,wait,shot,viewport})=>{
 const {width,height}=viewport
 const go=()=>tap('#walkAdvance')
 const key='guanluo.library.v1.visits'
 const data=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
 const stable=async step=>{
   assert.match(await p.innerText('#walkCount'),new RegExp(step+' / 4'))
   await wait(740)
   const a=await p.locator('#walkAdvance').boundingBox()
   assert(a.x>0&&a.x+a.width<=width&&a.y>0&&a.y+a.height<=height)
   assert.equal(await p.innerText('#projectPause'),'继续')
   assert(!await p.isVisible('#projectPause'))
   assert.equal(await p.getAttribute('#projectSound','aria-pressed'),'false')
   await shot('walk-'+width+'-'+step)
 }
 await shot('welcome'+width)
 await tap('#beginWalk')
 await stable(1)
 await go();await stable(2)
 await go();await stable(3)
 assert.match(await p.innerText('#walkText'),/腕后分出/)
 const a=await p.screenshot()
 await go();await stable(4)
 const box=await p.locator('#projection').boundingBox()
 const area={x:0,y:0,width:width===844?Math.floor(box.x):width,height:width===844?height:Math.floor(box.y)}
 const delta=await comparePixels(p,a,await p.screenshot(),area)
 console.log('教学前后手部变化',width,delta.changed)
 assert(delta.changed>240)
 assert.equal(await data(),null)
 await go()
 assert.match(await p.innerText('#walkStatus'),/已保存/)
 const scene=(await data()).saved[0].scene
 assert.deepEqual(scene.plan.extra,['hands'])
 assert.equal(scene.plan.index,2)
 assert.equal(scene.plan.sound,false)
 await go()
 assert(await p.isVisible('#resumeVisit'))
 await p.reload({timeout:70000})
 await p.waitForSelector('#loading',{state:'hidden'})
 await tap('#resumeVisit')
 assert(!await p.isVisible('#walkPanel'))
 assert.equal(await p.inputValue('#projectSeek'),'840')
 assert.equal(await p.innerText('#projectPause'),'继续')
 await tap('#projectStop')
 await tap('#home')
 await tap('#beginWalk')
 await go();await go();await go();await tap('#walkBack')
 await tap('#walkRead')
 assert.match(await p.innerText('#reading h3'),/從腕後/)
 await tap('#home');await tap('#beginWalk')
 await tap('#walkFree')
 assert(await p.isVisible('#turnAsk'))
 assert(!await p.isVisible('#walkPanel'))
 await tap('#projectStop');await tap('#home')
 await tap('#beginWalk');await p.keyboard.press('Escape')
 assert(await p.isVisible('#beginWalk'))
 if(width===1440){
   // An identical bookmark is deduplicated without a write. Start with an
   // empty test library and reject only its first write so retry is real.
   await p.evaluate(k=>{
     localStorage.removeItem(k)
     const set=Storage.prototype.setItem
     Storage.prototype.setItem=function(name,value){
       if(this===localStorage&&name===k){
         Storage.prototype.setItem=set
         throw new DOMException('disabled','QuotaExceededError')
       }
       return set.call(this,name,value)
     }
   },key)
   await tap('#beginWalk')
   await go();await go();await go();await wait(650);await go()
   assert.match(await p.innerText('#walkStatus'),/存储不可用/)
   assert.equal(await p.innerText('#walkAdvance'),'重试保存')
   assert.equal(await data(),null)
   await go()
   assert.match(await p.innerText('#walkStatus'),/已保存/)
   assert.equal((await data()).saved.length,1)
   await tap('#walkExit')
 }
},sizes.map(([width,height])=>({phone:width!==1440,viewport:{width,height}})))
