import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {decide,rails,detail} from './timeAtlasBookSteps.js'
import {ledger} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'
import {pick,group} from './timeAtlasStudyKit.js'
import {boardAt} from './timeAtlasBlindBoards.js'

const keys=['first','edge','gap','second']
const labels=['所需依据','用哪一条','缺项','对试读的判断']
const results=['可保留','要改变','待核停答']
const fromState=s=>boardAt(s.topic,s.run?s.code%3:3,s.again)
const optionsFor=b=>[b.choices,['甲条','乙条','留空'],b.gaps,results]
const correct=b=>[b.answer[0],b.answer[1],b.answer[3],b.answer[2]]
const summary=(b,r)=>keys.map((k,i)=>optionsFor(b)[i][r.choices[k]]).join(' · ')
const index='甲乙'
function draw(b,s){
 const {edge,checked}=s
 const lines=b.edges.map(({label,value},i)=>[
   index[i]+' · '+label,value==null?'未列':'记作',value??'待补',value!=null,
   !checked&&s.run?['wire',i,edge===i]:null])
 return rails('本图的两项记录',lines)
}
function problem(s){
 const b=fromState(s)
 const {title,choices,hint,evidenceText}=b
 const ref='热身 · 第'+(s.topic+1)+'组'
 const id=s.topic+'-'+s.code+'-'+s.again
 return {focus:ref,subject:'六组交错练习',
  controls:group('三轮各六题 · 只在当前窗口记录',pick('startBlind',0,'开始或继续盲练 →'))+
   options(s,['topic','选一组热身 · 不计入盲练',['一','二','三','四','五','六']]),
  diagram:done=>detail(b.claim)+draw(b,s)+(done?detail(hint):''),
  questions:[
    decide('ask'+id,'应先找哪类依据？',b.answer[0],choices.map((v,i)=>[v,i===b.answer[0]?hint:'这一类记录不能直接回答题中所问。'])),
    decide('judge'+id,'只看本图，试读还能用吗？',b.answer[2],results.map((v,i)=>[v,i===b.answer[2]?evidenceText:'请区分明写了另一项和没有给出记录。']))],
  before:'热身只试两步。正式练习先定依据，才看到图。',
  instruction:'题中的试读是一种猜法。仅按所给材料核对，不从其他课补空。',after:title+' · '+evidenceText,
  sources:b.sources,witnesses:b.witnesses,nextLabel:'另一组热身 →',
  links:[reading('回到'+title+' · 复习方法',b.version,b.home),reading('换图再判断',256,{way:[1,1,0,5,2,3][s.topic]})],
  quiz:['如果另一条记录很完整，可以用它来填所问的空格吗？',['可以','看排在第几行','须对准所问条件'],2,'另一条有自己的对象和条件。']}
}
const base=caseLesson(258,{topic:0,code:0,again:0,revision:0,run:0,hint:0,used:0,edge:-1,gap:-1,replay:-1},problem,
 s=>({topic:(s.topic+1)%6}),'重讲与迁移',
 ['传统术语与课堂自拟的记录分开理解。','只据题中给出的两项，不以别课或常识代填。','核对所问字段与图上记录，再决定保留还是更改。','标明缺哪一项，相关连线留空并停答。'])

function response(b,note,header){
 const {first,last,tries}=note
 const show=r=>(r.used?'用过提示':'未用提示')+' · '+(r.errors.length?'待核 '+r.errors.length+' 处':'四项符合')
 const value=b.edges[b.points].value
 return ledger([[header,b.claim,'依据 → 所接条目 → 缺项 → 判断'],
  ['首答',summary(b,first),show(first)],
  tries>1&&['最近',summary(b,last),show(last)],
  ['讲评',value==null?'应当留空':'应接'+index[b.points]+'条',b.evidenceText],
  ['核对',correct(b).map((n,i)=>optionsFor(b)[i][n]).join(' · '),b.hint]])
}
function report(o,s){
 const {count,independent,withHint,corrected,fresh,freshRight,all,extras}=o
 const note=all[s.replay]
 const replay=note?boardAt(Math.floor(note.code/3),note.code%3,note.again):null
 return ledger([['首答',count+' 题中独立全对 '+independent+' 题','首次核对前用过提示 '+withHint+' 题。'],
   ['改正','提示后改正 '+corrected+' 题','首答有误，借提示后四项全对。'],
   ['新图',fresh+' 题中独立全对 '+freshRight+' 题','只数后两轮首次作答。另有同图换问 '+extras+' 次，不算新图。']])+
   group('回放本次已答题',all.map((n,i)=>pick('replay',i,(Math.floor(n.code/3)+1)+'组 · 图'+(1+n.code%3)+(n.again?' 换问':''),s.replay===i)).join(''))+
   (note?draw(replay,{checked:1})+response(replay,note,'回放')+pick('replay',-1,'收起回放'):'')+
   detail('本次记录仅供课堂回看。练习结果不能用来判定教学成效。')
}
function trial(s,b,i){
 const k=keys[i],right=correct(b)[i],done=!!s.checked
 const buttons=optionsFor(b)[i].map((v,j)=>{
   const flag=done?(right===j?'正确':s[k]===j?'待改':''):''
   const mark=flag?' data-verdict="'+(j===right?'right':'wrong')+'"':''
   return pick(k,j,v+(flag?'<small>'+flag+'</small>':''),s[k]===j,mark+(done||i===0&&s.first>=0?' disabled':''))
 }).join('')
 const title='①②③④'[i]+' '+labels[i]+(!done&&i===0&&s.first>=0?' · 已锁定':'')
 return '<div class="studyTrial" role="group" aria-label="'+title+'"><div>'+title+'</div><div class="studyRow">'+buttons+'</div></div>'
}
function render(s,c){
 const book=c.reviews?.blind
 if(!s.run)return base.render(s,c)
 if(!book?.active(s))return base.render(base.initial,c)
 const b=fromState(s),done=!!s.checked,o=book.overview()
 const note=done&&o.all.find(n=>n.code===s.code&&n.again===s.again)
 const total=keys.filter(k=>s[k]>=0).length
 const number='第 '+o.position+' / 18 图'+(s.again?' · 换问':'')
 const heading=done?b.title+' · '+(note.last.errors.length?'请核对 '+note.last.errors.length+' 处':'四项全对'):number
 const tick=done?'已核对':total===4?'可以核对了':'已选 '+total+' / 4'
 const next=o.position===18?detail('三轮新图已用尽。可回放或同图换问。'):pick('nextBlind',0,o.roundEnd?'进入下一轮 →':'下一张新图 →')
 const plot='<div class="practiceCard blindPractice"><div class="practiceHeading"><b>'+number+'</b><span role="status">'+tick+'</span></div>'+
   detail(b.claim)+trial(s,b,0)+
   (s.first<0?detail('确定依据后才会揭图。选好这一步，本次不再改动。'):
     draw(b,s)+trial(s,b,1)+trial(s,b,2)+trial(s,b,3))+
   (s.hint?detail('提示 · '+b.hint):'')+
   (done?response(b,note,'本题'):'')+
   '<div class="practiceActions">'+(done?
     pick('retryBlind',0,'再答一次')+pick('switchQuestion',0,s.again?'原问':'同图换问')+next:
     pick('hint',1-s.hint,s.hint?'收起提示':'给点提示')+pick('grade',0,'核对四项',null,total===4?'':' disabled'))+'</div></div>'
 const controls=(done?report(o,s):detail('第 '+Math.ceil(o.position/6)+' 轮 · 每轮六图。核对后揭示来课。'+(s.used?'本问已用过提示。':'')))+
    group('只清空这堂盲练',pick('clearBlind',0,'清空盲练并回到热身'))
 return {...base.render(s,c),title:heading,controls,plot,
   caption:done?b.evidenceText:'先选依据。揭图后可点甲、乙条接线，若所问没有记录就选留空。',
   bodyText:done?'复习课 · V5.'+b.version+'　'+b.title:'按图作答。不要把试读当成已经给出的记录。',
   contrast:done?b.hint:'缺项只看当前问题需要哪一项。确认四项以后才揭示讲评。'}
}
function change(s,k,n,c){
 if(k==='wire')k='edge'
 const book=c.reviews?.blind
 function enter(state){
   if(state)Object.assign(s,base.initial,state,{topic:Math.floor(state.code/3)})
 }
 if(k==='clearBlind'){
   book?.clear()
   Object.assign(s,base.initial)
   return
 }
 if(k==='startBlind'){enter(book?.start());return}
 if(!s.run)return base.change(s,k,n,c)
 if(!book?.active(s)){
   Object.assign(s,base.initial)
   return base.change(s,k,n,c)
 }
 if(s.checked){
   if(k==='nextBlind')return enter(book.next(s))
   if(k==='switchQuestion')return enter(book.switchQuestion(s))
   if(k==='replay'&&Number.isInteger(n)&&n>=-1&&n<book.overview().all.length)s.replay=n
   if(k!=='retryBlind')return
   Object.assign(s,{first:-1,edge:-1,second:-1,gap:-1,checked:0,hint:0,replay:-1})
 }else if(k==='hint'){
   s.hint=Number(!!n)
   if(n){book.hint(s);s.used=1}
 }else if(k==='grade'){
   if(!book.record(s,fromState(s).answer))return
   s.checked=1
 }else if(keys.includes(k)&&Number.isInteger(n)&&n>=0&&n<=2){
   if((k==='first')!==(s.first<0))return
   s[k]=n
 }else return
 book.keep(s)
}
export const blindWorkshop={...base,render,change}
