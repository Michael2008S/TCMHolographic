import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
for(const reduce of [true,false])await preview(async({p,tap,wait,shot})=>{
 const share=async()=>{
   if(await p.isVisible('#shareScene'))await tap('#shareScene')
   else{await tap('#layerBtn');await tap('#shareLayer')}
 }
 const hash='#scene/1/study/cage/L/0/0'
 await p.evaluate(h=>location.hash=h,hash)
 await p.waitForSelector('#studyLabel');await wait(760)
 // Reduced motion may initially show a resting exhale. A plain model
 // link still identifies a structure until the user selects a hold.
 await share()
 assert.equal(await p.inputValue('#exactScene'),hash)
 assert.match(await p.innerText('#shareCreator'),/用原镜头创作/)
 assert(!await p.isVisible('#shareChanges'))
 await tap('#closeShare')
 await tap('[data-respire="0"]')
 await share()
 assert.equal(await p.inputValue('#exactScene'),hash+'~hold.exhale')
 assert.match(await p.innerText('#shareCreator'),/仅用结构/)
 assert.match(await p.innerText('#shareChanges'),/呼气末/)
 await tap('#closeShare')
 await tap('[data-respire="2.4"]');await wait(460)
 await share()
 const full=await p.inputValue('#sceneURL')
 assert.equal(new URL(full).hash,hash+'~hold.inhale')
 await p.selectOption('#shareReceiver','v38')
 assert(!((await p.inputValue('#sceneURL')).includes('~hold')))
 assert.match(await p.innerText('#shareChanges'),/吸气末/)
 await p.locator('#shareCreator').scrollIntoViewIfNeeded()
 assert(await p.evaluate(()=>document.querySelector('#sceneShare').scrollWidth<=document.querySelector('#sceneShare').clientWidth+1))
 await shot('fallback-'+Number(reduce))
 await tap('#keepScene')
 assert.equal(await p.inputValue('#sceneURL'),full)
 assert.equal(await p.evaluate(()=>document.activeElement.id),'sceneURL')
 await tap('#shareCreator')
 assert.match(await p.innerText('#workCapture strong'),/仅用结构.*胸骨柄/)
 assert.match(await p.innerText('#workCapture p'),/吸气末/)
 const saved=()=>p.evaluate(()=>localStorage.getItem('guanluo.creator.v1'))
 assert.equal(await saved(),null)
 await tap('#workStart')
 assert.equal(await saved(),null)
 await tap('#workSave')
 assert.deepEqual(JSON.parse(await saved()).data.scenes,[{key:'detail:cage.0',seconds:8}])
 await tap('#close')
 await share()
 assert.equal(await p.inputValue('#sceneURL'),full)
},{phone:true,viewport:{width:reduce?320:390,height:reduce?568:664},setup:async p=>p.emulateMedia({reducedMotion:reduce?'reduce':'no-preference'})})
