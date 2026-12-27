// Offline loopback browser test for G3a + G3b interactions (zero billing, zero external requests).
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {serve} from '../tools/pwa-server.mjs'
import {sources} from '../src/graphData.js'
import {preview} from './preview.mjs'

const loopback=serve(new URL('../release/guide/local/',import.meta.url),0)
try{
 await once(loopback,'listening')
 const url='http://127.0.0.1:'+loopback.address().port+'/index.html'
 const requests=[]
 await preview(async({p,tap,ask,wait})=>{
   const submitTurn=async text=>{
     await p.fill('#turnText',text)
     await tap('#turnForm button:last-child')
   }
   const shortcut=name=>p.locator('#turnExamples').getByRole('button',{name,exact:true}).click()
   const openMaker=async()=>{
     if(await p.locator('[data-make-guide]').isVisible())return tap('[data-make-guide]')
     const pocketTrigger=await p.locator('#openPocket').isVisible()?'#openPocket':'#startAsk'
     await tap(pocketTrigger)
     await p.waitForSelector('#pocket[open]')
     await tap('#guideDoor')
     await p.waitForSelector('#guideMaker[open]')
   }
   const requestGuide=async q=>{
     await p.fill('#guideMaker textarea',q)
     await tap('#guideMaker form button')
   }

   // (1) Entry consent clarity & creator trace badges
   await tap('[data-make-guide]')
   await p.waitForSelector('#guideMaker[open] #guideModeStatus')
   assert.equal(await p.getAttribute('#guideModeStatus','data-mode'),'local')
   assert.match(await p.innerText('#guideModeStatus'),/本机规则/)
   if(await p.locator('#guideMaker select').count()){
     assert.equal(await p.locator('#guideMaker select').inputValue(),'')
   }
   await requestGuide('Make a 10-second tour of the diaphragm for kids.')
   assert.match(await p.innerText('#guideMaker section'),/20 to 120 seconds/)
   assert.equal(await p.getByRole('button',{name:'Use 20 seconds',exact:true}).count(),1)
   assert.equal(await p.locator('[data-guide-shot]').count(),0)
   await requestGuide('請用十秒製作一個呼吸導賞。')
   assert.match(await p.innerText('#guideMaker section'),/導覽需要 20 至 120 秒/)
   assert.equal(await p.getByRole('button',{name:'改為 20 秒',exact:true}).count(),1)
   await requestGuide('用60秒讲解右腕后两线')
   await p.waitForSelector('#guidePlay')
   const creatorTrace=p.locator('[data-guide-trace="creator"]')
   assert.equal(await creatorTrace.count(),1)
   const traceSummary=await creatorTrace.locator('> summary').innerText()
   assert.match(traceSummary,/制作记录 · \d+ 步/)
   assert.ok(await creatorTrace.locator('.traceBadge').count()>0,'creator trace missing .traceBadge')
   assert.match(await creatorTrace.textContent(),/\d+ ms/)
   assert.ok(await p.locator('#guideMaker').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'#guideMaker overflow')

   // (2) Pause shortcuts, per-cue evidence breakdown, temp zoom vs side-switch + undo (A07)
   await tap('#guidePlay')
   for(let i=0;i<3;i++)await tap('#projectNext')
   await p.locator('#projectSeek').fill('610')
   await tap('#turnAsk')
   const expectedShortcuts=['放大手腕','换到左手，从背面看','这段话出自哪里？','改成英文，压缩到30秒','分享','撤销']
   for(const name of expectedShortcuts){
     assert.equal(await p.locator('#turnExamples').getByRole('button',{name,exact:true}).count(),1,'missing shortcut: '+name)
   }
   await shortcut('放大手腕')
   await p.waitForFunction(()=>document.querySelector('#turnReply').textContent.includes('临时查看'))
   await shortcut('换到左手，从背面看')
   await p.waitForFunction(()=>document.querySelector('#turnReply').textContent.includes('左手 · 背面'))
   assert.equal(await p.inputValue('#projectSeek'),'610')
   assert.match(await p.innerText('#projectTitle'),/左侧/)
   await submitTurn('放大手腕')
   await p.waitForFunction(()=>document.querySelector('#turnReply').textContent.includes('临时查看手腕 · 背面'))
   assert.equal(await p.inputValue('#projectSeek'),'610')
   await submitTurn('这段话出自哪里？')
   assert.match(await p.textContent('#turnReply'),/從腕後直出次指內廉/)
   assert.match(await p.textContent('#turnReply'),/核对原文/)
   assert.equal(await p.locator('#turnEvidence').evaluate(el=>el.hidden),false,'#turnEvidence should be unhidden')
   assert.equal(await p.locator('#turnEvidence').evaluate(el=>el.open),false,'#turnEvidence should default collapsed')
   const evText=await p.textContent('#turnEvidence')
   assert.match(evText,/從腕後直出次指內廉/)
   assert.match(evText,/BodyParts3D|现代解剖|模型参照/)
   assert.match(evText,/待专业复核/)
   for(const id of ['R04','R05']){
     const item=p.locator('#turnEvidence .evidenceItem').filter({hasText:id})
     assert.equal(await item.locator('a').getAttribute('href'),sources.CLASSIC.url)
     assert.equal(await item.locator('blockquote').textContent(),'從腕後直出次指內廉')
   }
   await submitTurn('撤销')
   assert.equal(await p.inputValue('#projectSeek'),'610')
   assert.equal(await p.getAttribute('#projectLine','lang'),'zh-CN')
   assert.match(await p.innerText('#projectTitle'),/右侧/)

   // (3) Tail error surfacing & scope preview on 6-shot child breath tour
   await tap('#projectStop')
   await openMaker()
   await requestGuide('给小学生制作一段通俗的呼吸过程讲解。')
   await p.waitForSelector('#guidePlay')
   assert.equal(await p.locator('[data-guide-shot]').count(),6)
   await tap('#guidePlay')
   await tap('#projectNext') // shot 2: frame:cage.31.exhale (C4 resolves occurrence order cleanly!)
   await tap('#turnAsk')
   await submitTurn('改成英文，压缩到30秒')
   await p.waitForSelector('#turnEditPreview')
   const shot2Preview=await p.innerText('#turnEditPreview')
   assert.match(shot2Preview,/原稿/)
   assert.match(shot2Preview,/整课/)
   assert.match(shot2Preview,/余段\s+en · 5 镜 · 30 秒/)
   await p.locator('#turnExamples').getByRole('button',{name:'保留原稿',exact:true}).click()
   assert.equal(await p.getAttribute('#projectLine','lang'),'zh-CN')
   await tap('#projectNext') // shot 3
   await tap('#projectNext') // shot 4: solo:cage.31 (excludes quiz target)
   await tap('#turnAsk')
   await submitTurn('改成英文，压缩到30秒')
   await p.waitForSelector('#turnEditPreview [data-tail-error-code="quiz_target_excluded"]')
   const previewText=await p.innerText('#turnEditPreview')
   assert.match(previewText,/余段暂不可用/)
   assert.match(previewText,/互动题回看目标/)
   await p.locator('#turnExamples').getByRole('button',{name:'保留原稿',exact:true}).click()
   assert.equal(await p.getAttribute('#projectLine','lang'),'zh-CN')

   // (4) Cancellation / stale-response race guard (A09)
   await tap('#projectStop')
   await openMaker()
   await requestGuide('用60秒讲解右腕后两线')
   await tap('#guideClose')
   await wait(300)
   assert.equal(await p.locator('#guideMaker').evaluate(el=>el.open),false,'#guideMaker reopened after close')
   await openMaker()
   await requestGuide('用60秒讲解右腕后两线')
   await p.locator('#guideMaker nav button',{hasText:'两个大指'}).click()
   await requestGuide('帮我比较古籍中的手大指和足大指。')
   await p.waitForFunction(()=>document.querySelectorAll('[data-guide-shot]').length===2)
   assert.equal(await p.locator('[data-guide-shot]').count(),2)
   assert.match(await p.innerText('#guideMaker section'),/两个大指|大指/)
   assert.equal(await p.getAttribute('#guideModeStatus','data-mode'),'local')

   // (5) Exit restoration (A13): free exploration & ordinary search stay healthy
   await tap('#guideClose')
   assert.equal(await p.evaluate(()=>document.documentElement.lang),'zh-CN')
   assert.equal(await p.getAttribute('#guideMaker','lang'),'zh-CN')
   const pocketTrigger=await p.locator('#openPocket').isVisible()?'#openPocket':'#startAsk'
   await tap(pocketTrigger)
   await p.waitForSelector('#pocket[open]')
   await ask('中府属于哪条经')
   await p.waitForFunction(()=>/肺经/.test(document.querySelector('#pocketAnswer')?.textContent||''))
   assert.match(await p.innerText('#pocketAnswer'),/肺经/)

   // Offline integrity check
   assert.ok(requests.length>0,'expected loopback requests')
   const external=requests.filter(s=>new URL(s).hostname!=='127.0.0.1')
   assert.deepEqual(external,[],'unexpected external requests: '+external.join(', '))
 },{phone:true,url,setup:async p=>{
   p.on('request',r=>requests.push(r.url()))
   await p.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.fallback():r.abort())
 }})
}finally{loopback?.close()}
