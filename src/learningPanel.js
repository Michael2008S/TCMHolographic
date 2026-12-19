import {lectures} from './lectures.js'
import {groups,topics,sectionCount,options} from './learning.js'

const $=id=>document.getElementById(id)
function element(tag,parent,text,cls){
 const el=document.createElement(tag)
 if(text)el.textContent=text
 if(cls)el.className=cls
 parent.append(el)
 return el
}
function button(parent,text,fn,cls){
 const b=element('button',parent,text,cls)
 b.onclick=fn
 return b
}
export function learningPanel({study,leave,jump,practice,reset}){
 const modal=$('learning'),body=$('learnBody'),stats=$('learnStats')
 function storage(){
   $('learnStorage').textContent=study.persistent?'仅存于此浏览器的当前站点，不保存录音或问答内容。':'浏览器存储不可用，本次进度可能无法保留。'
 }
 function resumeCard(){
   const id=study.recent()
   const b=$('lastLesson')
   b.hidden=!id||study.stats(id).finished&&study.course(id).ended
   if(b.hidden)return
   const {index,line}=study.position(id)
   b.textContent='继续上次 · '+lectures[id].title.split(' · ')[0]+'　'+(index+1)+' / '+lectures[id].slides.length+'  →'
   b.title=lectures[id].slides[index].title+' · 第 '+(line+1)+' 句'
   b.onclick=()=>jump(id,index,line)
 }
 function sync(){
   for(const [id,key] of [['voiceRate','rate'],['autoResume','autoResume'],['silent','captionsOnly']]){
     const el=$(id),prop=el.type==='checkbox'?'checked':'value'
     el[prop]=study.prefs[key]
     el.addEventListener('change',()=>study.set(key,el[prop]))
   }
 }
 function summary(){
   const all=study.stats()
   stats.replaceChildren()
   for(const [label,value] of [['学完专题',all.finished+' / '+topics.length],['学完小节',all.done+' / '+sectionCount],['答对率',all.accuracy],['待复习',String(all.wrong)]]){
     const box=element('div',stats)
     element('strong',box,value)
     element('small',box,label)
   }
   stats.title='共答 '+all.tries+' 题，答对 '+all.hits+' 题，含重练'
 }
 function listen(course,{index,line}){
   modal.close()
   jump(course,index,line)
 }
 function progress(){
   const pick=study.recommend(),hero=element('section',body,null,'learnHero')
   const lesson=lectures[pick.course]
   element('small',hero,'建议学习  /  '+study.prefs.focus)
   element('h3',hero,lesson.title)
   element('p',hero,pick.reason)
   button(hero,'听第 '+(pick.index+1)+' 节 · '+lesson.slides[pick.index].title+'  →',()=>listen(pick.course,pick),'filled')
   const recent=study.recent()
   if(recent){
     const {index,line}=study.position(recent),r=study.course(recent)
     const duplicate=pick.course===recent&&pick.index===index&&pick.line===line
     if(!duplicate&&(!r.ended||!study.stats(recent).finished)){
       button(body,'接着学 · '+lectures[recent].title.split(' · ')[0]+'　第 '+(index+1)+' 节 第 '+(line+1)+' 句 →',()=>listen(recent,{index,line}),'resumeLink')
     }
   }
   const all=study.stats()
   element('p',body,'播放到每节结束才计入进度。累计答对 '+all.hits+' / '+all.tries+' 题，含重练。','note')
   for(const label of new Set(Object.values(groups))){
     const ids=topics.filter(id=>groups[id]===label)
     const container=element('details',body,null,'learnGroup')
     container.open=label===groups[pick.course]
     const head=element('summary',container,label)
     element('small',head,ids.filter(id=>study.stats(id).finished).length+' / '+ids.length+' 课')
     for(const id of ids){
       const result=study.stats(id),l=lectures[id],r=study.course(id)
       const row=element('div',container,null,'learnItem')
       const b=button(row,l.title,()=>listen(id,study.position(id)),'courseLink')
       element('small',b,result.done+'/'+l.slides.length+' 节'+(result.tries?' · 答对 '+result.hits+'/'+result.tries:''))
       button(row,'测验',()=>{modal.close();practice(id)})
       const track=element('div',row,null,'sectionTrack')
       l.slides.forEach((s,i)=>{
         const done=r?.done.includes(i)
         const part=button(track,String(i+1),()=>listen(id,{index:i,line:0}),done?'finished':'')
         part.title=s.title+' · '+(done?'已学完':'未完成')
         part.setAttribute('aria-label',part.title)
       })
     }
   }
 }
 function review(){
   const missed=study.practice()
   if(!missed.length){
     element('h3',body,'目前没有待复习的错题')
     element('p',body,'在课堂选择「随堂测验」，答错的题会收在这里。','note')
     return
   }
   button(body,'开始错题复习 · '+Math.min(5,missed.length)+' 题',()=>{modal.close();practice()},'filled')
   element('p',body,'优先练习最早未订正的题。错过两次及以上的题需连续答对两次，其余答对一次即可移出，累计答题记录保留。','note')
   for(const q of missed){
     const card=element('div',body,null,'learnItem')
     element('small',card,lectures[q.course].title+' · 第 '+(q.index+1)+' 节')
     element('p',card,q.prompt)
     button(card,'回听讲解',()=>listen(q.course,{index:q.index,line:0}))
     button(card,'重练本题',()=>{modal.close();practice(q.course,q)})
   }
 }
 function settings(){
   const controls=[
     ['focus','优先学习方向'],['rate','讲课语速',s=>s+'×'],['autoQuiz','课后自动测验'],['reviewOnPlay','重听错题小节后再练一题'],
     ['sensitivity','语音打断灵敏度'],['silence','停顿后提交',s=>Number(s)/1000+' 秒'],
     ['delay','回答后等待',s=>s+' 秒'],['autoResume','回答后自动续讲']
   ]
   for(const [key,title,format] of controls){
     const label=element('label',body,title,'preference')
     const flag=typeof study.prefs[key]==='boolean'
     const input=element(flag?'input':'select',label)
     input.id='pref-'+key
     if(flag){input.type='checkbox';input.checked=study.prefs[key]}
     else{
       input.replaceChildren(...options[key].map(v=>new Option(format?format(v):v,v)))
       input.value=study.prefs[key]
     }
     input.onchange=()=>{
       study.set(key,flag?input.checked:input.value)
       $('voiceRate').value=study.prefs.rate
       $('autoResume').checked=study.prefs.autoResume
       storage()
     }
   }
   element('p',body,'设置即时保存。说话停顿较长时可延后提交，周围较吵时可选择抗干扰。返回课堂后需手动重新开启实时对话。','note')
   const danger=element('details',body,null,'learnGroup')
   element('summary',danger,'重置学习记录')
   element('p',danger,'将清除本浏览器当前站点的课程断点、答题记录和教学偏好，保留空间复核笔记。此操作无法撤销。','note')
   button(danger,'确认清除学习记录',()=>{
     reset();study.clear()
     $('voiceRate').value=study.prefs.rate
     $('autoResume').checked=study.prefs.autoResume
     $('silent').checked=study.prefs.captionsOnly
     resumeCard();render('path')
   },'danger')
 }
 function render(tab){
   summary()
   for(const b of modal.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(tab===b.dataset.tab))
   body.replaceChildren()
   const show={path:progress,missed:review,settings}
   show[tab]()
   storage()
   modal.scrollTop=0
 }
 function open(){
   leave()
   render('path')
   modal.showModal()
 }
 sync();resumeCard()
 for(const b of modal.querySelectorAll('[data-tab]'))b.onclick=()=>render(b.dataset.tab)
 $('openLearning').onclick=open
 $('closeLearning').onclick=()=>modal.close()
 return {open,resumeCard}
}
