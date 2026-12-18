// Opt in with GUANLUO_OLLAMA_MODEL. No downloads and no cloud requests.
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {checkedPlan} from '../src/shotOptions.js'
import {title} from '../src/storyboard.js'
import {classify} from '../tools/intent.mjs'
import {course} from '../src/knowledge.js'

if(!process.env.GUANLUO_OLLAMA_MODEL)throw Error('请用 GUANLUO_OLLAMA_MODEL 指定本机模型')
for(const [q,key] of [['向下向内运动','sink'],['向上向外运动','spread'],['腕后分出，走向哪根手指','branch'],['沿上肢内侧前缘下行','main']]){
 let picked
 const result=await classify(q,process.env.GUANLUO_OLLAMA_MODEL,async (url,init)=>{
   const r=await fetch(url,init)
   if(r.ok&&url.endsWith('/chat'))picked=JSON.parse((await r.clone().json()).message.content).key
   return r
 })
 assert(Object.hasOwn(course.cards,picked)&&picked===result.key)
 assert.equal(result.key,key)
 console.log('本机分类',q,key)
}
const port=Number(process.env.GUANLUO_TEST_PORT||4198)
const child=fork('tools/serve.mjs',[],{env:{...process.env,
 GUANLUO_PORT:String(port),GUANLUO_HOME:resolve('.work/ollama-browser-test'),
 GUANLUO_TEACHER:'0',GUANLUO_MODEL:'',DEEPSEEK_API_KEY:''
}})
try{
 await Promise.race([once(child,'message'),once(child,'exit').then(()=>{throw Error('启动失败')})])
 await preview(async({p,tap,wait,ask,shot})=>{
   const external=[]
   p.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith('http://127.0.0.1:'+port+'/'))external.push(new URL(r.url()).origin)})
   for(const [i,q] of ['肺经经过哪里','先看肺部，再看剖面，最后沿肺经漫游','看看心脏','演示胃经和足三里'].entries()){
     await tap('#openPocket')
     await ask(q)
     await tap('.planCard summary')
     assert.equal(await p.getByText('同意并用 DeepSeek 编排').count(),0)
     const next=p.waitForResponse(r=>r.url().endsWith('/plan'),{timeout:36000})
     const start=performance.now()
     await p.getByText('用 Ollama 编排',{exact:true}).tap()
     const res=await next
     assert.equal(res.status(),200)
     const data=res.request().postDataJSON()
     assert.deepEqual(Object.keys(data).sort(),['consent','keys','provider'])
     assert.equal(data.provider,'ollama')
     assert.equal(data.consent,true)
     const steps=checkedPlan(data.keys,(await res.json()).shots)
     await p.getByText('Ollama 已编排',{exact:false}).waitFor()
     console.log('本机模型',Math.round(performance.now()-start)+'ms',steps.map(s=>title(s)+' '+s.seconds+'s').join(' → '))
     if(i===1)await shot('ollamaReal')
     await tap('#playPlan')
     await wait(730)
     await tap('#projectPause')
     for(const [j,s] of steps.entries()){
       assert((await p.innerText('#projectTitle')).includes(title(s)))
       await p.locator('#projectSeek').fill('480')
       assert.equal(await p.inputValue('#projectSeek'),'480')
       await wait(150)
       if(i===1&&j===1)await shot('ollamaCut')
       await tap('#projectNext')
     }
     assert(!await p.isVisible('#projection'))
   }
   const checkGuide=async(where,count)=>{
     const card=p.locator(where+' .modelGuide').last()
     await card.locator(':scope > summary').click()
     const next=p.waitForResponse(r=>r.url().endsWith('/guide'),{timeout:36000})
     await card.getByText('用本机 Ollama 导读',{exact:true}).click()
     const res=await next
     assert.equal(res.status(),200)
     const request=res.request().postDataJSON()
     assert.deepEqual(Object.keys(request).sort(),['consent','provider','refs'])
     assert.equal(request.refs.length,count)
     await card.locator('.guidedLines>div').last().waitFor()
     assert.equal(await card.locator('.guidedLines>div').count(),count)
     await card.locator('.guidedLines>div summary').first().click()
     assert.match(await card.locator('article a').first().getAttribute('href'),/^https:/)
     await card.locator('.guidedLines>div summary').first().click()
     await card.locator('.guidedLines>details>summary').click()
     assert.match(await card.locator('.guidedLines>details>p').innerText(),/依据/)
     await shot('guide'+count)
   }
   await tap('#openPocket');await ask('一条肺经，为何画到两指？')
   await checkGuide('#pocketAnswer',3)
   await tap('#pocketClose')
   await tap('#teacherBtn')
   await p.fill('#query','中府属于哪条经')
   await p.press('#query','Enter')
   await checkGuide('#transcript',1)
   assert.deepEqual(external,[])
 },{url:'http://127.0.0.1:'+port})
}finally{child.kill()}
