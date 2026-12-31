import {carriedChoices} from './timeAtlasTransferMenu.js'
import {preparationAt,preparationPanel} from './timeAtlasReadBefore.js'
import {afterQuestion} from './timeAtlasFollowUps.js'
import {pick} from './timeAtlasStudyKit.js'
import {across,cite,original} from './timeAtlasSeminarKit.js'
import {turn} from './timeAtlasStudyTurn.js'

// Within each block of nine, every pair of positions appears once.
export function positions(n){
 const block=Math.floor(n/3)
 return [n+block+2,2*n+block+Math.floor(n/9)+2]
}

// Rotate the three labelled alternatives together with their explanations.
// No answer depends on the order in which a student opens an example.
export function ask(label,seed,right,other,third){
 const correct=(seed%3+3)%3
 const pool=[right,other,third]
 const choices=pool.map((_,i)=>pool[(i+3-correct)%3])
 return {label,choices,correct}
}

function slot(s,key,i,question,mark){
 const chosen=s[key],{choices,label,correct}=question
 const result=mark<0?(chosen<0?'待选':'已选'):mark?'选对了':'再想想'
 const name=(i?'② ':'① ')+label
 const buttons=choices.map(([text],j)=>{
   const hit=mark>=0&&j===correct,miss=mark===0&&j===chosen
   const flag=hit?'正确':miss?'待改':''
   return pick(key,j,text+(flag?'<small>'+flag+'</small>':''),chosen===j,flag?' data-verdict="'+(hit?'right':'wrong')+'"':'')
 }).join('')
 return '<div class="studyTrial" role="group" aria-label="'+name+'"><div>'+name+'<span>'+result+'</span></div><div class="studyRow">'+buttons+'</div></div>'
}

function explain({choices,correct,label},chosen,ok){
 const [word,note]=choices[chosen]
 const [target,why]=choices[correct]
 return '<b>'+label+' · '+(ok?'选对了':'再看一次')+'</b><br>'+
  (ok?'':'你选了「'+word+'」。'+note+'<br>')+'「'+target+'」'+why
}

// Direct reading cards come first. A comparison with a teacher row must
// remain labelled as such, including when a student removes a clue.
function evidence(c,{rows,cards,basis=[]}){
 const bids=[...basis]
 const teachers=rows.map(([id,i,label])=>{
   const item=c.bookLessons.get(id),r=item.rows[i]
   bids.push(...r.bids)
   return original(id,i,label||item.title+' · '+(i+1))
 })
 const unique=[...new Set(bids)]
 return {teachers,basis,bids:unique,refs:cite(unique),cards,compareBids:unique.length>1?unique.slice(0,2):undefined}
}

const fresh={first:-1,second:-1,checked:0}
export function practice(version,defaults,problem,select,groupName='跟图练习'){
 const initial={...defaults,...fresh}
 const answers=(s,c)=>problem(s,c).questions.map(q=>q.correct)
 function change(s,k,n,c){
   if(k==='restart'){Object.assign(s,initial);return}
   if(k==='first'||k==='second'||k==='grade'||k==='retryPair'){
     const input={first:s.first,second:s.second,answers:answers(s,c)}
     const action=k==='grade'?{action:'check'}:k==='retryPair'?{action:'reset'}:{action:k,value:n}
     const {first,second,phase}=turn({...input,...action})
     Object.assign(s,{first,second,checked:Number(phase==='review')})
     return
   }
   // A change of viewpoint can leave the whole question intact. A change
   // confined to one prompt must leave the other choice at its old position.
   const changed=select(s,k,n,c)
   if(changed===false)return
   if(changed==='first'||changed==='second'){s[changed]=-1;s.checked=0;return}
   Object.assign(s,fresh)
 }
 function render(s,c){
   const p=problem(s,c),[a,b]=p.questions,done=!!s.checked&&s.first>=0&&s.second>=0
   const marks=done?turn({first:s.first,second:s.second,answers:[a.correct,b.correct],action:'check'}).marks:[-1,-1]
   const count=Number(s.first>=0)+Number(s.second>=0)
   const score=marks[0]+marks[1]
   const status=done?['两处待改','一处选对','两处都对'][score]:count===2?'可以核对了':'已选 '+count+' / 2'
   const plot='<div class="practiceCard"><div class="practiceHeading"><b>'+p.focus+'</b><span role="status">'+status+'</span></div>'+
     p.diagram(done)+slot(s,'first',0,a,marks[0])+slot(s,'second',1,b,marks[1])+
     '<div class="practiceActions">'+pick('retryPair',0,'重选两处',null,count?'':' disabled')+
     (done?pick('nextPair',0,p.nextLabel??'换一题 →'):pick('grade',0,'核对两步',null,count===2?'':' disabled'))+'</div></div>'
   const prep=done&&preparationAt(version,s,p)
   const links=across(p.links)
   const extra=preparationPanel(prep,links.links.length)
   if(prep)links.links.push({version:254,selection:{unit:prep.unit,sheet:prep.sheet},label:prep.title})
   return {moves:done?carriedChoices(version,s):[],title:p.focus+' · '+(done?status:'先推再看'),subject:p.subject,plot,
     controls:p.controls+extra+(done?afterQuestion(version):'')+'<div class="studyRestore"><small>'+groupName+'</small>'+pick('restart',0,'本课复原')+'</div>',
     caption:done?p.after:p.before,bodyText:done?explain(a,s.first,marks[0]):p.instruction,
     contrast:done?explain(b,s.second,marks[1]):'两处可以先后任选。都选好后点「核对两步」，再看教师如何解释。',
     ...(done&&p.locator?{locator:p.locator}:{}),scene:done?p.scene:p.preview,waiting:!done,quiz:p.quiz,...evidence(c,p),...links}
 }
 function recall(s,c){
   const {focus,questions}=problem(s,c)
   return {focus,labels:questions.map((q,j)=>q.choices[j?s.second:s.first][0]),
     keys:questions.map(q=>q.key)}
 }
 return {version,initial,render,change,recall}
}
