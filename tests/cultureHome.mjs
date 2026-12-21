import {preview} from './preview.mjs'
import assert from 'node:assert/strict'

for(const phone of [true,false])await preview(async({p,tap,shot,wait})=>{
 const store=()=>p.evaluate(()=>localStorage.getItem('guanluo.library.v1.visits'))
 const date=async d=>p.evaluate(day=>{window.day=day;document.dispatchEvent(new Event('visibilitychange'))},d)
 const next=()=>tap('#walkAdvance')
 assert.match((await p.textContent('.welcome h2')).replace(/\s/g,''),/观察中医的文化脉络/)
 await tap('#beginWalk')
 await next();await next()
 await tap('#walkLook')
 await tap('#walkQuiz button:nth-of-type(1)')
 assert.match(await p.innerText('#walkQuiz [role=status]'),/食指/)
 assert(await p.isHidden('#walkQuiz button:last-of-type'))
 await shot('wrist-reading-'+phone)
 await tap('#walkQuiz button:nth-of-type(2)')
 await tap('#walkQuiz button:last-of-type')
 assert.match(await p.innerText('#walkQuiz blockquote'),/大指/)
 await tap('#walkQuiz button:nth-of-type(1)')
 await tap('#walkQuiz button:last-of-type')
 assert(await p.isVisible('#walkPanel'))
 assert.equal(await store(),null)
 await next();await wait(480);await next();await next()
 const original=await store()
 assert(original)
 assert(await p.isHidden('#compareVisit'))
 await date(1)
 await tap('#compareVisit')
 assert.match(await p.innerText('#yesterday'),/腕后两条线/)
 assert(await p.evaluate(()=>document.querySelector('#yesterday strong').getBoundingClientRect().top>=document.querySelector('#dialog .dialogHead').getBoundingClientRect().bottom))
 await shot('yesterday-reading-'+phone)
 await tap('#yesterday button:has-text("從腕後")')
 assert.match(await p.innerText('#reading h3'),/從腕後/)
 await tap('#home')
 await tap('#compareVisit')
 await tap('#yesterday button:has-text("换到时辰")')
 await p.waitForSelector('#hourName')
 assert.match(await p.innerText('#hourName'),/寅时/)
 assert.equal(await store(),original)
 await tap('#home');await date(2)
 assert(await p.isHidden('#compareVisit'))
},{phone,viewport:phone?{width:320,height:568}:undefined,init:()=>{
 const Native=Date
 window.day=0
 window.Date=class extends Native{
   constructor(...args){super(...(args.length?args:[2028,2,window.day,12]))}
   static now(){return +new Native(2028,2,window.day,12)}
 }
}})
