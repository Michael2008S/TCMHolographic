import {preview} from './preview.mjs'
import assert from 'node:assert/strict'

// All 18 exploratory groups from the 3.6 acceptance review. We keep one
// conversation open to catch leaks from a previous scene or clarification.
await preview(async({p,ask,tap,shot,wait})=>{
 const requests=[]
 p.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
 const text=()=>p.innerText('#pocketAnswer')
 const plan=async(q,expected)=>{
   await ask(q)
   assert(await p.isVisible('#playPlan'),q+' → '+await text())
   assert.match(await p.innerText('.planCard > small'),expected,q)
 }
 const choose=async(q,label,expected,count=3)=>{
   await ask(q)
   assert(await p.isHidden('#playPlan'),q)
   assert.equal(await p.locator('.lessonChoices button').count(),count,q+' → '+await text())
   assert(!/G41/.test(await text()))
   if(label==='传统五行')await shot('clarify-heart')
   await p.locator('.lessonChoices').getByText(label,{exact:true}).click()
   assert.match(await p.innerText('.planCard > small'),expected)
 }
 await tap('#startAsk')
 await choose('用一分钟讲解这里','手腕结构',/手舟骨/)
 await plan('用一分钟讲解右侧列缺',/定位右侧列缺/)
 await plan('请花一分钟给我讲讲右侧列缺',/定位右侧列缺/)
 await choose('用一分钟讲解腕后两条线','右腕',/腕后.*拇指与食指/,2)
 await plan('用一分钟讲解肺与大肠的关系',/G31/)
 await choose('用一分钟讲解肺经和大肠经的关系','两经循行对照',/肺经.*大肠经/,4)
 await choose('用一分钟讲解肺经和大肠经的关系','沿三条关系对读',/G29.*G31.*G30/,4)
 await plan('用一分钟讲解左手腕和右手腕的区别',/左手舟骨.*右手舟骨/)
 for(const [label,expected] of [['传统五行',/G41/],['位置与结构',/心脏.*肺轮廓/],['呼吸与心跳',/心肺与膈肌/]])await choose('用一分钟讲解心脏和肺的关系',label,expected)
 await plan('给我讲讲右手腕',/右手舟骨/)
 await plan('给我讲讲右边手腕这两条线',/右侧腕后/)
 await choose('用一分钟讲解右肺','右主支气管',/右主支气管/)
 await plan('用一分钟讲解左侧列缺和右侧列缺的区别',/左侧列缺.*右侧列缺/)
 await plan('用一分钟讲解秋分',/秋分/)
 await plan('用一分钟讲解右手的食指',/右食指/)
 await ask('肺与大肠为什么在中医里有关联')
 assert.match(await text(),/表里/)
 await plan('用一分钟讲解肺和大肠为什么在中医里有关联',/G31/)
 await ask('看看心脏');await wait(720)
 await ask('它旁边是什么');await wait(750)
 assert.match(await text(),/心脏.*两侧肺轮廓/)
 await ask('回到刚才');await wait(750)
 assert.match(await text(),/已回到刚才/)
 assert.equal(await p.textContent('#headline'),'心脏')
 assert.equal(await p.getAttribute('[data-organ=heart]','aria-pressed'),'true')
 assert.equal(await p.getAttribute('[data-organ=lungs]','aria-pressed'),'false')
 await ask('看看右手腕')
 await plan('用一分钟讲解当前画面',/右手舟骨/)
 for(const [q,expected] of [['请花一分钟给我讲讲手腕疼怎么治疗',/科普|诊疗/],['我的电话是123456789',/身份信息/],['请帮我讲讲胸痛',/急救/]]){
   await ask(q)
   assert.match(await text(),expected)
   assert(await p.isHidden('#playPlan'))
   assert(await p.isHidden('.lessonChoices'))
 }
 assert.deepEqual(requests,[])
})
await preview(async({p,tap,shot})=>{
 await tap('#teacherBtn')
 await p.fill('#query','用一分钟讲解心脏和肺的关系')
 await p.press('#query','Enter')
 const last=p.locator('article.reply').last()
 assert.match(await last.innerText(),/想从哪个角度/)
 await shot('teacher-clarify')
 await last.getByText('传统五行',{exact:true}).click()
 await p.waitForSelector('#projectTitle')
 assert.match(await p.innerText('#projectTitle'),/心脏/)
},{phone:false})
