import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
for(const phone of [false,true])await preview(async({p,tap,wait,shot})=>{
 const change=async lang=>p.evaluate(lang=>{
   const key='guanluo.language.v1'
   localStorage.setItem(key,lang)
   window.dispatchEvent(new StorageEvent('storage',{key,newValue:lang}))
 },lang)
 const expect=async(label,parts)=>{
   await p.waitForFunction(label=>document.querySelector('#headline')?.textContent===label,label,{timeout:6000})
   await wait(450)
   assert.equal(await p.innerText('.studyPanel .heroRow h3'),label)
   assert.equal(await p.locator('.studyPanel [data-detail]').count(),parts)
   assert.equal(await p.textContent('#studyLabel'),label)
   const overlap=await p.evaluate(()=>{
     const mark=document.querySelector('#studyLabel').getBoundingClientRect()
     if(!mark.width||!mark.height)return 'hidden'
     for(const id of ['#studyQuick','#guideVoice','.modelTitle','#tools','#layerBtn','#vitals']){
       const b=document.querySelector(id)?.getBoundingClientRect()
       if(b?.width&&b.height&&mark.left<b.right&&mark.right>b.left&&mark.bottom>b.top&&mark.top<b.bottom)return id
     }
   })
   assert(!overlap,label+' / '+overlap)
   const lang=await p.getAttribute('html','lang')
   const controls=await p.evaluate(()=>['airToggle','beatToggle','slowPulse','rhythmFocus'].map(id=>{
     const el=document.getElementById(id)
     return [el.getAttribute('aria-label'),el.title]
   }))
   assert.deepEqual(controls,{
     en:[['Breathing','Toggle breathing independently'],['Heartbeat','Toggle heartbeat independently'],['Half speed',''],['Rhythm key','View the rhythm key and linked scenes']],
     'zh-Hant':[['呼吸起伏','單獨開關呼吸'],['心臟搏動','單獨開關心跳'],['半速演示',''],['節律圖例與心肺聯動','查看節律圖例和聯動場景']],
     'zh-CN':[['呼吸起伏','单独开关呼吸'],['心脏搏动','单独开关心跳'],['半速演示',''],['节律图例与心肺联动','查看节律图例和联动场景']]
   }[lang])
   if(lang==='en'){
     const remaining=await p.locator('.studyPanel h4,.studyPanel button,.studyPanel .note,.studyPanel summary,.studyPanel .phaseMenu b').allTextContents()
     assert.deepEqual(remaining.filter(t=>/\p{Script=Han}/u.test(t)),[])
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
 }
 await tap('#pins [data-region=foot]')
 await tap('[data-study=ankle]')
 await expect('Right talus',42)
 assert(await p.isVisible('#studyLabel'))
 await shot('english-foot-'+Number(phone))
 await change('zh-Hant')
 await expect('右距骨',42)
 await tap('#studySide')
 await tap('[data-detail="41"]')
 await expect('左腓骨',42)
 await change('en')
 await expect('Left fibula',42)
 await tap('[data-study="wrist"]')
 await tap('[data-detail="56"]')
 await expect('Left superficial branch of radial nerve',72)
 await shot('english-wrist-'+Number(phone))
 await tap('[data-study="cage"]')
 await expect('Body of sternum',45)
 await tap('[data-study="pulmonary"]')
 await tap('[data-detail="25"]')
 await tap('[data-respire="2.4"]')
 await expect('Left upper lobe',27)
 assert.equal(await p.textContent('#airPhase'),'End inhale')
 assert.equal(await p.textContent('.phaseMenu .sliceBox b'),'Hold')
 await change('zh-Hant')
 await expect('左肺上葉',27)
 assert.equal(await p.textContent('#airPhase'),'吸氣末')
 await change('en')
 await tap('[data-study=cardiac]')
 await tap('[data-valve-time="0.225"]')
 await expect('Mitral valve',15)
 assert.equal(await p.textContent('#valvePhase'),'Ejection')
 assert.equal(await p.textContent('.phaseMenu .sliceBox b'),'Hold')
 await shot('english-heart-'+Number(phone))
 await change('zh-CN')
 await expect('二尖瓣',15)
 assert.equal(await p.textContent('#valvePhase'),'射血')
 assert.equal(await p.textContent('.phaseMenu .sliceBox b'),'定格')
 assert.equal(await p.getAttribute('#studyNext','aria-label'),'下一个部件')
},{phone,...(phone?{viewport:{width:320,height:568}}:{}),init:()=>{localStorage.setItem('guanluo.language.v1','en')}})
