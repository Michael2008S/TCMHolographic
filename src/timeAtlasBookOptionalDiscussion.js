import {readSheets} from './timeAtlasBookEvidenceLens.js'
import {prompts} from './timeAtlasFollowUps.js'
import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {pick,compare} from './timeAtlasStudyKit.js'
import {sources} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'
import {detail} from './timeAtlasBookSteps.js'

const titles=prompts.map(p=>p[0])
const visits=[240,239,245,241,224,209,222,236]
function problem(s){
 const {topic:t,copy:k,mask:m,edge:i,note:n,shown:h}=s
 const {direct,questions,locator,art}=readSheets({...s,show:0,margin:0})
 const original=reading('带两张签回到原练习',220,{topic:t,mask:m,copy:k,edge:i})
 return {focus:'两签与附记',subject:'讨论不计分',
  controls:options(s,['topic','两签练习',['肝和肺','心和肾']],['copy','乙签的来路',['另有一份','复述甲签']])+
   sources('课堂给的原件和转述',m,['甲签','乙签'])+options(s,['note','教师追问 · 换一种问法',titles,4]),
  questions,locator,
  diagram:done=>art(done)+compare('可核原件',done?direct.length+' 份':'答后核对','当前附记',h?'一条':'零条')+
   pick('shown',1-h,h?'收起追问':'展开追问',!!h)+(h?detail(titles[n]+' · '+prompts[n][1]):''),
  before:'先核甲，再数真正能回查的原件。可以先收起追问，之后再讨论。',
  instruction:'检查两张签，核对后打开追问。换一种问法，再收起。观察原件、答案和附记哪个发生了变化。',
  after:'复述仍要回到原来的记录。附记只供讨论，不增加原件，也不改变核对结果。',
  sources:[...direct,'PAR6PJ288'],witnesses:t?['R23.0 位置','R23.1 比拟',...(k?['R23.2 另说']:[])]:['blood.1 贮调','blood.3 协助'],
  links:[original,reading('在相关练习核对后另问'+titles[n],visits[n])],
  quiz:['只把追问从计数换成同源，原件数会怎样？',['加一','减一','不变'],2,'追问改变讨论角度，原件另有来路。']}
}
export const optionalDiscussion=caseLesson(246,{topic:0,edge:0,mask:3,copy:1,shown:0,note:7},problem,
 s=>({topic:1-s.topic,copy:1-s.copy,mask:3,edge:0,shown:0}),
 '读图与比较',['两签沿用原练习，追问由课堂另拟。','原件、复述与附记要分开。','附记可更换，也可不展开。','没有原件时，讨论问题不能顶替材料。'])
