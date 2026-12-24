import {bridgeSequence,catalogueStory} from './lessonOrigin.js'
import {textStory,cultureTalk} from './cultureTalk.js'
import {word} from './timeWords.js'
import {citationFor} from './lessonSources.js'
import {storySteps} from './extensionPacks.js'
import {sources} from './graphData.js'

export function sampleCourses(lang,side='R'){
 const w=(a,b)=>word(a,b,lang)
 const wrist=bridgeSequence({id:'wrist-bridge',side,step:0},lang)
 const digits=textStory(cultureTalk('用30秒讲解两个大指',lang))
 const pair=catalogueStory('用30秒讲解心包与三焦的关系',lang)
 return [
   [w('腕后两句与表里','Wrist passages and pairing'),wrist,
    w('表里配对的依据是？','Which source supports pairing?'),
    [w('原句中的“次指”','The word 次指'),w('G31 关系记录','Pair record G31')],1,
    w('先从“大指”和“次指”读方向，再查 G31。两个指端不能证明两经直接相连。','Read the finger names for direction. Check G31 for the pairing. No physical connection is implied.'),'G31'],
   [w('两个“大指”','Two meanings of 大指'),digits,
    w('怎样辨别“大指”指哪里？','How can we identify 大指?'),
    [w('结合段名中的手足','Check 手 and 足 in the headings'),w('只看同一个字','Use the isolated word')],0,
    w('第一段读“足”，第二段读“手”和“魚際”。同一个词在不同篇段分别指向足趾和拇指。','Read 足 in the first heading, 手 and 魚際 in the second passage. Compare the big toe with the thumb.')],
   [w('心包与三焦的概念边界','Pericardium and Triple Energizer'),pair,
    w('G37 说明了什么？','What does G37 show?'),
    [w('两个器官的空间接触','Physical contact'),w('传统概念的配对','A traditional pairing')],1,
    w('“入”和“出”分属两段。G35、G36 说明归属，G37 说明表里。这里不把三焦指派给单个现代器官。','Read 入 and 出 in their own passages. G35 and G36 describe affiliation, G37 a pairing. No single organ is assigned to 三焦.'),'G37']
 ].map(([title,story,question,answers,correct,why,edge])=>{
   const scenes=story.scenes
   return {title,question,answers,correct,why,edge,sequence:{title,route:title,source:story.source,
     scenes,ids:scenes.map(s=>s.key),steps:storySteps({data:{scenes}}),note:why}}
 })
}

import {displayShot} from './storyboard.js'
export function matchCourse(scenes,lang){
 const side=scenes.some(s=>s.key.endsWith(':L'))?'L':'R'
 return sampleCourses(lang,side).find(r=>r.sequence.scenes.length===scenes.length&&
   scenes.every((s,i)=>s.key===r.sequence.scenes[i].key&&s.citation===r.sequence.scenes[i].citation))
}

export function studyStages(host,sequence,lang,{view,retell,initial=0,course}){
 const w=(a,b)=>word(a,b,lang)
 const row=course||matchCourse(sequence.scenes,lang)
 const panel=document.createElement('section')
 panel.dataset.studyStages=''
 host.append(panel)
 const add=(tag,text,click)=>{
   const el=document.createElement(tag)
   el.textContent=text
   if(click){el.type='button';el.onclick=click}
   panel.append(el);return el
 }
 function show(i){
   panel.replaceChildren()
   const s=sequence.scenes[i],r=citationFor(s,lang,sequence.scenes),shot=displayShot(sequence.steps[i],lang)
   const n=sequence.scenes.length
   add('h4',(i+1)+' / '+n+' · '+shot.title).setAttribute('role','status')
   if(r){
     add('blockquote',r.quote)
     add('p',r.plain+' · '+r.relation)
     const a=add('a',r.ref+' ↗')
     a.href=r.url;a.target='_blank';a.rel='noreferrer'
   }else add('p',shot.cues.map(c=>c[1]).join(' '))
   if(s.note)add('p',s.note)
   if(view&&sequence.steps[i].kind!=='reading')add('button',w('看本镜模型','View model'),()=>view(i))
   if(i)add('button',w('上一镜','Previous'),()=>show(i-1))
   if(i<n-1)add('button',w('下一镜','Next'),()=>show(i+1))
   else if(row){
     if(row.edge){
       const a=add('a',row.edge+' ↗')
       a.href=sources.PAIR.url;a.target='_blank';a.rel='noreferrer'
     }
     add('p',row.question)
     const result=add('p','')
     result.setAttribute('role','status')
     row.answers.forEach((a,j)=>add('button',a,()=>{result.textContent=(j===row.correct?w('答对了。','Correct. '):w('再看看。','Check again. '))+row.why}))
     add('button',w('跳过，读解释','Skip and read'),()=>{result.textContent=row.why})
   }
   if(i)add('button',w('回到首句','First passage'),()=>show(0))
   if(retell)add('button',w('试着复述','Retell'),()=>retell(i,row))
 }
 show(initial)
 return panel
}

export function courseShelf(host,lang,compose,side,edge){
 const w=(a,b)=>word(a,b,lang)
 const add=(parent,tag,text)=>{
   const el=document.createElement(tag)
   el.textContent=text;parent.append(el);return el
 }
 const link=(parent,url,title)=>{
   const a=add(parent,'a',title+' ↗');a.href=url;a.target='_blank';a.rel='noreferrer'
 }
 const group=add(host,'details','')
 group.dataset.courses='';group.style.overflowWrap='anywhere'
 add(group,'summary',w('读两句 · 查依据 · 试着复述','Read, check and retell'))
 for(const row of sampleCourses(lang,side)){
   if(edge&&edge!==row.edge&&!(edge==='G28'&&!row.edge))continue
   const section=add(group,'details','')
   add(section,'summary',row.title)
   for(const s of row.sequence.scenes){
     const r=citationFor(s,lang,row.sequence.scenes)
     if(!r)continue
     add(section,'blockquote','「'+r.quote+'」')
     link(section,r.url,r.ref)
     add(section,'p',r.plain)
   }
   if(row.edge)link(section,sources.PAIR.url,row.edge+' · '+w('关系资料','Pairing source'))
   add(section,'p',row.question)
   const answer=document.createElement('p')
   answer.setAttribute('aria-live','polite')
   row.answers.forEach((label,i)=>{
     const b=add(section,'button',label);b.type='button'
     b.onclick=()=>{answer.textContent=(i===row.correct?w('答对了。','Correct. '):w('再看依据。','Check the evidence. '))+row.why}
   })
   section.append(answer)
   const explain=add(section,'button',w('跳过自测，查看解释','Skip to explanation'))
   explain.onclick=()=>{answer.textContent=row.why}
   const action=add(section,'button',w('预览分镜并写下复述','Preview and retell'))
   studyStages(section,row.sequence,lang,{course:row,
     view:i=>compose({sequence:row.sequence,studyAt:i,model:true,retell:true,question:row.question}),
     retell:i=>compose({sequence:row.sequence,studyAt:i,retell:true,question:row.question})})
   action.dataset.retell=row.edge||'digits'
   action.onclick=()=>compose({sequence:row.sequence,retell:true,question:row.question})
 }
}

import {hourStory,seasonStory} from './cultureTalk.js'
import {appendTimeEvidence} from './lessonSources.js'
import {stops} from './inscriptions.js'

export function timeClasses(lang){
 return ['子时与午时','立春与秋分'].map((subject,i)=>{
   const plan=cultureTalk('用30秒讲解'+subject,lang)
   const story=(i?seasonStory:hourStory)(plan)
   return {plan,sequence:{...story,route:story.title,ids:story.scenes.map(s=>s.key),steps:storySteps({data:story})}}
 })
}
export function timeShelf(host,lang,compose,view){
 const w=(a,b)=>word(a,b,lang)
 const group=document.createElement('details')
 group.dataset.timeClass=''
 const add=(tag,text)=>{
   const e=document.createElement(tag)
   e.textContent=text;group.append(e);return e
 }
 add('summary',w('一日与一年 · 从子午读到《内经图》','Day and year · Read across to the Inner Landscape'))
 for(const {plan,sequence} of timeClasses(lang)){
   add('h4',sequence.title)
   plan.steps.forEach((step,i)=>{
     add('p',(step.science?w('传统配属','Traditional pairing'):w('节气与相关季节段首','Solar term and season opening'))+' · '+step.ref)
     add('blockquote','「'+step.quote+'」')
     const link=add('a',w('查看古文上下文','Read in context')+' ↗')
     link.href=step.url;link.target='_blank';link.rel='noreferrer'
     add('p',step.science?w('编者导读','Editorial guide')+' · '+step.note:step.note)
     appendTimeEvidence(group,sequence.scenes[i],lang)
   })
   if(!plan.steps[0].science)add('p',w('节气对读没有配套现代研究。两段谈的是季节，观察任务由编者另选。','No modern study attached. These are seasonal openings. The observation tasks are editorial.'))
   add('button',w('用这两段创作','Create from this pair')).onclick=()=>compose({sequence})
 }
 const id=stops.findIndex(s=>s[0]==='阴阳水车')
 if(id>=0){
   add('h4',w('跨题阅读 · 《内经图》水车题字','Read across · Waterwheel inscription'))
   add('blockquote',stops[id][1])
   add('p',w('编者把水车的回转与昼夜、四季的往复放在一起看。试着找出逆流的金色光点。颜色和动作是重绘意象，不能据此定位人体结构或证明时辰配属。','Compare the turning wheel with returning days and seasons. Find the rising golden dots. Colour and motion are artistic choices, with no anatomical or timing claim.'))
   add('button',w('去图中找水车','Find the waterwheel')).onclick=()=>view(id)
 }
 host.append(group)
}
