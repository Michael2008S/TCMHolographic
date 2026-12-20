import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
import {topics} from '../src/observationTopics.js'

for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 const part='#observation ',el=s=>p.locator(part+s),doIt=a=>tap(part+'[data-do="'+a+'"]')
 const week='guanluo.stage.week.v1'
 await tap('#openObservation')
 for(const [i,t] of topics.entries()){
   await doIt('topic'+i)
   await doIt('present')
   for(const [j,[,title]] of t.steps.entries()){
     if(j)await doIt('next')
     if(i===1)await p.setViewportSize(j===1?{width:844,height:390}:phone?{width:320,height:568}:{width:1440,height:900})
     if(phone&&i===2&&j===0)await p.setViewportSize({width:390,height:664})
     await wait(820)
     assert.equal(await el('section:not([hidden]) > h2').innerText(),title)
     if(i===0&&j===1){
       await doIt('hide')
       await tap(part+'#launch')
       assert.equal(await el('section:not([hidden]) > h2').innerText(),title)
       await doIt('prev')
       await doIt('next')
     }
     const guide=await el('section.guide').boundingBox(),body=await p.locator('#viewer').boundingBox()
     assert(body.height>235&&(body.y+body.height<=guide.y+1||body.x+body.width<=guide.x+1),JSON.stringify({guide,body}))
     const heading=await p.locator('#headline').boundingBox(),tools=await p.locator('#tools').boundingBox()
     const gap=Math.max(tools.y-heading.y-heading.height,heading.x-tools.x-tools.width)
     assert(gap>=4&&tools.y+tools.height<=body.y+body.height,JSON.stringify({heading,tools,body}))
     const covered=await p.evaluate(()=>{
       const tools=document.getElementById('tools').getBoundingClientRect()
       return [...document.querySelectorAll('#tools button,#labels button:not([hidden])')].filter(b=>{
         const r=b.getBoundingClientRect()
         if(!r.width||!r.height)return false
         if(b.closest('#tools'))return !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
         return r.left<tools.right&&r.right>tools.left&&r.top<tools.bottom&&r.bottom>tools.top
       }).map(b=>b.id||b.textContent)
     })
     assert.deepEqual(covered,[])
     if(phone)await shot('observe-'+i+'-'+j)
   }
   await doIt('source')
   assert.deepEqual(await el('article a').evaluateAll(links=>links.map(a=>a.href)),t.sources.map(s=>new URL(s.url).href))
   if(t.quiz){
     await doIt('quiz')
     await doIt(t.quiz.choices.find(([id])=>id!==t.quiz.answer)[0])
     assert.match(await el('#quizAnswer').innerText(),new RegExp(t.quiz.hint.slice(0,5)))
     await doIt(t.quiz.answer)
     assert.match(await el('#quizAnswer').innerText(),/答对/)
   }else await doIt('result')
   if(!i)assert.equal(await p.evaluate(key=>localStorage.getItem(key),week),null)
   await doIt('week')
   await doIt('start');await doIt('rate1')
   await doIt('topic'+i)
   await doIt('share')
   assert.equal(new URL(await el('#topicURL').inputValue()).hash,'#scene/1/observe/'+t.id)
   await el('#topicReceiver').selectOption('legacy')
   const compatible=await el('#topicURL').inputValue()
   assert.equal(new URL(compatible).hash,'#scene/1/'+t.scene)
   assert.equal(await el('section nav a').getAttribute('href'),compatible)
   assert.match(await el('#topicScope').innerText(),/不带问题与讲解/)
   await el('#topicOriginal summary').click()
   assert.equal(await el('#topicOriginal input').inputValue(),'#scene/1/observe/'+t.id)
   if(i===0)await shot('observe-receiver-'+Number(phone))
   await el('#topicReceiver').selectOption('exact')
   assert(await el('#topicOriginal').isHidden())
   const hash=new URL(await el('#topicURL').inputValue()).hash
   assert.equal(hash,'#scene/1/observe/'+t.id)
   if(i===0){
     const peer=await p.context().browser().newPage({offline:true,viewport:{width:390,height:664}})
     const errors=[]
     peer.on('pageerror',e=>errors.push(e.message))
     try{
       await peer.goto(p.url().split('#')[0]+hash,{timeout:60000})
       await peer.waitForSelector(part+'section:not([hidden]) > h2')
       assert.equal(await peer.locator(part+'section:not([hidden]) > h2').innerText(),t.question)
       assert.equal(await peer.evaluate(key=>localStorage.getItem(key),week),null)
       assert.equal(await peer.locator(part+'#quizAnswer').textContent(),'')
       assert.deepEqual(errors,[])
     }finally{await peer.close()}
   }
   await doIt('result')
   await doIt('home')
 }
 const data=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),week)
 assert.deepEqual(Object.values(data).map(plan=>plan.entries.filter(v=>v!==null)),[[1],[1],[1]])
 await p.reload({timeout:80000})
 await p.waitForSelector('#loading',{state:'hidden'})
 await tap('#openWeek')
 for(const [i,t] of topics.entries()){
   await doIt('tab'+i)
   assert((await el('.days').innerText()).includes(t.options[1]))
 }
 await doIt('present')
 assert.equal(await el('section:not([hidden]) > h2').innerText(),topics.at(-1).steps[0][1])
},{phone,viewport:phone?{width:320,height:568}:undefined})
