import {preview} from './preview.mjs'
import assert from 'node:assert/strict'
// Six independent starting scenes and the original 28 public-roadmap probes.
const cases=[
 ['study/pulmonary/L/25/0~hold.inhale',[
  ['现在是吸气还是呼气',/吸气末/,'airPhase','吸气末','nhlbi.nih.gov'],
  ['镜头状态',/镜头朝向.*吸气末/,'airPhase','吸气末'],
  ['当前画面是什么',/左肺上叶.*吸气末/,'studyLabel','左肺上叶'],
  ['把呼吸停在呼气末',/左肺上叶.*呼气末/,'airPhase','呼气末'],
  ['现在有哪些图层',/左肺上叶.*气道/,'airPhase','呼气末']
 ]],
 ['study/cardiac/L/4/1~hold.eject',[
  ['现在是什么阶段',/射血阶段/,'valvePhase','射血','NBK459327'],
  ['镜头状态',/缩放.*射血/,'valvePhase','射血'],
  ['现在二尖瓣是打开还是关闭',/二尖瓣关闭/,'valvePhase','射血','NBK459327'],
  ['当前画面是什么',/单独显示二尖瓣.*射血/,'studyLabel','二尖瓣'],
  ['把二尖瓣停在充盈期',/二尖瓣.*充盈/,'valvePhase','充盈'],
  ['用一分钟讲解二尖瓣',/原位.*二尖瓣.*充盈.*射血.*等容/,'valvePhase','充盈']
 ]],
 ['image/qi~hold.in',[
  ['现在是出还是入',/入.*由外向内/,'symbolText','入','bucm.edu.cn'],
  ['现在是哪个方向',/箭头.*镜头/,'symbolText','入'],
  ['镜头状态',/镜头朝向.*入/,'symbolText','入','bucm.edu.cn'],
  ['当前画面是什么',/图例.*入.*由外向内/,'symbolText','入'],
  ['用一分钟讲解气机升降出入',/气机 · 升.*气机 · 降.*气机 · 出.*气机 · 入/,'symbolText','入']
 ]],
 ['study/wrist/R/54/1',[
  ['它是什么',/单独显示右正中神经/,'studyLabel','右正中神经'],
  ['看看另一侧',/左正中神经/,'studyLabel','左正中神经']
 ]],
 ['study/wrist/R/34/2',[
  ['它是什么',/右拇短展肌.*鱼际肌群/,'studyLabel','右拇短展肌'],
  ['看看另一侧',/左拇短展肌/,'studyLabel','左拇短展肌'],
  ['它是什么',/左拇短展肌.*鱼际肌群/,'studyLabel','左拇短展肌']
 ]],
 ['',[
  ['看看心脏',/已聚焦心脏/],
  ['它旁边是什么',/心脏.*肺/],
  ['回到刚才',/已回到/],
  ['看看右正中神经',/右正中神经/,'studyLabel','右正中神经'],
  ['看看左肺上叶',/左肺上叶/,'studyLabel','左肺上叶'],
  ['看看二尖瓣',/二尖瓣/,'studyLabel','二尖瓣'],
  ['看看气机图例',/图例.*升/,'symbolText','升','bucm.edu.cn']
 ]]
]
let total=0
for(const [start,questions] of cases)await preview(async({p,ask,tap,wait})=>{
 const outgoing=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))outgoing.push(r.url())})
 if(start){
   await p.evaluate(part=>location.hash='#scene/1/'+part,start)
   await wait(810)
 }
 await tap(await p.isVisible('#startAsk')?'#startAsk':'#openPocket')
 for(const [q,answer,id,value,url] of questions){
   await ask(q)
   const received=await p.innerText('#pocketAnswer')
   assert.match(received,answer,q+' → '+received)
   if(id)await p.waitForFunction(([id,v])=>document.getElementById(id)?.textContent.startsWith(v),[id,value])
   if(url)assert(await p.locator('#pocketAnswer a[href*="'+url+'"]').count(),q)
   if(start.endsWith('/34/2'))assert.equal(await p.locator('[data-detail]').count(),3)
   if(q==='看看心脏')await wait(750)
   total++
 }
 if(start.endsWith('/54/1'))assert.equal(await p.getAttribute('#studySolo','aria-pressed'),'true')
 assert.deepEqual(outgoing,[])
 assert.equal(await p.evaluate(()=>localStorage.getItem('guanluo.library.v1.visits')),null)
},{setup:p=>p.emulateMedia({reducedMotion:'reduce'})})
assert.equal(total,28)
console.log('离线问答',total,'/ 28，6 个全新档案')
