import {quizCommand,choices,normalizeVoice} from './quiz.js'
import {lectures,command} from './lectures.js'

const $=id=>document.getElementById(id)
function add(parent,tag,text,cls){
 const el=document.createElement(tag)
 el.textContent=text
 if(cls)el.className=cls
 parent.append(el)
 return el
}
function action(parent,label,click,cls){
 const button=add(parent,'button',label,cls)
 button.onclick=click
 return button
}
export function quizPanel({study,player,interrupt,voice,live,status,evidence,toast,questions}){
 const panel=$('quizPanel')
 let queue=[],index=0,missed=[],options=[],selection=null,course
 const active=()=>!panel.hidden
 const current=()=>queue[index]
 const graded=()=>selection!==null
 function visibility(on){
   panel.hidden=!on
   $('classroom').classList.toggle('quizzing',on)
   $('suggestions').hidden=on
 }
 function clear(){
   visibility(false)
   queue=[]
 }
 function close(){
   interrupt()
   clear()
   player.conversation()
 }
 function start(id=player.course,one=null){
   const list=one?[one]:study.practice(id,id===player.course?player.section:undefined).slice(0,id?3:5)
   if(!list.length){
     const text='目前没有待复习的错题'
     toast(text)
     if(live())status(text+' · 可以继续提问')
     return
   }
   begin(list,id)
 }
 function begin(list,id){
   interrupt()
   player.conversation()
   course=id;queue=list;index=0;missed=[]
   visibility(true)
   nextQuestion()
 }
 function nextQuestion(){
   selection=null
   options=current()?choices(current()):[]
   render(true)
 }
 function advance(){
   if(!current()||!graded())return
   interrupt()
   index++
   nextQuestion()
 }
 function grade(i){
   if(!current()||graded()||!options[i])return
   interrupt()
   selection=i
   const q=current(),correct=options[i]===q.answer
   if(!correct)missed.push(q)
   study.record(q.id,correct)
   render(true)
 }
 function hint(){
   if(!current())return player.paused?'可说“继续讲课”':'可说“结束测验”'
   return graded()?'可说“下一题”':'可说“选一”“选二”或“选三”'
 }
 function read(force=false){
   const q=current()
   if(live())status(hint())
   const autoRead=live()||$('autoRead').getAttribute('aria-pressed')==='true'
   if(!force&&(!autoRead||$('silent').checked))return
   const text=!q?'本轮答对'+(queue.length-missed.length)+'题，共'+queue.length+'题。':
     graded()?((options[selection]===q.answer?'答对了。':'正确答案是'+q.answer+'。')+q.explain):
       q.prompt+options.map((s,i)=>'第'+(i+1)+'项，'+s+'。').join('')
   voice.speak(text)
 }
 function render(auto=false){
   panel.replaceChildren()
   const q=current()
   const head=add(panel,'div','','quizHead')
   add(head,'small',(course?'随堂测验':'错题复习')+'　'+(q?(index+1)+' / '+queue.length:'本轮成绩'))
   action(head,'退出测验',close)
   if(q){
     add(panel,'p',lectures[q.course].title,'quizTopic')
     add(panel,'h3',q.prompt)
     const grid=add(panel,'div','','answers')
     options.forEach((text,i)=>{
       const b=action(grid,'',()=>grade(i))
       add(b,'span','ABC'[i])
       add(b,'strong',text)
       if(graded()){
         b.disabled=true
         if(text===q.answer){b.className='right';add(b,'small','正确')}
         else if(i===selection){b.className='wrong';add(b,'small','你的选择')}
       }
     })
     if(graded()){
       const correct=options[selection]===q.answer
       const feedback=add(panel,'div','','feedback')
       feedback.setAttribute('role','status')
       add(feedback,'strong',correct?(study.score(q.id).wrong?'答对了 · 再独立答对一次即可移出错题':'答对了'):'已加入错题 · 正解为 '+q.answer)
       add(feedback,'p',q.explain)
       const row=add(panel,'div','','quizLinks')
       action(row,'查阅依据',()=>evidence(q.refs,lectures[q.course].slides[q.index]))
       action(row,'回听本节',()=>player.jump(q.course,q.index))
       action(row,index+1===queue.length?'查看成绩':'下一题',advance,'filled')
     }else{
       const links=add(panel,'div','','quizLinks')
       action(links,'朗读题目',()=>{interrupt();read(true)})
       add(links,'small',live()?hint():'单选 · 可输入 A、B 或 C')
     }
   }else{
     add(panel,'h3','答对 '+(queue.length-missed.length)+' / '+queue.length+' 题')
     add(panel,'p',missed.length?'回听薄弱小节，或直接重练本轮错题。':'本轮全部答对。可回到原课，或从学习中心选择下一课。','quizTopic')
     for(const item of missed)action(panel,'回听 · '+lectures[item.course].slides[item.index].title+'  →',()=>player.jump(item.course,item.index),'replayMissed')
     const row=add(panel,'div','','quizLinks')
     if(missed.length)action(row,'重练错题',()=>begin(missed,null),'filled')
     if(player.paused)action(row,'继续讲课',()=>player.resume(),'filled')
     action(row,'学习中心',()=>$('openLearning').click())
   }
   panel.scrollTop=0
   if(auto)read()
 }
 function explain(raw){
   const q=current()
   if(!q||!graded()||!/^(?:老师)?(?:我为什么选错了?|为什么(?:选错了?|错了?|不是(?:第?[一二三ABC123]项?|这个)|选这个)|这题怎么理解|讲讲这道题|解释一下这道题)$/.test(normalizeVoice(raw)))return
   const choice=options[selection]
   const comparison=choice===q.answer?'你选对了。':'你选的是“'+choice+'”，本题要找的是“'+q.answer+'”。'
   return {mode:'notice',ids:[],refs:q.refs,text:q.prompt+comparison+q.explain}
 }
 function handle(raw){
   const intent=quizCommand(raw,active()?options:[])
   if(intent==='start'){start();return true}
   if(intent==='review'){start(null);return true}
   if(!queue.length)return false
   if(intent==='exit'){close();return true}
   if(!active()&&normalizeVoice(raw)!=='回到测验')return false
   if(!active()){interrupt();visibility(true);render();return true}
   if(typeof intent==='number'){grade(intent);if(live())status(hint());return true}
   if(intent==='next'){advance();if(live())status(hint());return true}
   if(intent==='read'){interrupt();read(true);return true}
   const cmd=command(raw)
   if(cmd==='pause'||cmd==='silence'){interrupt();return true}
   if(cmd){close();return false}
   // Preserve the current options and grading state across a follow-up question.
   visibility(false);questions()
   return false
 }
 return {start,clear,handle,explain,get active(){return active()},get suspended(){return !!queue.length&&!active()}}
}
