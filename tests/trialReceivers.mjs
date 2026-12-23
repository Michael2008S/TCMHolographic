import assert from 'node:assert/strict'
import {courseForm} from './trialFixture.mjs'
import {describeShare,publicAtlas} from '../src/shareLink.js'
import {decode} from './endpointReceiver.mjs'

// Offline browser checks with synthetic input. Neither receiver has the
// sender's worksheet. Compare a reshared placement, not just a parsed hash.
export async function checkTrialReceivers(browser,current,older){
 const rows=[],errors=[]
 async function open(url){
   const p=await browser.newPage({offline:true,isMobile:true,hasTouch:true,reducedMotion:'reduce',viewport:{width:390,height:704}})
   p.setDefaultTimeout(18000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(url,{timeout:95000})
   await p.waitForSelector('#loading[hidden]',{state:'attached'})
   return p
 }
 const p=await open(current)
 const tap=s=>p.tap(s)
 try{
   for(const [a,b,cross,midline] of [['LI17','LI20',true,false],['LU7','LU10',false,false],['GV21','GV23',false,true]]){
     const send=await courseForm({p,tap},a,b)
     await send()
     await tap('#trialRows button:has-text("本机试读")')
     for(const reversed of [false,true]){
       if(reversed)await tap('#netReverse')
       const [root,end]=reversed?[b,a]:[a,b]
       for(const side of midline?['L']:['L','R']){
         const label=await p.innerText('#netTrial')
         assert.match(label,/本机试读/)
         if(!midline&&await p.innerText('#netTrialSide')!==(side==='L'?'切换到右侧':'切换到左侧'))await tap('#netTrialSide')
         const raw=describeShare({kind:'network',mode:'2d',root,end,side}).hash
         await tap('#netCard')
         if(cross)await p.selectOption('#shareReceiver','start')
         const frame=p.frameLocator('#relationView')
         await frame.locator('#play').waitFor()
         const links=await frame.locator('footer a').evaluateAll(nodes=>nodes.map(a=>a.href))
         assert.equal(links.length,cross?2:1)
         const decoded=[]
         for(const [i,url] of links.entries()){
           const value=await decode(frame.locator('footer img').nth(i))
           assert.equal(value,url)
           assert(value.startsWith(publicAtlas+'#scene/1/'))
           decoded.push(new URL(value).hash)
         }
         assert.equal(links[0],await p.inputValue('#sceneURL'))
         await tap('#closeShare')
         for(const [i,id] of [root,end].entries()){
           const place=midline?'M':cross&&i?(side==='R'?'L':'R'):side
           const expected='#scene/1/route/'+id.slice(0,2)+'/'+id+'/'+place
           const received=decoded[cross?i:0]
           assert.equal(received,cross?expected:raw)
           for(const [receiver,file,hash] of [['4.0',older,received],['current',current,raw]]){
             const q=await open(file+hash)
             try{
               if(hash===raw){
                 await q.waitForSelector('#network[open]')
                 assert.equal(await q.locator('#netTrial,#netCourse,#netCard,#netCompose').count(),0)
                 await q.locator('#netList [data-pick="'+id+'"]').first().tap()
                 await q.tap('#netBody')
               }
               await q.waitForFunction(code=>document.querySelector('#content')?.textContent.includes(code),id)
               await q.tap('#shareScene')
               const result=new URL(await q.inputValue('#sceneURL')).hash
               assert.equal(result,expected,[receiver,hash,id].join(' / '))
               rows.push({receiver,raw,hash,id,result})
             }finally{await q.close()}
           }
         }
       }
     }
     await tap('#netClose')
     console.log('试读卡跨版重开',a,b,rows.length)
   }
 }finally{await p.close()}
 assert.deepEqual(errors,[])
 return rows
}
