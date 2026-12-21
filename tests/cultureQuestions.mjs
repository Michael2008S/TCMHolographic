import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {readings,readingLink} from '../src/readings.js'
import {hourSource,readingWords} from '../src/timeWords.js'
import {hourReading} from '../src/hours.js'
import {culturePrompt} from '../src/cultureQuestions.js'
import {termWords,seasonWords,seasonSource} from '../src/seasonCulture.js'
import {calendarSource,positionSource} from '../src/solarTerms.js'

for(const phone of [true,false])await preview(async({p,tap,ask,shot,wait})=>{
 const requests=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
 const reply=()=>p.innerText('#pocketAnswer')
 const refs=async(...expected)=>{
   assert.deepEqual(await p.locator('#pocketAnswer a').evaluateAll(as=>as.map(a=>a.getAttribute('href'))),expected)
   assert(await p.locator('#pocket').evaluate(n=>n.scrollWidth<=n.clientWidth+2))
 }
 const close=()=>tap('#pocketClose')
 for(const lang of phone?['zh-CN','zh-Hant','en']:['zh-CN','en']){
   if(lang!=='zh-CN'){
     await tap('#localeSwitch');await tap('[data-locale="'+lang+'"]')
   }
   const follow=key=>tap('#pocketAnswer button:has-text("'+culturePrompt(key,lang)+'")')
   const fork=readings.find(r=>r.key==='LU-fork')
   await tap('#openVerses');await p.selectOption('#verseSet','0')
   await tap('[data-pick="1"]');await tap('[data-onbody="1"]')
   await tap('[data-reading=plain]');await tap('#askVerse')
   assert((await reply()).includes(readingWords(fork,lang).plain),await reply())
   await refs(readingLink(fork))
   await follow('compare')
   assert.match(await reply(),/從腕後.*循魚際/s)
   await refs(readingLink(fork),readingLink(hourReading('LU')))
   assert.equal(await p.locator('#pocketAnswer .pocketReply').evaluate(n=>getComputedStyle(n).whiteSpace),'pre-line')
   await wait(220);await shot('ask-classics-'+lang+'-'+phone)
   await ask(culturePrompt('picture',lang))
   assert((await reply()).includes(readingWords(fork,lang).hint))
   await ask(culturePrompt('hour',lang))
   await refs()
   await close()
   assert.equal(await p.getAttribute('[data-reading=plain]','aria-pressed'),'true')
   await tap('#returnPair')
   assert.equal(await p.inputValue('#verseSet'),'0')
   await tap('#close');await tap('#home')

   await tap('#journeys');await tap('[data-journey=clock]');await tap('[data-hour="0"]')
   await p.fill('#dayTime','189')
   await tap('#askHour')
   assert.match(await reply(),/03:09.*循魚際/s)
   await refs(hourSource,readingLink(hourReading('LU')))
   await follow('plain');await refs(readingLink(hourReading('LU')))
   await close()
   assert.equal(await p.inputValue('#dayTime'),'189')
   await p.fill('#dayTime','7')
   await tap('#askHour')
   assert.match(await reply(),/00:07.*起於目銳眥/s)
   await refs(hourSource,readingLink(hourReading('GB')))
   await shot('ask-hour-'+lang+'-'+phone)
   await close()
   if(lang==='zh-CN'){
     await tap('#timeFlow');await wait(250);await tap('#askHour')
     const time=await p.textContent('#wallTime')
     assert.match(time,/^\d\d:\d\d$/)
     assert((await reply()).includes(time))
     await close();await wait(400)
     assert.equal(await p.textContent('#wallTime'),time)
   }
   await tap('#home')
   await tap('#journeys');await tap('[data-journey=terms]');await tap('.termRow [data-term="5"]')
   await tap('#askSeason')
   assert((await reply()).includes(termWords(5,lang).name),await reply())
   await refs(seasonSource)
   await follow('term')
   await refs(calendarSource,positionSource)
   assert((await reply()).includes(termWords(5,lang).longitude+'°'))
   await follow('picture');assert((await reply()).includes(termWords(5,lang).prompt))
   await close()
   await tap('#visitTour');await tap('[data-stop-time="1"]')
   await tap('#askSeason');await follow('peer')
   assert.match(await reply(),/發陳.*蕃秀/s)
   await refs(seasonSource)
   await follow('picture')
   assert((await reply()).includes(seasonWords(0,lang).stops[1].prompt))
   await close()
   assert.equal(await p.getAttribute('[data-stop-time="1"]','aria-pressed'),'true')
   await tap('#home')
 }
 assert.deepEqual(requests,[])
 assert.equal(await p.evaluate(()=>localStorage.getItem('guanluo.library.v1.visits')),null)
},{phone,...(phone?{viewport:{width:320,height:640}}:{})})
