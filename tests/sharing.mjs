import assert from 'node:assert/strict'
import jsQR from 'jsqr'
import {preview} from './preview.mjs'
import {publicAtlas} from '../src/shareLink.js'

const init=()=>{
 window.copied=null
 Object.defineProperty(navigator,'clipboard',{value:{writeText:async url=>{window.copied=url}}})
 Object.defineProperty(navigator,'share',{value:async data=>{window.shared=data}})
 window.capturedAudio=false
 if(navigator.mediaDevices)navigator.mediaDevices.getUserMedia=()=>{window.capturedAudio=true;throw Error('no mic')}
}
for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 const requests=[]
 p.context().on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
 const share=async()=>{
   if(!await p.isVisible('#shareScene')){await tap('#layerBtn');await tap('#shareLayer')}
   else await tap('#shareScene')
   await p.waitForSelector('#sceneShare[open]')
   assert(await p.isVisible('#shareQR'))
   const url=await p.inputValue('#sceneURL')
   assert(url.startsWith(publicAtlas+'#scene/1/'))
   // Read the *displayed* QR size, not just the full-size matrix.
   const [w,data]=await p.evaluate(()=>{
     const c=document.querySelector('#shareQR'),w=c.clientWidth
     const tmp=document.createElement('canvas');tmp.width=tmp.height=w
     const ctx=tmp.getContext('2d');ctx.imageSmoothingEnabled=false
     ctx.drawImage(c,0,0,w,w)
     return [w,Array.from(ctx.getImageData(0,0,w,w).data)]
   })
   assert.equal(jsQR(Uint8ClampedArray.from(data),w,w)?.data,url)
   assert(await p.evaluate(()=>{const d=document.querySelector('#sceneShare');return d.scrollWidth<=d.clientWidth+1}))
   return url
 }
 const paste=async text=>{
   await tap('#importScene summary')
   await p.fill('#sceneText',text)
   await tap('#openScene button')
 }
 await tap('#findAtlas')
 await p.fill('#findInput','右侧列缺')
 await tap('#findOption0')
 await p.evaluate(()=>{localStorage.setItem('private','SENSITIVE');document.querySelector('#query').value='PRIVATE'})
 const point=await share()
 assert.equal(point,publicAtlas+'#scene/1/route/LU/LU7/R')
 await shot(phone?'share-phone':'share-point')
 await tap('#copyScene');await tap('#sendScene')
 assert.equal(await p.evaluate(()=>window.copied),point)
 assert.deepEqual(await p.evaluate(()=>window.shared),{title:'观络 · 右侧 · 列缺 LU7',url:point})
 await paste('#scene/1/route/LU/LU7/M')
 assert.match(await p.innerText('#shareStatus'),/无效/)
 await p.keyboard.press('Escape')
 await tap('#home')
 await tap('#pins [data-region=hand]')
 await tap('#changeSide')
 await tap('#sliceBtn')
 await p.selectOption('#sliceAxis','x')
 await p.locator('#sliceDepth').fill('64')
 const parts=await share()
 assert.match(parts,/\/hand\/R\/x64$/)
 await paste(point)
 assert.match(await p.innerText('#content'),/右侧/)
 assert.match(await p.innerText('#content .heroRow'),/列缺/)
 await tap('#home')
 await tap('#beginWalk')
 await tap('#walkAdvance');await tap('#walkAdvance');await tap('#walkAdvance')
 const tour=await share()
 assert.match(tour,/\/show\/lung-two-fingers\/2\/840\/hands/)
 await p.keyboard.press('Escape')
 assert(await p.isVisible('#walkPanel'))
 await tap('#walkExit')
 if(!phone){
   const newWindow=await p.context().browser().newPage({offline:true,viewport:{width:1340,height:820}})
   newWindow.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
   const errors=[]
   newWindow.on('pageerror',e=>errors.push(e.message))
   await newWindow.addInitScript(init)
   await newWindow.goto(p.url().split('#')[0]+new URL(point).hash,{timeout:90000})
   await newWindow.waitForSelector('#loading',{state:'hidden'})
   await newWindow.waitForTimeout(800)
   assert.match(await newWindow.innerText('#content'),/右侧/)
   assert.match(await newWindow.innerText('#content .heroRow'),/列缺/)
   assert(parseInt(await newWindow.textContent('#scale'))>220)
   const navigate=async link=>newWindow.evaluate(hash=>{location.hash=hash},new URL(link).hash)
   await navigate(parts)
   await newWindow.waitForSelector('#changeSide')
   assert.match(await newWindow.innerText('#changeSide'),/人体右侧/)
   assert.equal(await newWindow.inputValue('#sliceAxis'),'x')
   assert.equal(await newWindow.inputValue('#sliceDepth'),'64')
   await navigate(tour)
   await newWindow.waitForSelector('#projectSeek')
   await newWindow.waitForTimeout(600)
   assert.equal(await newWindow.inputValue('#projectSeek'),'840')
   assert.equal(await newWindow.innerText('#projectPause'),'继续')
   assert.equal(await newWindow.getAttribute('#projectSound','aria-pressed'),'false')
   assert(!await newWindow.evaluate(()=>window.capturedAudio))
   assert.deepEqual(errors,[])
   await newWindow.close()
 }
 await tap('#layerBtn');await tap('#xraySwitch')
 await tap('[data-preset=血管走行]')
 await p.selectOption('#pathLayer','HT')
 await tap('#layerBtn')
 const preset=await share()
 assert.match(preset,/~flow\.HT$/)
 await paste(preset)
 await tap('#layerBtn')
 assert.equal(await p.inputValue('#pathLayer'),'HT')
 assert.equal(await p.inputValue('[data-density=vessel]'),'100')
 assert.equal(await p.evaluate(()=>localStorage.getItem('guanluo.library.v1.visits')),null)
 assert.deepEqual(requests,[])
 assert(!await p.evaluate(()=>window.capturedAudio))
 console.log('二维码、右侧、剖面、暂停、图层和离线粘贴',phone)
},{phone,init,viewport:phone?{width:320,height:568}:{width:1440,height:900}})
