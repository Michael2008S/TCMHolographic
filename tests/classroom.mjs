import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {byCourse} from '../src/quiz.js'
import {mkdir} from 'node:fs/promises'
await mkdir('.work',{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-first-run','--mute-audio','--disable-background-networking','--enable-unsafe-swiftshader']})
const errors=[]
const url=new URL('../dist/index.html',import.meta.url).href
async function load(mock=true,width=1440,height=900){
 const p=await browser.newPage({viewport:{width,height},isMobile:width<600,hasTouch:width<600})
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message.substring(0,240)))
 await p.route(/^https?:/,r=>{errors.push(r.request().url());return r.abort()})
 if(mock)await p.addInitScript(()=>{
   const fake=window.fake={history:[],queued:[],mode:'available',end(){this.queued.shift()?.onend?.()}}
   class Recognizer{
     get processLocally(){return this.local}
     set processLocally(b){this.local=b}
     static async available(config){
       if(!config.processLocally)throw Error('not local')
       return fake.mode
     }
     static async install(){fake.mode='available';return true}
     start(){if(!this.local)throw Error('not local');fake.rec=this}
     abort(){this.onend()}
     stop(){this.onend()}
   }
   Object.defineProperty(window,'SpeechRecognition',{value:Recognizer})
   const synth={
     addEventListener(){},
     getVoices:()=>[{name:'测试中文',lang:'zh-CN',localService:true,voiceURI:'local'},{name:'其他',lang:'zh-CN',localService:false,voiceURI:'online'}],
     speak(u){
       if(!u.voice.localService)throw Error('unexpected voice')
       fake.history.push([u.text,u.rate])
       fake.queued.push(u)
     },
     cancel(){fake.old=fake.queued.shift();fake.queued=[]}
   }
   Object.defineProperty(window,'speechSynthesis',{value:synth})
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}})
 })
 if(mock==='live'){
   await p.route('http://127.0.0.1:4176/',async r=>{
     const {readFile}=await import('node:fs/promises')
     const html=await readFile(new URL(url),'utf8')
     await r.fulfill({contentType:'text/html',body:html.replace('<body>','<body data-dictation="mac" data-teacher="qwen">')})
   })
   await p.addInitScript(()=>{
     const s=window.sessionTest={turn:0}
     window.WebSocket=class{
       constructor(){s.socket=this;this.readyState=1;queueMicrotask(()=>this.onopen())}
       addEventListener(){}
       send(value){if(value==='begin')s.turn++}
       close(){this.onclose()}
     }
     window.AudioContext=class{
       constructor(){this.audioWorklet={addModule:async()=>{}}}
       async resume(){}
       async close(){}
       createMediaStreamSource(){return {connect(){}}}
     }
     window.AudioWorkletNode=class{
       constructor(){s.node=this;this.port={}}
       connect(){}
       disconnect(){}
     }
     Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>({
       getTracks:()=>[{stop(){s.stopped=true}}],getAudioTracks:()=>[{}]
     })}})
     window.fetch=async(path,options)=>{
       s.teach=(s.teach||0)+1
       if(path!=='/teach')throw Error(path)
       if(s.delay)await new Promise(resolve=>{s.release=resolve;s.signal=options.signal})
       return {ok:false}
     }
     s.feed=()=>{
       for(let i=0;i<140;i++)s.node.port.onmessage({data:new Float32Array(128).fill(i<32?.13:0)})
     }
     s.speak=(text,stale=false)=>{
       s.feed()
       if(stale)s.socket.onmessage({data:JSON.stringify({turn:s.turn-1,final:'桔梗'})})
       s.socket.onmessage({data:JSON.stringify({turn:s.turn,final:text})})
     }
   })
 }
 await p.goto(mock==='live'?'http://127.0.0.1:4176/':url)
 await p.waitForSelector('#loading',{state:'hidden'})
 await p.click('#teacherBtn')
 return p
}
const snap=(p,key)=>p.screenshot({path:'.work/'+key+'.png',fullPage:true})
try{
 const p=await load()
 const clicked=s=>p.click(s)
 const query=async q=>{await p.fill('#query',q);await p.press('#query','Enter')}
 assert.equal(await p.locator('#lectureList option').count(),33)
 assert.equal(await p.locator('#speaker option').count(),1)
 await clicked('#lecturePlay')
 assert.equal(await p.innerText('#headline'),'症状推演')
 await p.evaluate(()=>fake.end())
 const current=await p.innerText('#lectureText .current')
 await clicked('#lecturePlay')
 await p.evaluate(()=>fake.old?.onend?.())
 assert.equal(await p.innerText('#lecturePlay'),'继续讲课')
 await clicked('#lecturePlay')
 assert.equal(await p.innerText('#lectureText .current'),current)
 await p.selectOption('#voiceRate','1.2')
 assert.deepEqual(await p.evaluate(()=>fake.history.at(-1)),[current,1.2])
 await p.evaluate(()=>{for(let i=0;i<3;i++)fake.end()})
 assert.equal(await p.innerText('#lectureCount'),'2 / 6')
 await clicked('#lectureNext')
 assert.equal(await p.innerText('#headline'),'肺气上逆')
 await clicked('#lectureSource')
 assert.match(await p.innerText('#detail'),/肺气上逆/)
 await clicked('#close')
 await clicked('#lecturePlay')
 await clicked('#autoRead')
 await clicked('#talk')
 assert.equal(await p.innerText('#lecturePlay'),'继续讲课')
 await p.evaluate(()=>{
   const r=[{transcript:'讲讲胃气上逆'}]
   r.isFinal=false;fake.rec.onresult({results:[r]})
 })
 assert.equal(await p.inputValue('#query'),'')
 await p.evaluate(()=>{
   const r=[{transcript:'讲讲胃气上逆'}];r.isFinal=true
   fake.rec.onresult({results:[r]})
 })
 assert.equal(await p.inputValue('#query'),'讲讲胃气上逆')
 assert.equal(await p.locator('.reply').count(),0)
 await p.press('#query','Enter')
 await p.waitForSelector('.reply')
 assert.match(await p.innerText('.reply'),/胃气上逆/)
 assert.equal(await p.innerText('#headline'),'胃气上逆')
 assert.equal(await p.isVisible('#voiceStop'),true)
 await clicked('#voiceStop')
 await query('继续讲课')
 assert.equal(await p.innerText('#headline'),'肺气上逆')
 assert.equal(await p.innerText('#lectureCount'),'3 / 6')
 await p.evaluate(()=>{for(let i=0;i<60;i++)fake.end()})
 assert.equal(await p.innerText('#lectureMode'),'本课结束')
 await p.selectOption('#lectureList','xys')
 await clicked('#lecturePlay')
 await clicked('#lectureNext')
 await clicked('#lectureNext')
 assert.match(await p.innerText('#lectureTitle'),/健脾和中/)
 assert.equal(await p.locator('.dispensary button.lit').count(),2)
 await clicked('#lecturePrev')
 await clicked('#lectureRepeat')
 await clicked('#lectureStop')
 await p.evaluate(()=>fake.mode='downloadable')
 await clicked('#talk')
 await clicked('#installSpeech')
 assert.match(await p.innerText('#voiceStatus'),/安装完成/)
 await clicked('#talk')
 await p.evaluate(()=>{fake.rec.onerror({error:'not-allowed'});fake.rec.onend()})
 assert.match(await p.innerText('#voiceStatus'),/权限/)
 await clicked('#talk')
 await clicked('#exitClass')
 await p.evaluate(()=>{const r=[{transcript:'已取消'}];r.isFinal=true;fake.rec.onresult({results:[r]})})
 assert.equal(await p.inputValue('#query'),'')
 await clicked('#teacherBtn')
 await clicked('#lecturePlay')
 await p.evaluate(()=>fake.queued[0].onerror())
 assert.match(await p.innerText('#lectureMode'),/字幕/)
 await clicked('#clearClass')
 assert.equal(await p.isVisible('#lectureDeck'),false)
 await p.selectOption('#lectureList','LU')
 await clicked('#lecturePlay')
 await clicked('#lectureSteps button:nth-child(3)')
 assert.match(await p.innerText('#lectureTitle'),/列缺/)
 assert.match(await p.innerText('#content'),/列缺/)
 await clicked('#lectureSource')
 assert.match(await p.innerText('#detail'),/列缺/)
 await clicked('#close')
 await clicked('#lecturePlay')
 await p.waitForTimeout(750)
 await snap(p,'lesson-meridian')
 await clicked('#exitClass')
 await clicked('nav [data-go=herb]')
 await clicked('#teacherBtn')
 assert.match(await p.innerText('#bookmark'),/列缺/)
 await clicked('#lecturePlay')
 assert.equal(await p.innerText('#lectureCount'),'3 / 4')
 assert.match(await p.innerText('#lectureTitle'),/列缺/)
 await p.selectOption('#lectureList','generate')
 await clicked('#lecturePlay')
 assert.match(await p.innerText('#caption'),/肝木/)
 await clicked('#lectureNext')
 await p.waitForTimeout(750)
 await snap(p,'lesson-elements')
 await p.selectOption('#lectureList','lungQi')
 await clicked('#lecturePlay')
 await clicked('#lectureNext')
 assert.match(await p.innerText('#lectureTitle'),/肃降/)
 await p.close()
 console.log('Simulated speech lifecycle, local-only recognition, automatic lecture, interruption and cancellation passed')
 const rt=await load('live')
 await rt.click('#lecturePlay')
 await rt.evaluate(()=>fake.end())
 const spot=await rt.innerText('#lectureText .current')
 await rt.click('#liveToggle')
 await rt.waitForFunction(()=>!!sessionTest.node)
 await rt.evaluate(()=>{sessionTest.delay=true;sessionTest.speak('讲讲胃气上逆')})
 await rt.waitForSelector('.waiting')
 await rt.evaluate(()=>{sessionTest.delay=false;sessionTest.speak('讲讲心脾两虚',true)})
 await rt.waitForSelector('.reply')
 assert.equal(await rt.evaluate(()=>sessionTest.signal.aborted),true)
 await rt.evaluate(()=>sessionTest.release())
 assert.equal(await rt.locator('.reply').count(),1)
 assert.match(await rt.innerText('.reply'),/心脾两虚/)
 await rt.evaluate(()=>sessionTest.speak('再详细讲讲'))
 await rt.locator('.reply').nth(1).waitFor()
 assert.match(await rt.locator('.reply').last().innerText(),/营失濡养/)
 await rt.evaluate(()=>{for(let i=0;i<20;i++)fake.end()})
 assert.match(await rt.innerText('#liveStatus'),/3 秒后/)
 await rt.evaluate(()=>sessionTest.speak('暂停讲课'))
 await rt.waitForTimeout(3200)
 assert.equal(await rt.innerText('#lecturePlay'),'继续讲课')
 await rt.evaluate(()=>sessionTest.speak('继续讲课'))
 assert.equal(await rt.innerText('#lectureText .current'),spot)
 await rt.evaluate(()=>sessionTest.speak(''))
 assert.match(await rt.innerText('#liveStatus'),/未听清/)
 await rt.waitForFunction(()=>document.querySelector('#lecturePlay').textContent==='暂停')
 assert.equal(await rt.innerText('#lectureText .current'),spot)
 await rt.evaluate(()=>{
   const s=sessionTest
   s.feed();s.feed()
   s.socket.onmessage({data:JSON.stringify({turn:s.turn,final:'讲讲胃气'})})
   s.socket.onmessage({data:JSON.stringify({turn:s.turn,final:'上逆'})})
 })
 await rt.locator('.reply').nth(2).waitFor()
 assert.equal(await rt.locator('.student').last().innerText(),'讲讲胃气上逆')
 await rt.click('#barge')
 assert.equal(await rt.evaluate(()=>fake.queued.length),0)
 await rt.evaluate(()=>sessionTest.speak('随堂测验'))
 await rt.waitForSelector('#quizPanel .answers')
 await rt.evaluate(()=>sessionTest.speak('我选第二个'))
 assert.equal(await rt.locator('#quizPanel .answers button:disabled').count(),3)
 await rt.evaluate(()=>sessionTest.speak('选一'))
 await rt.evaluate(()=>sessionTest.speak('下一题'))
 assert.match(await rt.innerText('.quizHead'),/2 \/ 2/)
 await rt.evaluate(()=>sessionTest.speak('继续讲课'))
 assert.equal(await rt.innerText('#lectureText .current'),spot)
 const calls=await rt.evaluate(()=>sessionTest.teach)
 await rt.evaluate(()=>sessionTest.speak('我学到哪了？'))
 assert.match(await rt.locator('.reply').last().innerText(),/上次在.*建议听/)
 assert.equal(await rt.evaluate(()=>sessionTest.teach),calls)
 await rt.evaluate(()=>sessionTest.speak('继续讲课'))
 await rt.keyboard.press('Escape')
 assert.equal(await rt.evaluate(()=>sessionTest.stopped),true)
 assert.equal(await rt.getAttribute('#liveToggle','aria-pressed'),'false')
 await rt.close()
 console.log('Simulated mid-generation interruption, repeated follow-up, stale response, resume and microphone release passed')
 const student=await load()
 const click=s=>student.click(s)
 const stored=()=>student.evaluate(()=>JSON.parse(localStorage.getItem('guanluo.learning.v1')))
 await student.selectOption('#lectureList','LU')
 await click('#lecturePlay')
 await click('#lectureNext')
 await student.evaluate(()=>fake.end())
 const line=await student.innerText('#lectureText .current')
 await click('#openLearning')
 await click('[data-tab=settings]')
 await student.selectOption('#pref-focus','十四经脉精读')
 await student.selectOption('#pref-delay','5')
 await student.check('#pref-autoQuiz')
 await click('#closeLearning')
 await student.reload()
 await student.waitForSelector('#loading',{state:'hidden'})
 await click('#teacherBtn')
 assert.equal(await student.evaluate(()=>fake.history.length),0)
 await click('#lastLesson')
 assert.equal(await student.innerText('#lectureText .current'),line)
 assert.deepEqual((await stored()).courses.LU.done,[])
 await student.evaluate(()=>{for(let i=0;i<40;i++)fake.end()})
 await student.waitForSelector('#quizPanel .answers')
 assert.deepEqual((await stored()).courses.LU.done,[1,2,3])
 assert.equal((await stored()).prefs.delay,'5')
 async function answer(correct){
   const prompt=await student.innerText('#quizPanel h3')
   const q=byCourse.LU.find(q=>q.prompt===prompt)
   const choices=await student.locator('.answers strong').allTextContents()
   const i=choices.findIndex(text=>(text===q.answer)===correct)
   await student.locator('.answers button').nth(i).click()
   assert.match(await student.innerText('.feedback'),correct?/答对/:/错题/)
   return q
 }
 const wrong=await answer(false)
 await student.fill('#query','我的学习进度')
 await student.press('#query','Enter')
 await student.waitForSelector('#suggestions button:text("回到测验")')
 await click('#suggestions button:text("回到测验")')
 assert.equal(await student.innerText('#quizPanel h3'),wrong.prompt)
 assert.equal((await stored()).scores[wrong.id].tries,1)
 await snap(student,'quiz-feedback')
 await student.getByText('查阅依据',{exact:true}).click()
 await student.waitForSelector('#dialog[open]')
 await click('#close')
 await click('#quizPanel .filled')
 await answer(true)
 await click('#quizPanel .filled')
 await answer(true)
 await click('#quizPanel .filled')
 assert.match(await student.innerText('#quizPanel h3'),/2 \/ 3/)
 await click('#openLearning')
 assert.match(await student.innerText('.learnHero'),/上次答错/)
 await snap(student,'learning-center')
 await click('[data-tab=missed]')
 await click('#learnBody .filled')
 assert.equal(await student.innerText('#quizPanel h3'),wrong.prompt)
 await answer(true)
 assert.deepEqual((await stored()).scores[wrong.id].wrong,false)
 await click('#openLearning')
 await click('[data-tab=missed]')
 assert.equal(await student.locator('#learnBody .learnItem').count(),0)
 await click('[data-tab=settings]')
 await student.uncheck('#pref-autoQuiz')
 await student.check('#pref-reviewOnPlay')
 await click('#closeLearning')
 await click('#quizPanel .quizHead button')
 await click('#lecturePlay')
 await click('#lectureNext')
 await click('#startQuiz')
 const retry=await answer(false)
 assert.notEqual(retry.index,3)
 await student.getByText('回听本节',{exact:true}).click()
 await student.evaluate(()=>{for(let i=0;i<10;i++)fake.end()})
 await student.waitForSelector('#quizPanel .answers')
 assert.equal(await student.innerText('#quizPanel h3'),retry.prompt)
 await answer(true)
 await click('#quizPanel .filled')
 await student.getByRole('button',{name:'继续讲课',exact:true}).click()
 assert.equal(await student.innerText('#lectureCount'),(retry.index+2)+' / 4')
 await click('#openLearning')
 await click('[data-tab=settings]')
 await click('#learnBody summary')
 await click('#learnBody .danger')
 assert.deepEqual((await stored()).scores,{})
 assert.deepEqual((await stored()).courses,{})
 await student.close()
 console.log('Quiz grading, citations, chapter coverage, preferences, reload, review, and learning reset passed')
 const phone=await load(true,390,844)
 await phone.selectOption('#lectureList','sleepless')
 await phone.click('#silent')
 await phone.click('#lecturePlay')
 await phone.click('#lectureNext')
 await snap(phone,'lecture-phone')
 assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),390)
 assert.equal(await phone.evaluate(()=>fake.history.length),0)
 await phone.waitForFunction(()=>document.querySelector('#lectureCount').textContent.startsWith('3 /'),null,{timeout:28000})
 await phone.click('#startQuiz')
 await phone.locator('#quizPanel .answers button').first().click()
 await snap(phone,'quiz-phone')
 assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),390)
 await phone.click('#openLearning')
 await snap(phone,'learning-phone')
 assert.equal(await phone.evaluate(()=>document.querySelector('#learning').scrollWidth<=document.querySelector('#learning').clientWidth),true)
 await phone.close()
 console.log('Mobile silent caption timer passed')
 const live=await load(false)
 await live.selectOption('#lectureList','xys')
 await live.waitForFunction(()=>!document.querySelector('#speaker').disabled)
 await live.evaluate(()=>{
   window.lines=[]
   const play=speechSynthesis.speak.bind(speechSynthesis)
   speechSynthesis.speak=u=>{
     u.addEventListener('end',()=>lines.push([u.text,u.voice.name,u.voice.localService]))
     play(u)
   }
 })
 await live.click('#lecturePlay')
 await live.click('#lectureNext')
 await live.waitForFunction(()=>lines.length>0,null,{timeout:22000})
 console.log('Native synthesis end event',await live.evaluate(()=>lines[0]))
 await snap(live,'lecture')
 await live.click('#lecturePlay')
 await live.selectOption('#lectureList','heartSpleen')
 await live.check('#silent')
 await live.click('#lecturePlay')
 await live.click('#lectureSteps button:nth-child(4)')
 await live.waitForTimeout(700)
 await snap(live,'lecture-case')
 await live.close()
 assert.deepEqual(errors,[])
 console.log('No external requests or uncaught browser errors.')
}finally{await browser.close()}
