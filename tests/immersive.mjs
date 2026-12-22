import {chromium,devices} from './chrome.mjs'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({...devices[process.env.DEVICE||'iPhone 13'],deviceScaleFactor:1})
 await p.addInitScript(()=>{
  window.spoken=[]
  const synth={addEventListener(){},removeEventListener(){},getVoices:()=>[{lang:'zh-CN',localService:false},{lang:'zh-CN',localService:true}],speak:u=>window.spoken.push([u.text,u.voice.localService]),cancel:()=>window.spoken.push('stop')}
  Object.defineProperty(window,'speechSynthesis',{value:synth})
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
 })
 const errors=[]
 p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 p.setDefaultTimeout(12000)
 const tap=s=>p.tap(s),wait=ms=>p.waitForTimeout(ms)
 await p.goto(process.argv[2]||new URL('../dist/index.html',import.meta.url).href,{timeout:90000})
 await p.waitForSelector('#loading',{state:'hidden'})
 await wait(800)
 for(const id of process.env.FAST?['hand']:['abdomen','face','chest','foot','hand']){
  await tap('#pins [data-region='+id+']')
  await wait(850)
  const scale=parseInt(await p.textContent('#scale'))
  console.log(id,scale)
  assert(scale>125)
  await tap('#closeViews [data-view=rear]')
  await wait(750)
  assert.equal(await p.textContent('#viewSide'),'背面')
  await tap('#closeViews [data-view=reset]')
  if(id!=='hand'){await tap('#home');await wait(700)}
 }
 const cdp=await p.context().newCDPSession(p)
 async function swipe(d,level){
  const b=await p.locator('#sheetGrip').boundingBox()
  for(const [type,delta] of [['touchStart',0],['touchMove',d],['touchEnd',null]]){
   await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:delta===null?[]:[{x:b.x+100,y:b.y+23+delta}]})
  }
  await wait(360)
  assert.equal(await p.getAttribute('aside','data-level'),String(level))
 }
 await swipe(-110,2);await swipe(95,1);await swipe(80,0);await swipe(-96,1)
 console.log('sheet OK')
 await tap('#home');await wait(700)
 await tap('#tourHome')
 await p.waitForSelector('#leaveFocus')
 assert.equal(await p.inputValue('#routePicker'),'LU')
 assert(await p.locator('#follow').evaluate(b=>b.scrollHeight<=b.clientHeight+1))
 assert.equal(await p.locator('#routePicker option').count(),12)
 await tap('#guideVoice')
 assert.match(await p.innerText('#guideCaption'),/肺经/)
 assert.deepEqual(await p.evaluate(()=>window.spoken.at(-1)),['手太阴肺经。',true])
 await tap('#nextRoute')
 assert.match(await p.innerText('#guideCaption'),/大肠经/)
 assert(await p.evaluate(()=>window.spoken.includes('stop')))
 assert.equal(await p.inputValue('#routePicker'),'LI')
 await p.selectOption('#routePicker','ST')
 await wait(600)
 assert(Number(await p.inputValue('#seek'))>0)
 await tap('#leaveFocus')
 assert.equal(await p.getAttribute('#play','aria-label'),'播放循行')
 console.log('fullscreen tour OK')
 await p.evaluate(()=>window.speechSynthesis.getVoices=()=>[])
 await tap('#guideVoice')
 assert.match(await p.innerText('#guideCaption'),/仅字幕.*胃经/)
 await tap('#guideVoice')
 assert(!await p.isVisible('#guideCaption'))
 console.log('speech handoff and caption fallback OK')
 await tap('#sheetGrip')
 await wait(350)
 await tap('#openPocket')
 await p.locator('#pocketExamples').getByText('中府属于哪条经',{exact:true}).tap()
 await p.fill('#pocketQuery','它和肺经有什么关系')
 await tap('#pocketForm button')
 assert.match(await p.innerText('#pocketAnswer'),/中府 · 归属 · 手太阴肺经/)
 await p.getByText('逐条出处',{exact:true}).tap()
 assert(await p.isVisible('#pocketAnswer section a'))
 await p.getByText('定位三维人体',{exact:true}).tap()
 assert.match(await p.innerText('#content'),/中府/)
 console.log('graph follow-up, citation and 3D OK')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
