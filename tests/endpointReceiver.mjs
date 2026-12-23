import assert from 'node:assert/strict'
import jsQR from 'jsqr'
import {publicPart} from '../src/publicScene.js'
import {publicAtlas} from '../src/shareLink.js'

export async function decode(locator){
 const [width,data]=await locator.evaluate(async el=>{
   let c=el
   if(el.tagName==='IMG'){
     await el.decode()
     c=document.createElement('canvas')
     c.width=c.height=el.naturalWidth
     c.getContext('2d').drawImage(el,0,0)
   }
   return [c.width,Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data)]
 })
 return jsQR(Uint8ClampedArray.from(data),width,width)?.data
}

// Use the actual sender, card and QR, then ask the recipient to share
// the resulting body view. A successful first parse is insufficient.
export async function checkEndpoints(browser,current,older){
 const rows=[],errors=[]
 async function pageAt(url){
   const p=await browser.newPage({offline:true,viewport:{width:390,height:664},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
   p.setDefaultTimeout(15000)
   p.on('pageerror',e=>errors.push(e.message))
   p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
   await p.goto(url,{timeout:95000})
   await p.waitForSelector('#loading[hidden]',{state:'attached'})
   return p
 }
 const sender=await pageAt(current)
 try{
   for(const [root,end] of [['LI19','LI20'],['LI20','LI19'],['LU7','LU8'],['GV1','GV2']]){
     for(const side of ['R','L']){
       const raw='#scene/1/'+publicPart({kind:'network',root,end,side,mode:'2d'})
       const crossing=root.startsWith('LI')
       await sender.evaluate(hash=>location.hash=hash,raw)
       await sender.tap('#shareNetwork')
       assert.equal(await sender.inputValue('#sceneURL'),publicAtlas+raw)
       if(crossing)await sender.selectOption('#shareReceiver','start')
       const sent=await sender.inputValue('#sceneURL')
       assert.equal(await decode(sender.locator('#shareQR')),sent)
       await sender.tap('#closeShare')
       await sender.tap('#netCard')
       if(crossing)await sender.selectOption('#shareReceiver','start')
       const card=sender.frameLocator('#relationView')
       await card.locator('#play').waitFor()
       assert.equal(await sender.inputValue('#sceneURL'),sent)
       const links=await card.locator('footer a').evaluateAll(items=>items.map(a=>a.href))
       assert.equal(links[0],sent)
       assert.equal(links.length,crossing?2:1)
       for(const [i,url] of links.entries())assert.equal(await decode(card.locator('footer img').nth(i)),url)
       if(crossing){
         assert.match(await sender.innerText('#shareScope'),/旧版网络/)
         await sender.selectOption('#shareReceiver','end')
         assert.equal(await sender.inputValue('#sceneURL'),links[1])
         assert.equal(await decode(sender.locator('#shareQR')),links[1])
         await card.locator('footer a').first().waitFor()
         assert.equal(await card.locator('footer a').first().getAttribute('href'),links[1])
         await sender.selectOption('#shareReceiver','exact')
         assert.equal(await sender.inputValue('#sceneURL'),publicAtlas+raw)
         await card.locator('footer a').first().waitFor()
         assert.equal(await card.locator('footer a').first().getAttribute('href'),publicAtlas+raw)
       }
       await sender.tap('#closeShare')
       await sender.tap('#netClose')
       for(const [i,id] of [root,end].entries()){
         const place=root.startsWith('GV')?'M':crossing&&i?(side==='R'?'L':'R'):side
         const expected='#scene/1/route/'+id.slice(0,2)+'/'+id+'/'+place
         const fallback=new URL(links[crossing?i:0]).hash
         assert.equal(fallback,crossing?expected:raw)
         for(const [receiver,source,hash] of [['4.0',older,fallback],['current',current,raw]]){
           const p=await pageAt(source+hash)
           try{
             if(hash===raw){
               await p.locator('#netList [data-pick="'+id+'"]').first().tap()
               await p.tap('#netBody')
             }
             await p.waitForFunction(code=>document.querySelector('#content')?.textContent.includes(code),id)
             await p.tap('#shareScene')
             const result=new URL(await p.inputValue('#sceneURL')).hash
             assert.equal(result,expected,receiver+' '+raw+' → '+id+' '+result)
             rows.push({receiver,raw,hash,id,result})
           }finally{await p.close()}
         }
       }
       console.log('核对跨版定位',root,end,side,rows.length)
     }
   }
 }finally{await sender.close()}
 assert.deepEqual(errors,[])
 return rows
}
