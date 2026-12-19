import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {tours} from '../src/seasonTours.js'

for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 await tap('#journeys');await tap('[data-journey=seasons]')
 assert.equal(await p.locator('.seasonCards .seasonPlant').count(),4)
 assert.equal(await p.locator('.seasonCards [aria-current=true]').count(),1)
 assert(await p.locator('#detail').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
 await shot('seasons-'+Number(phone))
 await tap('[data-tour="0"]')
 for(const t of tours){
   assert.match(await p.innerText('#timeExhibit h3'),new RegExp(t.name))
   assert.equal(await p.locator('.seasonSky .seasonPlant').count(),1)
   assert.equal(await p.getAttribute('#timeExhibit','data-season'),String(t.season))
   assert.deepEqual(await p.locator('[data-solar]').allTextContents(),t.terms.map(r=>r.name))
   for(const [i,stop] of t.stops.entries()){
     if(i)await tap(`[data-stop-time="${i}"]`)
     assert.equal(await p.innerText('#headline'),stop.title)
     assert.equal(await p.getAttribute('[data-stop-time][aria-pressed=true]','data-stop-time'),String(i))
     assert.equal(await p.innerText('.timeTask'),stop.prompt)
     assert.deepEqual(await p.locator('[data-organ][aria-pressed=true]').evaluateAll(bs=>bs.map(b=>b.dataset.organ).sort()),[...stop.ids].sort())
     if(i===1){await wait(950);await shot('season-'+t.season+'-'+Number(phone))}
   }
   await tap('[data-step-time="1"]')
 }
 assert.match(await p.innerText('#timeExhibit h3'),/春/)
 await tap('[data-step-time="-1"]')
 await tap('#skyPause')
 assert.equal(await p.locator('.seasonSky .seasonPlant').evaluate(e=>getComputedStyle(e).animationPlayState),'paused')
 await tap('[data-stop-time="2"]')
 await tap('[data-solar="19"]')
 assert.match(await p.innerText('#timeExhibit h3'),/小雪/)
 assert(!await p.isVisible('.seasonSky .seasonPlant'))
 await tap('#visitTour')
 assert.equal(await p.innerText('#headline'),tours[3].stops[2].title)
 assert.equal(await p.getAttribute('[data-solar="19"]','aria-label'),'返回小雪')
 await tap('[data-solar="19"]')
 assert.match(await p.innerText('#timeExhibit h3'),/小雪/)
 await tap('#findAtlas');await p.fill('#findInput','秋天');await tap('#findOption0')
 assert.match(await p.innerText('#timeExhibit h3'),/秋/)
 await p.emulateMedia({reducedMotion:'reduce'})
 assert.equal(await p.locator('.seasonSky .seasonPlant').evaluate(e=>getComputedStyle(e).animationName),'none')
 await tap('#timeMenu');await tap('[data-tour="1"]')
 await tap('#leaveTimeExhibit')
 assert(!await p.isVisible('#seasonSky'))
 assert(!await p.isVisible('#timeExhibit'))
},{phone})
