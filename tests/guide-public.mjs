// Default: offline local candidate regression against checked-in frozen v1 fixture.
// --public: historical published site regression against frozen v1 fixture & receipt.
// --live / --url-file <path>: explicit opt-in to verify a paid-run URL against local candidate.
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {once} from 'node:events'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {preview} from './preview.mjs'
import {serve} from '../tools/pwa-server.mjs'
import {publicGuide,importGuide} from '../src/guideDelivery.js'
import {scanGuide} from './guideQr.mjs'

const fixtureFile=name=>fileURLToPath(new URL('./fixtures/guide-v1/'+name,import.meta.url))
const repoFile=rel=>fileURLToPath(new URL('../'+rel,import.meta.url))

export function resolveGuidePublicOptions(argv=process.argv.slice(2),env=process.env){
 let isPublic=false,isLive=false,urlFile=null,receiptFile=null
 for(let i=0;i<argv.length;i++){
   const arg=argv[i]
   if(arg==='--public')isPublic=true
   else if(arg==='--live')isLive=true
   else if(arg==='--url-file'){
     if(i+1>=argv.length||argv[i+1].startsWith('--'))throw Error('缺少 --url-file 路径')
     urlFile=argv[++i]
   }else if(arg.startsWith('--url-file=')){
     urlFile=arg.slice('--url-file='.length)
     if(!urlFile)throw Error('缺少 --url-file 路径')
   }else if(arg==='--receipt'){
     if(i+1>=argv.length||argv[i+1].startsWith('--'))throw Error('缺少 --receipt 路径')
     receiptFile=argv[++i]
   }else if(arg.startsWith('--receipt=')){
     receiptFile=arg.slice('--receipt='.length)
     if(!receiptFile)throw Error('缺少 --receipt 路径')
   }else throw Error('未知参数: '+arg)
 }
 if(isPublic&&isLive)throw Error('不能同时指定 --public 与 --live')
 if(isPublic&&env.GUANLUO_MOCK_ONLY)throw Error('公开验收需要联网')
 const mode=isPublic?'public':(isLive||urlFile)?'live':'local'
 return {
   mode,
   isPublic,
   urlPath:urlFile?resolve(urlFile):(mode==='live'?repoFile('.work/next/flash-guide.url'):fixtureFile('flash-guide.url')),
   receiptPath:receiptFile?resolve(receiptFile):(isPublic?fixtureFile('receipt.json'):repoFile('release/guide/receipt.json')),
   expectedPath:!urlFile&&mode!=='live'?fixtureFile('expected.json'):null
 }
}

function specFromImport(url,imported){
 return {
   url,
   task:imported.task,
   script:imported.script,
   rows:imported.rows.map(r=>({
     key:r.key,
     seconds:r.seconds,
     title:r.title,
     ...(r.citation?{citation:r.citation}:{}),
     ...(r.citationData?.quote?{quote:r.citationData.quote}:{}),
     ...(r.basis?{basis:r.basis}:{}),
     cues:r.cues.map(([t,text])=>({t,text}))
   })),
   quiz:imported.quiz?{
     prompt:imported.quiz.prompt,
     choices:imported.quiz.choices,
     answer:imported.quiz.answer,
     reviewShot:imported.rows.findIndex(r=>r.uid===imported.quiz.target)+1
   }:null
 }
}

export async function runGuidePublic(options=resolveGuidePublicOptions()){
 const {mode,isPublic,urlPath,receiptPath,expectedPath}=options
 const link=(await readFile(urlPath,'utf8')).trim()
 let spec
 if(expectedPath){
   spec=JSON.parse(await readFile(expectedPath,'utf8'))
   assert.equal(link,spec.url)
   assert.ok(link.startsWith(publicGuide+'#guide/')&&spec.script)
 }else{
   const imported=importGuide(link)
   assert.ok(link.startsWith(publicGuide+'#guide/')&&imported.script)
   spec=specFromImport(link,imported)
 }
 const receipt=JSON.parse(await readFile(receiptPath,'utf8'))
 const hash=new URL(link).hash
 const loopback=isPublic?null:serve(new URL('../release/guide/local/',import.meta.url),0)
 try{
   if(loopback)await once(loopback,'listening')
   const url=isPublic?link:'http://127.0.0.1:'+loopback.address().port+'/index.html'+hash
   const requests=[]
   await preview(async({p,tap,shot})=>{
     assert.equal(p.url(),url)
     const id=await p.locator('meta[name=guanluo-build]').getAttribute('content')
     assert.equal(id,receipt.build)
     await p.waitForSelector('#guideMaker[open] #guidePlay')
     assert.ok((await p.innerText('#guideMaker section')).includes('收到导览 · '+spec.task.lang+' · '+spec.task.seconds+' 秒'))
     assert.equal(await p.locator('#guideMaker select').count(),0)
     assert.equal(await p.locator('[data-guide-shot]').count(),spec.rows.length)
     const joiner=spec.task.lang==='en'?' ':''
     for(const [i,r] of spec.rows.entries()){
       const card=p.locator('[data-guide-shot="'+i+'"]')
       const text=await card.textContent()
       assert.ok(text.includes(r.title),'第 '+(i+1)+' 镜缺少标题')
       assert.ok(text.includes(r.seconds+' s'),'第 '+(i+1)+' 镜缺少时长')
       assert.ok(text.includes(r.cues.map(c=>c.text).join(joiner)),'第 '+(i+1)+' 镜缺少讲稿')
       if(r.quote)assert.ok(text.includes(r.quote),'第 '+(i+1)+' 镜缺少引文')
       if(r.basis)assert.ok(text.includes(r.basis),'第 '+(i+1)+' 镜缺少依据标识')
     }
     assert.ok(await p.locator('#guideMaker').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
     await shot(isPublic?'guide-public-received':'guide-local-received')
     await tap('#guideExport summary')
     assert.equal(await scanGuide(p),link)
     await tap('#guideExport summary')
     assert.ok(spec.quiz,'导览缺少互动题')
     await tap('#guideQuiz summary')
     assert.ok((await p.innerText('#guideQuiz summary')).includes(spec.quiz.prompt))
     const choices=p.locator('#guideQuiz>button')
     assert.equal(await choices.count(),spec.quiz.choices.length)
     for(const [ci,choice] of spec.quiz.choices.entries())assert.equal(await choices.nth(ci).innerText(),choice)
     await choices.nth(spec.quiz.answer).click()
     assert.match(await p.innerText('#guideQuiz'),/回答正确/)
     assert.ok((await p.innerText('#guideQuiz p button')).includes('第 '+spec.quiz.reviewShot+' 镜'))
     await tap('#guideQuiz p button')
     const index=spec.quiz.reviewShot-1
     await p.waitForFunction(text=>document.querySelector('#projectLine').textContent===text,spec.rows[index].cues[0].text)
     if(spec.task.topic==='wrist'){
       const sideRe=spec.task.lang==='en'?(spec.task.side==='L'?/Left/:/Right/):(spec.task.side==='L'?/左/:/右/)
       assert.match(await p.innerText('#projectTitle'),sideRe)
     }
     // The caption can change before the on-demand hand geometry has arrived.
     await p.waitForSelector('#meshStatus',{state:'hidden',timeout:60000})
     await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
     await shot(isPublic?'guide-public-play':'guide-local-play')
     for(let i=index;i<spec.rows.length;i++)await tap('#projectNext')
     await tap('#guidePlay')
     for(const row of spec.rows){
       for(const cue of row.cues){
         await p.waitForFunction(text=>document.querySelector('#projectLine').textContent===text,cue.text,{timeout:30000})
         assert.equal(await p.getAttribute('#projectLine','lang'),spec.task.lang)
       }
     }
     await p.waitForSelector('#guideMaker[open] #guideTiming',{timeout:45000})
     const timing=await p.innerText('#guideTiming')
     assert.match(timing,/连续播放.*字幕模式/)
     assert.ok(parseFloat(timing.match(/播放 ([\d.]+) 秒/)[1])>=spec.task.seconds-1)
     assert.ok(await p.locator('#guideQuiz').evaluate(el=>el.open))
     console.log(timing)
     if(!isPublic){
       assert.ok(requests.length>0,'离线本地模式未记录到任何请求')
       const external=requests.filter(s=>new URL(s).hostname!=='127.0.0.1')
       assert.deepEqual(external,[],'离线本地模式存在外部请求: '+external.join(', '))
     }
     assert.ok(!requests.some(s=>s.includes('#guide/')||s.includes('/agent/')||s.includes('/chat')))
     console.log(JSON.stringify({id,mode,public:isPublic,shots:spec.rows.length,seconds:spec.task.seconds,replay:spec.quiz.reviewShot,language:spec.task.lang}))
   },{phone:true,url,setup:async p=>{
     p.on('request',r=>requests.push(r.url()))
     if(!isPublic)await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
   }})
 }finally{loopback?.close()}
}

if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
 await runGuidePublic()
}
