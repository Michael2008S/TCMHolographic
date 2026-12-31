import {figure,text,path} from './timeAtlasStudyKit.js'
import {records} from './timeAtlasBookSharedSigns.js'
import {tag,ledger,sources,on} from './timeAtlasSeminarInquiry.js'
import {blue,mint,gold,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const objects=['症 · 一项','证 · 一段','病 · 全程']
const spans=['一次冷感','此段组合','起讫变化']
const verbs=['只解释这一次的冷感','说明本段两项何以同见','串起各段是怎样接续的','没有附解释']
const reasons=['症机','证机','病机']
const copies=['两份相抵','两处缺项','重复一份']
const times=['今次觉冷','本段兼倦','前后记录']
const docs=['一条表现的说明','这一阶段内对多项的归纳','从起初到最后的全程概括']
function target({scope:i,asked:q}){
 const choice=n=>[objects[n],docs[n]+'。']
 return q?question('ask'+i,'圈定的问题对应哪一层？',i+1,choice(i),choice((i+1)%3),choice((i+2)%3)):
  question('ask','只有一个词，先做什么？',1,['补问范围','检索到证名后，先问要解释哪一层。'],['默认全程','查到一个词还没有所问。'],['确定今次','没有指定时间。'])
}
function match({scope:i,asked:q,material:m,reason:j}){
 const enough=i===0||on(m,1)&&(i===1||on(m,0))
 const answer=!q?'未指定范围':j===3?'没有理由':j!==i?'理由错层':!enough?'缺记录':reasons[i]
 const why=!q?'题目还未把括号定下来。':j===3?'只有材料不能冒作解释。':i!==j?'给出的解释针对'+spans[j]+'，没有回答指定的问题。':
   !enough?'本题不允许把缺的时段推填出来。':'给定的理由确实针对'+spans[i]+'，对应记录也在。这里只核跨度。'
 return question(q?'check'+i+j+(j===i&&enough):'check','先查所问，再核理由的跨度，最后查记录。可以贴哪一签？',q?i+j:1,
  [answer,why],[q&&answer===reasons[i]?reasons[(i+1)%3]:q?reasons[i]:'症机','要有同一范围的问题、理由和所需记录。'],
  [!q||j===i?'理由错层':j===3?'缺记录':'没有理由','有无解释、解释的对象与支持它的材料要分开核。'])
}
function chart({scope:i,asked:q,material:m,reason:j}){
 let art=''
 for(let h=0;h<3;h++){
   const y=58+h*34,x=103+h*104,yes=!h||on(m,2-h)
   art+=tag(x-47,24,yes?times[h]:'暂缺',yes?mint:blue,94,13)
   const tone=q&&i===h?gold:blue
   art+=path('M10 '+y+'v7H'+x+'v-7',tone,i===h&&q?3:1.4)+
     text(160,y+20,(q&&i===h?'所问　':'')+spans[h]+(j===h?'　理由落点':''),tone,12)
 }
 return figure((q?'要解释'+spans[i]:'只有证名，未指定所问')+'。'+verbs[j],162,art)+
   ledger([['题面',q?'要说明'+spans[i]+'的来由':'只写“某证”'],['理由',verbs[j],null,j!==3]])
}
function compare(claim){
 const checks=[
   ['保留分歧','遇风后冷感有无加重，两份写法相反，别取平均。'],
   ['两说待查','甲说要问遇风，乙说要问午后。缺项不能当作相反。'],
   ['一份材料','乙栏只是重抄，不新增一次观察。']
 ]
 const pick=i=>i?[checks[(i+claim)%3][0],'核对原件、转抄和条件缺失分别发生在哪一栏。']:checks[claim]
 return question('compare'+claim,'另看这两份同名材料，能保留什么？',claim+2,pick(0),pick(1),pick(2))
}
function pair(i){
 return ledger([['甲栏',records[0][i===1?1:0],i===1?'解释甲要求遇风资料':'同名记录'],
   ['乙栏',i===2?records[0][0]:i?records[1][1]:records[0][2],['另一份同名记录','解释乙要求午后资料','从甲栏抄来'][i]]])
}
function problem(s){
 const {scope:i,asked:q,material:m,reason:j,mode,claim:k}=s
 const measured=q?spans[i]:'只留词名'
 return {focus:measured+' · '+(mode?copies[k]:'贴解释签'),subject:'先问这句话在解释什么',
   controls:options(s,['asked','题面',['只给证名','附所问']],...(q?[['scope','只改所问',spans]]:[]),
     ['mode','第二问',['贴理由','同名材料']],...(mode?[['claim','另换两栏',['甲乙异记','两说各问','甲转乙']]]:[['reason','理由在讲',['单项','同见','接续','空缺'],4]]))+
     sources('记录签',m,['前后段','本段兼项'],'material'),
   diagram:()=>chart(s)+(mode?pair(k):''),
   questions:[target(s),mode?compare(k):match(s)],
   before:'虚构的材料从左向右扩展。金色括号只随问题移动，理由另标。展开同名材料时，两栏另读。',
   instruction:'只改所问，看括号移动。可以先收起中间一签。第二问若换成同名材料，就只核新出现的两栏。',
   after:'本课把病机限在全程层面。一个术语在别处可能用得更宽。核对解释的对象，也不能据此判定学说出现的年代。',
   sources:['PARER58GX','PARBJMPMS','PARLQCG9D','PARGDRJES',['C04','BRT7VFGK'],...(mode?['PARQL94X6','PAR85GDKJ']:!q?[]:i===2?['PAR2FS29K']:i?['PARAT8F87','PBR8V8FX7']:[])],
   witnesses:['Q11.3 问什么',...(q&&i===1?['Q11.5 汇集四诊','R15.1 阶段材料']:[]),
     ...(q&&i===2?['R38.0 比先后']:[]),...(mode?['R38.1 同名再比']:[])],
   links:[reading('回看症证病机',23,{tab:2,layer:q?i:3}),reading('改所问和主次',118,{tab:1,ask:q?2-i:3}),
     mode?reading('重验两项条件',165,{left:k===1?1:k?0:2,right:1,level:i}):
       reading('三段记录对照',40,{tab:2,scope:2-i}),
     !q?reading('一词找课',186,{term:3,shown:0}):reading('换到颧红问答',90,{tab:2,scope:2-i})],
   quiz:['从今次改问全程，自动多了什么资料？',['有前后日期','补足这一阶段','没有新增观察'],2,'问题变宽时，还要另找相应材料和解释。']
 }
}
const base={scope:0,asked:1,mode:0,material:3,reason:0,claim:0}
export const explanationBrackets=caseLesson(203,base,problem,
 s=>s.mode?{...base,claim:(s.claim+1)%3}:s.scope===2?{...base,mode:1,claim:s.claim}:{scope:s.scope+1,asked:1},'四诊辨机',[
 '这里约定一种窄的读法，把三种解释按对象并列。','记录、所问和题给的解释各占一处。同名材料另起一组。','解释范围和所问对应，再查必需的记录齐不齐。','一处未问与明确相抵分开写。缺段时只保留其余登记。'
])
