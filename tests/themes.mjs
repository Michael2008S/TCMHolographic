import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

for(const phone of [true,false])await preview(async({p,tap,shot,wait})=>{
 const list=async()=>{
   await tap('#journeys');await tap('[data-journey="collection"]')
 }
 await list()
 await shot('themes'+Number(phone))
 await tap('.themeEntry:first-of-type>details>summary')
 await tap('.themeEntry:first-of-type details details:last-of-type>summary')
 const sources=await p.innerText('.themeEntry:first-of-type details details:last-of-type')
 assert.match(sources,/R04/)
 assert.match(sources,/R05/)
 await tap('.themeEntry:first-of-type [data-note-index]')
 assert.match(await p.innerText('#reading h3'),/腕後/)
 await list()
 await tap('[data-theme="lung-two-fingers"]:not([data-audio])')
 await tap('#projectPause')
 assert.match(await p.innerText('#projectTitle'),/定位中府/)
 await tap('#projectNext')
 assert.match(await p.innerText('#projectTitle'),/肺经联动/)
 await tap('#projectNext')
 await p.locator('#projectSeek').fill('729')
 assert.match(await p.innerText('#projectLine'),/食指/)
 await wait(780);await shot('themeWrist'+Number(phone))
 await tap('#projectStop')
 if(process.env.THEME_FILE){
   await list()
   await tap('[data-theme="foot-route"]:not([data-audio])')
   await tap('#projectPause')
   assert.match(await p.innerText('#projectTitle'),/胃经/)
   await tap('#projectNext')
   assert.match(await p.innerText('#projectTitle'),/足三里/)
   await wait(820);await shot('themeDraft'+Number(phone))
 }
},{phone,...(process.env.THEME_FILE?{url:pathToFileURL(resolve(process.env.THEME_FILE)).href,offline:true}:{})})
