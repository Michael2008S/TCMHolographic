import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {figure,line,text} from './timeAtlasStudyKit.js'
import {on,sources,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'

const claims=[
 ['此处只记甲，没有第二个对象。',''],
 ['甲与乙用接近的方式彼此帮助。','乙同甲所取方向相近，互相协助。'],
 ['甲得到乙的帮助，有主辅之分。','乙协助甲，所助的一端仍是甲。'],
 ['甲的一种偏性受到乙约束。','乙制约甲的这项偏性。'],
 ['甲原来的一种作用被乙减弱。','乙削弱了甲的那一面。'],
 ['旧说将甲乙共现时的损害另列。','同一则旧说也可从乙的角度复述。']
]
const who=['甲是唯一项','甲受影响','合看甲乙']
const jobs=[['一散一收','丙统领全组，甲与乙分担两侧。'],['上下相应','甲统领全组，乙与丙分列两端。']]
const keyOf=(i,v)=>[0,1,2,v?4:3,5,6][i]
function diagram(i,v,selection){
 const pair=i!==0,both=i===1||i===5
 let svg=tag(55,55,'甲',v?mint:gold,74)
 if(pair){
   svg+=tag(265,55,'乙',v?gold:mint,74)+text(160,18,['','互助','相助','制约','削弱','古说合看'][i],blue)
   svg+=both?line(96,55,224,55,mint,2):arrow(224,55,96,55,mint)
 }else svg+=text(222,55,'只作单项记录',blue)
 const k=160
 return figure('金色标发言角度。'+claims[i][v]+' 标记为'+who[selection],126,
   svg+text(k,102,'当前标记 · '+who[selection],gold))
}
function problem(s,c){
 const {event:i,speaker:j,mark:w,mask:m,plan:p,time:z}=s,v=i?j:0,n=keyOf(i,v)
 const whoIs=!i?0:i===1||i===5?2:1
 const ready=m===3&&z
 const optionsA=i===3?[3,4,5]:[n,(n+1)%7,(n+4)%7]
 const terms=optionsA.map(k=>[c.pairTerms[k][0],k===n?c.pairTerms[k][1]+'。'+claims[i][v]:'再看对象数量、主辅和叙述的一端。'])
 const agents=[['丙主职','需见到甲乙分担两侧、丙统领的分工签。'],['甲主职','必须有另行列出的整体角色。'],['角色待核','任务、明确分工和观察时点缺一项都不能带入。']]
 const visible=on(m,1)&&z
 return {focus:'从'+(v?'乙':'甲')+'看 · 一件事',subject:'关系与角色两层',
  controls:options(s,['event','换一则课堂设定',['单项','互助','主辅','一方制约','一方削弱','合看损害']],
    ...(i?[['speaker','由谁开口',['从甲说','从乙说']]]:[]),['mark','标出单项、受影响的一方或合看',who],
    ['plan','另看整体任务',jobs.map(x=>x[0])],['time','看到哪个时点',['初记','补记后']])+
   sources('整体任务与分工凭据',m,['任务签','分工签']),
  diagram:done=>diagram(i,v,w)+ledger([['叙述',claims[i][v],'金色只标从谁说起。箭头从施加影响的一方指向另一方。'],
    done&&['标记',w===whoIs?'与本例相合':'再看 · '+who[whoIs],'标记供练习，不另计一次关系。'],
    ['任务',on(m,0)?jobs[p][0]:'所问任务暂缺',null,on(m,0)],
    ['分工',visible?jobs[p][1]:z?'未给分工签':'分工写在后一次记录',null,!!visible]])+
   detail('上图只问一则关系。下栏是独立的三人分工设定。即使两边用了同一个字，也须另查整体。'),
  questions:[decide('pair'+i+v,'按当前发言角度，这则记录可用哪个术语？',optionsA.indexOf(n),terms,i),
   decide('job'+m+z+(ready?p:''),'当前时点，能核准哪一项整体分工？',ready?p:2,agents,z)],
  before:'使用匿名课堂纸签。单项没有第二端。换发言人，仍然只记录同一件事。',
  instruction:'先标出受影响的一端，切换甲乙看术语。再收起任务或停在初记时，重核整体角色。',
  after:'相畏和相杀可从同一项制约的两面讲。相使里的主辅只说两端，不能代替全组的君臣佐使。',
  sources:['PBRVJ87CM','PBRXNCLH3','PBRTYN568','PBRSSXUG9',...(on(m,0)?[p?'PBRLM3ER8':'PBRH5TRGY']:[])],
  witnesses:['R32.0 先有记录',...(!on(m,0)?['R32.3 材料范围']:[]),...(!on(m,1)?['R33.2 限制外推']:[]),...(!z?['R38.0 先后顺序']:[])],
  links:[reading('继续换叙述者',94,{tab:0,duo:Number(i>0),relation:keyOf(i,0),reverse:i>=2&&i<=4?v:0}),
   reading('回到概念层的七项',24,{tab:2,pair:n})],
  quiz:['换成乙讲同一件制约，独立记录多了几份？',['零份','一份','两份'],0,'换的是视角，事实仍只有原来一条。']}
}
export const termsAndTeams=caseLesson(251,{event:3,speaker:0,mask:3,plan:0,time:1,mark:1},problem,
 s=>({event:(s.event+1)%6,speaker:0,plan:1-s.plan,time:1-s.time,mark:0}),
 '药象与方意',['七种传统用语和课堂的三人任务分开读。','只用甲乙丙，关系旁不附药物组合。','单述与两端合述不同，受制和施制共用一条线。','整体分工要另列，不据两方关系推定。'])
