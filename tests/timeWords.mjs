import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {hours,hourReading} from '../src/hours.js'
import {readingWords,hourWords,scienceWords} from '../src/timeWords.js'
import {circadian} from '../src/circadian.js'
await preview(async({p,tap,shot})=>{
 const fit=async sel=>assert(await p.locator(sel).evaluate(n=>n.scrollWidth<=n.clientWidth+2),sel)
 for(const lang of ['en','zh-Hant']){
   await tap('#localeSwitch');await tap('[data-locale="'+lang+'"]')
   await tap('#journeys');await tap('[data-journey=clock]')
   await fit('#dial');await fit('#dialog')
   await tap('[data-hour="10"]')
   for(const [i,h] of hours.entries()){
     const hour=hourWords(h,lang)
     await p.fill('#dayTime',String(h.start+13))
     assert.equal(await p.innerText('#hourName'),hour.label+' · '+hour.name)
     assert.equal(await p.innerText('#hourPlain'),readingWords(hourReading(h.id),lang).plain)
     assert.equal(await p.innerText('#hourVerse blockquote'),hourReading(h.id).line)
     assert.equal(await p.innerText('#hourGuide'),hour.guide)
     await fit('#timeCard')
   }
   await p.fill('#dayTime','7')
   await tap('#compareTime')
   for(const [i] of hours.entries()){
     await tap('[data-compare-hour="'+i+'"]')
     const modern=scienceWords(circadian[i],i,lang)
     assert.equal(await p.innerText('.modern h3'),modern.title)
     assert.equal(await p.getAttribute('.modern a','href'),modern.source.url)
     await fit('#dialog')
   }
   await tap('[data-compare-hour="10"]')
   await shot('traditional-hours-'+lang)
   await tap('#goCompare')
   assert.equal(await p.inputValue('#dayTime'),'7')
   await tap('#traceVerse')
   assert.equal(await p.innerText('#reading h3'),hourReading('GB').line)
   await tap('[data-reading=plain]')
   assert.equal(await p.innerText('#readingText p'),readingWords(hourReading('GB'),lang).plain)
   await tap('#returnHour')
   assert.equal(await p.inputValue('#dayTime'),'7')
   await tap('#home')
 }
},{viewport:{width:360,height:695}})
