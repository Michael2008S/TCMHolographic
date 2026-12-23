import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {motionLesson} from '../src/motionLesson.js'
import {comparePixels,keepBuffer} from './pixels.mjs'
for(const [lang,phone] of [['zh-CN',true],['en',false],['zh-Hant',true]])await preview(async({p,tap,wait,shot})=>{
 await p.emulateMedia({reducedMotion:'reduce'})
 if(lang!=='zh-CN'){
   await tap('#localeSwitch')
   await tap('[data-locale='+lang+']')
 }
 const fit=async()=>{
   const sizes=await p.evaluate(()=>['courseRoom','coursePanel','coursePage'].map(id=>{
     const el=document.getElementById(id)
     return [el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight]
   }))
   assert(sizes.every(([a,b])=>a<=b+1)&&sizes[0][2]<=sizes[0][3]+1,JSON.stringify(sizes))
 }
 // Keep the compositor surface fixed. A locator screenshot clips while
 // drawing and can change rounding on the gradient behind the canvas.
 const picture=async(viewer=false)=>{
   await wait(350)
   const {x,y,width,height}=await p.locator('#atlas').boundingBox()
   const area={x:Math.round(x),y:Math.round(y),width:Math.round(width),height:Math.round(height)}
   if(!viewer)return {area,screen:await p.screenshot({scale:'css'})}
   // The main viewer has a separate compass, labels and toolbars. Test the
   // actual restored frame, including its alpha channel, without those layers.
   const state=await p.locator('#atlas').evaluate(canvas=>{
     const gl=canvas.getContext('webgl2')
     if(!gl.getContextAttributes()?.preserveDrawingBuffer||gl.isContextLost())throw Error('无法读取画布')
     const {width,height}=canvas
     const pixels=new Uint8Array(width*height*4)
     gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
     let visible=0
     for(let i=3;i<pixels.length;i+=4)if(pixels[i]>32)visible++
     const labels=document.getElementById('labels').innerText
     return {visible,labels,image:canvas.toDataURL('image/png').split(',')[1]}
   })
   assert(state.visible>1000,'恢复比较需要可见模型')
   return {area,labels:state.labels,screen:Buffer.from(state.image,'base64'),viewer}
 }
 const compare=async(a,b)=>{
   assert.deepEqual(b.area,a.area,'比较时画布位置和尺寸应保持一致')
   assert.equal(b.viewer,a.viewer)
   assert.equal(b.labels,a.labels)
   return comparePixels(p,a.screen,b.screen,a.viewer?null:a.area)
 }
 for(const [id,index,hold] of [['cage',0,'inhale'],['cardiac',5,'fill'],['pulmonary',22,'exhale']]){
   const lesson=motionLesson(id,lang)
   await p.evaluate(hash=>location.hash=hash,'#scene/1/study/'+id+'/L/'+index+'/0~hold.'+hold)
   await p.waitForSelector('[data-detail="'+index+'"][aria-pressed=true]')
   await p.waitForSelector('#meshStatus',{state:'hidden'})
   await p.waitForSelector('#toast',{state:'hidden'})
   await wait(420)
   const heading=await p.innerText('#headline')
   const phase=id==='cardiac'?'#valvePhase':'#airPhase'
   const prior=await p.innerText(phase)
   const before=await picture(true)
   await tap('#motionLesson')
   await p.waitForSelector('#courseRoom #atlas')
   assert(await p.isHidden('#studyQuick'))
   await p.waitForSelector('#meshStatus',{state:'hidden'})
   await wait(840)
   assert.equal(await p.innerText('#courseTitle'),lesson.title)
   assert.equal(await p.innerText('#courseLimit'),lesson.limit)
   assert.equal(await p.inputValue('#courseSlider'),'0')
   await fit()
   await shot('motion-'+id+'-'+lang)
   const first=await picture()
   for(const [i,s] of lesson.steps.entries()){
     if(i)await tap('#courseNext')
     assert.equal(await p.innerText('#courseTime'),s.label)
     assert.equal(await p.textContent(phase),s.label)
     assert.equal(await p.innerText('#courseText'),s.text)
     assert.equal(await p.inputValue('#courseSelect'),String(i))
     assert.equal(await p.locator('#courseRefs a').count(),s.sources.length)
     if(i===(id==='cardiac'?2:1)){
       const diff=await compare(first,await picture())
       assert(diff.changed>60&&diff.peak>3,JSON.stringify(diff))
       console.log('固定镜头变化',id,lang,diff.changed)
     }
   }
   const back=await compare(first,await picture())
   assert(back.changed<20,JSON.stringify(back))
   await tap('#courseRefs summary')
   await fit()
   await tap('#coursePrev')
   await p.selectOption('#courseSelect','0')
   await p.fill('#courseSlider','350')
   assert.match(await p.innerText('#courseTransition'),/→/)
   assert.equal(await p.innerText('#courseText'),lesson.steps[0].transition)
   await tap('#coursePlay')
   await p.waitForFunction(()=>+document.querySelector('#courseSlider').value>390)
   await tap('#coursePlay')
   const position=await p.inputValue('#courseSlider')
   await wait(300)
   assert.equal(await p.inputValue('#courseSlider'),position)
   const solo=await p.getAttribute('#courseIsolate','aria-pressed')
   await tap('#courseIsolate')
   assert.notEqual(await p.getAttribute('#courseIsolate','aria-pressed'),solo)
   assert.equal(await p.inputValue('#courseSlider'),position)
   await tap('#courseIsolate')
   assert.equal(await p.getAttribute('#courseIsolate','aria-pressed'),solo)
   await tap('#courseFit')
   if(id==='pulmonary'&&phone){
     await p.setViewportSize({width:674,height:332})
     await wait(320)
     await fit()
     await shot('course-wide-'+lang)
     await p.setViewportSize({width:320,height:610})
     await wait(320)
   }
   if(id==='cardiac')await p.keyboard.press('Escape')
   else await tap('#courseExit')
   await p.waitForSelector('#viewer #atlas')
   await p.waitForSelector('#courseRoom',{state:'detached'})
   assert.equal(await p.innerText('#headline'),heading)
   assert.equal(await p.innerText(phase),prior)
   assert.equal(await p.getAttribute('#pulse','aria-pressed'),'false')
   assert(await p.isVisible('[data-detail="'+index+'"][aria-pressed=true]'))
   if(!phone||id!=='pulmonary'){
     await p.waitForSelector('#meshStatus',{state:'hidden'})
     const diff=await compare(before,await picture(true))
     console.log('返回原图差异',id,lang,diff.changed)
     assert(diff.changed<30,JSON.stringify(diff))
   }
 }
},{phone,init:keepBuffer,viewport:phone?{width:320,height:610}:{width:1380,height:825}})
