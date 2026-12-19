import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import jsQR from 'jsqr'
import {preview} from './preview.mjs'

const ink=process.argv.includes('--ink')
const prefix=ink?'ink-':''
const setup=async p=>{
 await p.addInitScript(()=>{
   window.captured=0
   if(navigator.mediaDevices)for(const key of ['getUserMedia','getDisplayMedia'])navigator.mediaDevices[key]=()=>{window.captured++;throw Error('no external capture')}
   if(window.HTMLCanvasElement.prototype.captureStream){
     const stream=HTMLCanvasElement.prototype.captureStream
     window.tracks=[]
     HTMLCanvasElement.prototype.captureStream=function(...args){
       const s=stream.apply(this,args)
       window.tracks.push(...s.getTracks())
       return s
     }
   }
 })
}

async function waitForOutput(p){
 await p.waitForFunction(()=>document.querySelector('#cancelMedia').hidden&&(
   document.querySelector('#saveMedia').hasAttribute('href')||document.querySelector('#mediaStatus').textContent.length>0),null,{timeout:45000})
 assert(await p.isVisible('#saveMedia'),await p.innerText('#mediaStatus'))
}
async function download(p,name){
 const pending=p.waitForEvent('download')
 await p.click('#saveMedia')
 const file=await pending
 assert(!/SENSITIVE|PRIVATE/.test(file.suggestedFilename()))
 const path='.work/next/'+prefix+name+'.'+file.suggestedFilename().split('.').pop()
 await file.saveAs(path)
 const bytes=await readFile(path)
 assert(bytes.length>18000)
 assert(!bytes.includes(Buffer.from('SENSITIVE')))
 console.log('成品',path,bytes.length)
}
async function qrPayload(p,video=false){
 const [w,pixels]=await p.evaluate(video=>{
   const source=document.querySelector(video?'#movieView':'#posterView')
   const w=video?165:248,tmp=document.createElement('canvas'),ctx=tmp.getContext('2d')
   tmp.width=tmp.height=w
   ctx.drawImage(source,video?522:783,video?715:1072,w,w,0,0,w,w)
   return [w,Array.from(ctx.getImageData(0,0,w,w).data)]
 },video)
 return jsQR(Uint8ClampedArray.from(pixels),w,w)?.data
}

await preview(async({p,tap,wait,shot})=>{
 if(ink)await tap('#inkToggle')
 const downloads=[]
 p.on('download',d=>downloads.push(d.suggestedFilename()))
 const requests=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
 const angle=()=>p.evaluate(()=>['scale','viewSide'].map(id=>document.getElementById(id).textContent))
 await tap('#rhythmFocus');await tap('[data-rhythm=chest]')
 await wait(750)
 await p.evaluate(()=>{localStorage.setItem('test.private','SENSITIVE');document.getElementById('query').value='PRIVATE'})
 const start=await angle()
 await tap('#shareScene')
 const url=await p.inputValue('#sceneURL')
 await tap('#makePoster')
 await waitForOutput(p)
 await p.locator('#posterView').evaluate(img=>img.decode())
 assert.deepEqual(await p.locator('#posterView').evaluate(el=>[el.naturalWidth,el.naturalHeight]),[1080,1440])
 assert.equal(await qrPayload(p),url)
 await download(p,'card-chest')
 const pale=await p.locator('#posterView').evaluate(img=>{
   const g=document.createElement('canvas').getContext('2d')
   g.drawImage(img,0,0)
   return g.getImageData(10,10,1,1).data[0]>200
 })
 assert.equal(pale,ink)
 await shot(prefix+'card-preview')
 assert(await p.isEnabled('#makeVideo'))
 await tap('#makeVideo')
 await p.waitForFunction(()=>document.querySelector('#recordBar').value>0)
 await tap('#cancelMedia')
 await wait(300)
 assert(await p.isHidden('#saveMedia'))
 assert.equal(downloads.length,1)
 assert.match(await p.innerText('#mediaStatus'),/取消/)
 await tap('#makeVideo')
 await waitForOutput(p)
 await p.waitForFunction(()=>document.querySelector('#movieView').readyState>=2)
 const measures=await p.locator('#movieView').evaluate(async movie=>{
   const tmp=document.createElement('canvas'),ctx=tmp.getContext('2d',{willReadFrequently:true})
   tmp.width=510;tmp.height=470
   const shot=()=>{ctx.drawImage(movie,105,198,510,470,0,0,510,470);return ctx.getImageData(0,0,510,470).data}
   await movie.play()
   const a=shot()
   await new Promise(resolve=>setTimeout(resolve,1400))
   movie.pause()
   const b=shot()
   let changed=0
   for(let i=0;i<a.length;i+=4)if(Math.abs(b[i]-a[i])+Math.abs(b[i+1]-a[i+1])+Math.abs(b[i+2]-a[i+2])>60)changed++
   return {width:movie.videoWidth,height:movie.videoHeight,elapsed:movie.currentTime,changed}
 })
 console.log('回放',measures)
 assert.equal(measures.width,720);assert.equal(measures.height,960)
 assert(measures.elapsed>.25&&measures.changed>1500)
 assert.equal(await qrPayload(p,true),url)
 await download(p,'movie-chest')
 const tracks=await p.evaluate(()=>window.tracks.map(t=>[t.kind,t.readyState]))
 assert(tracks.length===2&&tracks.every(([kind,state])=>kind==='video'&&state==='ended'))
 assert.equal(await p.evaluate(()=>window.captured),0)
 await tap('#closeShare');await wait(340)
 assert.deepEqual(await angle(),start)
 assert.equal(await p.getAttribute('#saveMedia','href'),null)
 assert.deepEqual(requests,[])
},{phone:false,setup})

await preview(async({p,tap,wait,shot})=>{
 if(ink)await tap('#inkToggle')
 await tap('#findAtlas');await p.fill('#findInput','右侧列缺');await tap('#findOption0')
 await wait(790)
 await tap('#layerBtn');await tap('#shareLayer')
 assert(await p.isDisabled('#makeVideo'))
 assert.match(await p.innerText('#mediaStatus'),/不支持/)
 await tap('#makePoster')
 await waitForOutput(p)
 await p.locator('#posterView').evaluate(img=>img.decode())
 assert.equal(await qrPayload(p),await p.inputValue('#sceneURL'))
 await download(p,'card-wrist')
 await shot(prefix+'card-small')
 assert(await p.evaluate(()=>{const d=document.querySelector('#sceneShare');return d.scrollWidth<=d.clientWidth+1}))
},{phone:true,viewport:{width:320,height:568},init:()=>Object.defineProperty(window,'MediaRecorder',{value:undefined})})
