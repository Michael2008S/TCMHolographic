import {chromium} from 'playwright'
import assert from 'node:assert/strict'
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
 await p.goto(url)
 await p.waitForSelector('#loading',{state:'hidden'})
 await p.click('#teacherBtn')
 return p
}
const snap=(p,key)=>p.screenshot({path:'.work/'+key+'.png',fullPage:true})
try{
 const p=await load()
 const clicked=s=>p.click(s)
 const query=async q=>{await p.fill('#query',q);await p.press('#query','Enter')}
 assert.equal(await p.locator('#lectureList option').count(),15)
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
 await p.close()
 console.log('Simulated speech lifecycle, local-only recognition, automatic lecture, interruption and cancellation passed')
 const phone=await load(true,390,844)
 await phone.selectOption('#lectureList','sleepless')
 await phone.click('#silent')
 await phone.click('#lecturePlay')
 await phone.click('#lectureNext')
 await snap(phone,'lecture-phone')
 assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth),390)
 assert.equal(await phone.evaluate(()=>fake.history.length),0)
 await phone.waitForFunction(()=>document.querySelector('#lectureCount').textContent.startsWith('3 /'),null,{timeout:28000})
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
