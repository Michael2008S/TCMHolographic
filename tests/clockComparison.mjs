import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {checkTimeAtlas} from './timeAtlasCheck.mjs'
import {hours,hourReading} from '../src/hours.js'
import {circadian} from '../src/circadian.js'
for(const phone of [true,false])await preview(async({p,tap,shot})=>{
 // Pin local wall time in the page. Returning to the initial period keeps
 // its exact minute, while switching periods starts at the first minute.
 const minute=phone?91:797 // 01:31 (丑时) and 13:17 (未时)
 await p.clock.setFixedTime(await p.evaluate(m=>new Date(2026,0,12,0,m).getTime(),minute))
 await checkTimeAtlas({p,phone,tap,shot})
 await tap('#journeys');await tap('[data-journey=clock]')
 await tap('#compareFromList')
 assert.equal(await p.getAttribute('[data-compare-hour][aria-pressed=true]','data-compare-hour'),phone?'11':'5')
 for(const [i,hour] of hours.entries()){
   await tap('[data-compare-hour="'+i+'"]')
   assert.match(await p.innerText('#dualColumns .traditional'),new RegExp(hour.label+' · '+hour.name))
   assert.equal(await p.innerText('#dualColumns blockquote'),hourReading(hour.id).line)
   assert.equal(await p.innerText('#dualColumns .modern h3'),circadian[i].title)
   assert.equal(await p.getAttribute('#dualColumns .modern a','href'),circadian[i].source.url)
   assert.equal(await p.locator('#timeCompare [aria-pressed=true]').count(),1)
 }
 assert(await p.locator('#dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 const [a,b]=await p.locator('#dualColumns section').evaluateAll(list=>list.map(el=>el.getBoundingClientRect().top))
 assert.equal(a===b,!phone)
 await shot('hour-compare-'+Number(phone))
 await tap('#goCompare')
 assert.equal(await p.inputValue('#dayTime'),phone?'91':'60')
 await p.fill('#dayTime','112')
 await tap('#compareTime')
 assert.equal(await p.getAttribute('[data-compare-hour="11"]','aria-pressed'),'true')
 await tap('[data-compare-hour="2"]');await tap('#close')
 assert.equal(await p.inputValue('#dayTime'),'112')
 await tap('#compareTime');await tap('#goCompare')
 assert.equal(await p.inputValue('#dayTime'),'112')
 await tap('#timeFlow');await tap('#compareTime')
 await tap('[data-compare-hour="10"]');await tap('#goCompare')
 assert.equal(await p.inputValue('#dayTime'),'1380')
 assert.equal(await p.innerText('#clockMode'),'时辰漫游')
},{phone,viewport:phone?{width:320,height:640}:undefined})
