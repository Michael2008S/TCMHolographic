import {preview} from './preview.mjs'
import assert from 'node:assert/strict'

await preview(async({p,tap,wait,shot})=>{
 await tap('#pins [data-region=hand]')
 await tap('[data-study="wrist"]')
 for(const [i,label] of [[65,'尺侧腕屈肌'],[66,'旋前圆肌'],[67,'肘肌'],[68,'拇收肌'],[69,'骨间背侧肌组'],[70,'蚓状肌组'],[71,'骨间掌侧肌组']]){
   await tap('[data-detail="'+i+'"]')
   await p.waitForFunction(name=>document.querySelector('#studyLabel')?.innerText===name,'左'+label)
   await wait(820)
   assert(await p.isVisible('#studyLabel'))
   assert.match(await p.textContent('.partIds'),/FMA/)
   if(i===67||i===70)await shot('hand-muscle-'+i)
 }
 await tap('#studySolo')
 await tap('#studySide')
 await wait(810)
 assert.equal(await p.innerText('#headline'),'右骨间掌侧肌组')
 assert.match(await p.textContent('.partIds'),/FJ1511 · FMA42402/)
 await shot('hand-muscle-solo')
})
