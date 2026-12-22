import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {seasonReading,seasonWords,termWords,seasonSource} from '../src/seasonCulture.js'

await preview(async({p,tap,shot,wait})=>{
 const fits=async sel=>assert(await p.locator(sel).evaluate(n=>n.scrollWidth<=n.clientWidth+2),sel)
 for(const lang of ['en','zh-Hant','zh-CN']){
   await tap('#localeSwitch');await tap('[data-locale="'+lang+'"]')
   await tap('#journeys');await tap('[data-journey=terms]')
   await fits('#dialog')
   assert.equal(await p.innerText('.termRow [data-term="5"] b'),termWords(5,lang).name)
   await tap('.termRow [data-term="5"]')
   assert.equal(await p.innerText('#seasonCulture b'),'「發陳」')
   assert.equal(await p.innerText('.timeTask'),termWords(5,lang).prompt)
   assert.equal(await p.getAttribute('#seasonCulture a','href'),seasonSource)
   await tap('#visitTour')
   await tap('[data-stop-time="1"]')
   if(lang==='en')assert.equal(await p.innerText('#closeViews [data-view=side]'),'Side')
   await tap('#seasonPair summary')
   await fits('#seasonPair')
   const pending=p.waitForEvent('download')
   await tap('#seasonSave')
   const file=await pending
   assert.equal(await readFile(await file.path(),'utf8'),seasonReading(0,lang).text)
   await tap('#seasonPair summary')
   await tap('#seasonPeer summary')
   await tap('[data-peer-season="2"]')
   assert.equal(await p.innerText('#seasonCulture b'),'「發陳」')
   assert.match(await p.innerText('#seasonPeer article'),/容平/)
   await fits('#timeExhibit')
   await wait(480)
   await shot('season-reading-'+lang)
   await tap('#peerJump')
   assert.equal(await p.getAttribute('#timeExhibit','data-season'),'2')
   assert.equal(await p.innerText('.timeTask'),seasonWords(2,lang).stops[1].prompt)
   assert.equal(await p.getAttribute('[data-stop-time="1"]','aria-pressed'),'true')
   await tap('[data-solar="14"]')
   assert.equal(await p.innerText('.timeTask'),termWords(14,lang).prompt)
   await tap('#visitTour')
   await tap('#seasonPair summary')
   await tap('[data-pair-tour="3"]')
   assert.equal(await p.getAttribute('#timeExhibit','data-season'),'3')
   assert.equal(await p.getAttribute('[data-stop-time="0"]','aria-pressed'),'true')
   await tap('#timeMenu')
   await fits('#seasonPage')
   await tap('#close');await tap('#home')
 }
},{viewport:{width:320,height:640}})
