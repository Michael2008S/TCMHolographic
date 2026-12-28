// preview uses the guarded Chromium host via browser-pool.mjs and tests/chrome.mjs.
import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
for(const phone of [false,true])await preview(async({p,tap,ask,shot})=>{
 const requests=[]
 p.on('request',r=>{if(r.method()==='POST'||/^https?:/.test(r.url()))requests.push(r.url())})
 const send=async q=>{await p.fill('#query',q);await p.press('#query','Enter')}
 const modal=p.locator('#readingDesk')
 const choose=async name=>modal.getByRole('button',{name,exact:typeof name==='string'}).first().click()
 const present=async title=>{await modal.waitFor();assert.match(await modal.innerText(),title)}
 const answer=async id=>{
   const box=p.locator('[data-book="'+id+'"]').last()
   await box.waitFor()
   assert.match(await box.innerText(),/两册研读 · 本机检索/)
   return box
 }
 const selected=async id=>await p.waitForSelector('[data-organ="'+id+'"][aria-pressed=true]',{state:'attached'})
 const fit=async()=>assert(await modal.evaluate(m=>[m,m.querySelector('section')].every(e=>e.scrollWidth<=e.clientWidth+1)))
 const checkDocument=async field=>{
  await field.fill('查书 https://example.invalid/unit%2Epdf?view=1#part')
  assert.equal(await field.inputValue(),'查书 本机资料')
   // Some IMEs finish without another input event after compositionend.
   const composed=await field.evaluate(input=>{
     input.value='查书 example.pdf'
     input.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}))
     const interim=input.value
     input.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}))
     return [interim,input.value]
   })
   assert.deepEqual(composed,['查书 example.pdf','查书 本机资料'])
  await field.fill('')
 }
 if(phone){await tap('#startAsk');await checkDocument(p.locator('#pocketQuery'));await ask('查书 肺为什么主行水');await p.locator('#pocket').waitFor({state:'hidden'})}
 else {await checkDocument(p.locator('#query'));await tap('#teacherBtn');await send('肺为什么主行水')}
 const lungs=await answer('F11')
 await selected('lungs')
 await lungs.getByText('研习图 · 五脏藏象').click()
 const study=p.locator('#timeAtlas')
 await study.locator('#studyHeading').waitFor()
 assert.equal(await study.locator('#studyHeading').innerText(),'肺行水')
 await study.getByRole('button',{name:'回查本课材料'}).click()
 await present(/第二册 · 研读编号 BKLSQAZA/)
 assert.match(await modal.innerText(),/材料编号/)
 await choose('关闭')
 await study.locator('#leave').click()
 await study.waitFor({state:'detached'})
 for(const question of ['回查材料','看原页','看原图']){
   await send(question)
   await present(/第二册 · 研读编号 BRLX398B/)
   assert.match(await modal.innerText(),/观络 · 两册研读/)
   assert.doesNotMatch(await modal.innerText(),/查看原段|识别稿|加载扫描/)
   assert.equal(await modal.locator('a,img,input[type=file]').count(),0)
   await choose('关闭')
 }
 await lungs.getByText('切换图解').click()
 await present(/肺主行水/)
 await fit()
 await choose('关闭')
 await send('那肾呢')
 await answer('F16')
 await selected('kidneys')
 await send('查书 图338')
 await present(/两册各有/)
 assert.match(await modal.innerText(),/桂枝汤的内外配合/)
 assert.match(await modal.innerText(),/水液的分路与归处/)
 await choose('第二册 · 分步讲水液图')
 const wet=await answer('water')
 await wet.getByText('继续读 · 两册联读',{exact:true}).click()
 await study.locator('#studyHeading').getByText(/Ⅱ 图 338/).waitFor()
 await study.locator('#leave').click()
 await study.waitFor({state:'detached'})
 await send('看图解')
 await present(/水液分路/)
 assert.equal(await p.locator('[data-book=water]').count(),1)
 assert.equal(await modal.locator('svg').count(),1)
 await fit()
 await choose('正文补充')
 await choose(/心阳.*协助/)
 await choose('定位 心')
 await selected('heart')
 await tap('#suggestions button:has-text("回查材料")')
 await present(/BRRVJMTN/)
 await choose('关闭')
 await tap('#openReadingDesk')
 await present(/两册研读目录/)
 await checkDocument(modal.getByRole('searchbox'))
 await modal.locator('input[type=file]').setInputFiles({name:'wrong.json',mimeType:'application/json',buffer:Buffer.from('{}')})
 await modal.getByText(/与当前应用版本不匹配/).waitFor()
 for(const [word,source] of [['采药法时','BRL7XLHK'],['升降法时','ARCKE46F'],['五味互含','ARWLCM3Q'],['显候与隐候','ARJBU4VZ']]){
   await modal.getByRole('searchbox').fill(word)
   await present(new RegExp(source))
   await fit()
 }
 await modal.getByRole('searchbox').fill('两册图338')
 await present(/联读 · 两册联读/)
 await modal.getByRole('searchbox').fill('鱼际为什么配火')
 await choose('鱼际的两重配行')
 await answer('R26')
 await p.waitForFunction(()=>document.getElementById('headline').textContent.includes('鱼际')||document.querySelector('#content').textContent.includes('LU10'))
 await send('查书 五行表 五色 图解')
 await present(/五行表 · 五色/)
 await choose(/4.*金.*肺/)
 await choose('纵读金列')
 await fit()
 await shot('teaching-books-'+(phone?'phone':'desktop'))
 await choose('关闭')
 await send('查书 脾喜燥为什么又说温润')
 const spleen=await answer('R35')
 await selected('spleen')
 await spleen.getByText('切换图解').click()
 await present(/脾喜燥与温润/)
 await fit()
 await choose('关闭')
 await send('查书 我可以针刺鱼际吗')
 await p.locator('#transcript .reply').last().getByText(/不能判断个人病情/).waitFor()
 assert.equal(await p.locator('[data-book]').count(),6)
 assert.deepEqual(requests,[])
},{phone})
