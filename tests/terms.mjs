import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {terms} from '../src/solarTerms.js'
for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 await tap('#journeys');await tap('[data-journey=terms]')
 assert.equal(await p.locator('.termRow button').count(),24)
 assert.equal(await p.locator('.termRow button[aria-current=true]').count(),1)
 assert(await p.locator('#dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
 await shot('terms-list-'+Number(phone))
 await tap('.termRow [data-term="0"]')
 for(const t of terms){
   await p.waitForSelector('#timeExhibit[data-topic=terms]')
   assert.equal(await p.innerText('#headline'),t.title)
   assert.match(await p.innerText('#timeExhibit h3'),new RegExp(t.name))
   assert.deepEqual((await p.locator('[data-organ][aria-pressed=true]').evaluateAll(bs=>bs.map(b=>b.dataset.organ))).sort(),[...t.ids].sort())
   assert.equal(await p.getAttribute('.seasonSky','data-motif'),t.motif)
   assert.equal(await p.getAttribute('.seasonSky','data-season'),String(t.season))
   assert.equal(await p.locator('.seasonSky').count(),1)
   assert(await p.locator('#timeExhibit').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
   const fits=await p.evaluate(()=>{
     const title=document.getElementById('headline').getBoundingClientRect()
     return [...document.querySelectorAll('.layerHost,#tools,#guideVoice')].every(el=>{
       const r=el.getBoundingClientRect()
       return !r.width||title.right<=r.left||title.left>=r.right||title.top>=r.bottom||title.bottom<=r.top
     })
   })
   assert(fits,'标题避让 '+t.name)
   if([0,3,9,14,18,20].includes(t.index)){await wait(900);await shot('solar-'+t.index+'-'+Number(phone))}
   await tap('[data-step-time="1"]')
 }
 assert.match(await p.innerText('#timeExhibit h3'),/立春/)
 await tap('[data-step-time="-1"]')
 assert.match(await p.innerText('#timeExhibit h3'),/大寒/)
 await tap('#skyPause')
 assert.equal(await p.locator('.seasonDrift i').first().evaluate(e=>getComputedStyle(e).animationPlayState),'paused')
 await tap('#timeMenu');await tap('.termRow [data-term="7"]')
 assert.equal(await p.innerText('#skyPause'),'播放景物')
 await p.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await p.locator('.seasonDrift i').first().evaluate(e=>getComputedStyle(e).animationName),'none')
 assert(!await p.isVisible('#skyPause'))
 await tap('#leaveTimeExhibit')
 assert(!await p.isVisible('#seasonSky'))
 assert(!await p.isVisible('#timeExhibit'))
 await tap('#findAtlas');await p.fill('#findInput','冬至')
 await tap('#findOption0');assert.match(await p.innerText('#timeExhibit h3'),/冬至/)
 await tap('#home')
 assert(!await p.isVisible('#seasonSky'))
 assert(!await p.isVisible('#timeExhibit'))
},{phone,viewport:phone?{width:320,height:640}:undefined})
