import {figure,text,path,circle} from './timeAtlasStudyKit.js'
import {ledger,tag} from './timeAtlasSeminarInquiry.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const tasks=['两种画法','邻接与作用']
const pairs=['同枝简描','异株一','异株二','另记水道']
const seeks=['分叉','动作','处境']
const styles=['原位','交换','疏排']
const headings=['收起','同一个应','弯线','间距','字与义','教师追问','生成一词']
const hints=['','一处说声音应和，另一处说动作配合。共用“应”字没有提供人体通道。',
 '静态弧线可以看弯向。箭头可约定方向，速度另需距离和时间。',
 '两个符号靠拢或拉开，改变的是版面。原来的关系登记没有增加。',
 '符号有外形。由形引出抽象意义，还缺哪一步说明？不能借图裁定词源。',
 '先说枝条朝哪边伸，再说人应当怎样做。请找出从描述转到劝告的地方。']
const details=[
 ['两幅沿用甲的同一张观察单。','甲记录嫩梢先低后高，两画都据此整理。','同一株，只有一个地点。'],
 ['乙来自第二株，另有观察单。','两份登记都写梢尖升高。没有长度和时间差。','两株都记在同一面坡上。'],
 ['乙据另一棵树的观察单另绘。','乙记枝端向下移动，甲记向上移动。','甲在坡上，乙在低处。'],
 ['乙是另记的水道。','甲记生长，乙只收水道平面图。','两者都记在坡面上。']
]
const level=[
 ['只借分叉','都向上','只有一地'],
 ['只借分叉','都向上','同处坡面'],
 ['分叉不符','方向相反','处境不同'],
 ['只借分叉','乙无动作','同处坡面']
]
const countWords=['一份','两份']
const spaces=(r,j)=>r===2?64+j*192:88+(j^r)*144
function branch(x,k,color){
 const marks=d=>path(d,color,2.8)
 const curve='M0 116 Q-7 79 2 57 Q12 35 0 15'
 const shape=k===0?marks(curve+' M2 57 Q-29 51 -39 25')+marks('M-2 116 Q-12 82 -2 60 Q-27 58 -42 26'):
   k===1?marks('M0 116 V65 L-34 23 M0 65 L34 23')+circle(0,65,4,color,color):
   k===2?marks('M7 115 Q4 93 -10 65 L-28 20 M-10 65 Q26 53 37 31')+circle(-28,20,4,color,color):
   k===3?marks('M-6 115 Q-11 81 9 58 Q20 43 10 18'):
   marks('M-3 115 Q-13 88 2 67 Q26 33 30 17 M2 67 Q-33 40 -39 22')+
   marks('M7 115 Q-2 88 11 72 Q36 41 40 18 M-5 60 Q-23 40 -30 18')
 return '<g transform="translate('+x+' 1)">'+shape+'</g>'
}
function drawing({pair:i,look:r,seen:s,aim:j,extra:m}){
 const shape=[0,i+1].map((k,b)=>{
   const x=spaces(r,b)
   return (s?branch(x,k,b?gold:mint):text(x,70,'图已收起',blue,13))+text(x,138,b?'乙 · '+pairs[i]:'甲 · 枝条',blue,13)
 }).join('')
 const support=j&&m&&s?details[i][j]:'没有展开动作或地点'
 return figure((s?'甲枝条分叉。乙'+(i===2?'不分叉':'也有分叉'):'两幅图已收起')+'。甲乙的版面 · '+styles[r],157,shape)+
   ledger([['来路',details[i][0]],['附记',support,null,!!(j&&m&&s)]])
}
function nearby({look:r,seen:q,claim:h}){
 const diagram=[0,1].map(i=>tag(spaces(r,i),27,'记号'+'甲乙'[i],i?blue:gold,86)).join('')
 return figure('版面 · '+styles[r]+'。相邻关系另看登记。',56,diagram)+
   ledger([['登记',q?'原位置相邻，中间无别项':'原位置记录收起',null,!!q],
     ['旁说',h?'借吸引和排斥来讲远近':'已撤去比方',null,!!h]])
}
function least({pair:i,seen:q,aim:j,extra:m}){
 const given=q&&(!j||m),hit=!q?'留名称与来路':!given?'暂不借':level[i][j]
 const why=!q?'撤去了形和附记，保留对象与来路。':!given?'静态图没有写'+(j===1?'怎样动作。':'原来在哪里。'):
   !j?i===2?'另记的树枝没有分叉，撤掉共同形状这一说。':'共同点止于一处分两支，未涉及生长规律。':details[i][j]
 const bad=!given?'保留全部':!j?i===2?'只借分叉':'形完全相同':j===1?'速度已知':'海拔已知'
 return question('borrow'+i+j+Number(given)+q,'只查'+seeks[j]+'，现有材料能读到哪里？',i+j+q,
   [hit,why],[bad,'请逐项核对共同点。画面相近，不能把其他属性一起带过去。'],['医理已证','两图没有验证生理解释。'])
}
function origin(i){
 const n=Number(i!==0)
 return question('origin'+i,'甲乙的底稿来自几份独立观察单？',i+1,
   [countWords[n],details[i][0]+'图形怎么安排不改变来路。'],
   [countWords[1-n],'请按哪一次记录来计数。'],['换色多算一次','改图不会增加观察。'])
}
function adjacency(q,h){
 return [
   question('adjacent'+q,'要复核原位置，可以留下什么？',q,
     [q?'相邻':'待补登记',q?'原来的相邻有登记，疏排也不改。':'展示的距离不是原来的登记。'],
     [q?'原位未知':'肯定相邻','请核对独立的位置签。'],['已有力值','相邻与作用强弱是两种问题。']),
   question('borrowed'+h,'看旁说，可以标人体作用力吗？',h,
     [h?'仅作比方':'没有这条说明',h?'所借是远近关系。没有人体作用或力的测量。':'比方已撤下，也未提供测量。'],
     [h?'已有实测':'仍有比方','核对附说到底提供了什么。'],['依图换算','版面间距没有这项含义。'])
 ]
}
function problem(s){
 const {mode:t,pair:i,seen:q,aim:j,extra:m,claim:h,note:n}=s
 const rule=n===6?'留“生成”一词。现在换到'+(t?'关系的形成':i===3?'河道分支的来历':'枝条生长')+'，解释另起，读图不会增加身体观察。':hints[n]
 return {focus:tasks[t]+' · '+(t?styles[s.look]:seeks[j]),subject:'只带过可核的共同点',
   controls:options(s,['mode','换题板',tasks],
     ...(t?[['claim','借来的说法',['撤去','另附']]]:[['pair','换对照',pairs,2],['aim','只找这一点',seeks],
       ...(q&&j?[['extra','底稿附记',['合上','展开']]]:[])]),
     ['seen',t?'原位置':'形和附记',['收起','列出']],['look','改版面',styles],['note','旁注可关闭',headings]),
   diagram:()=>(t?nearby(s):drawing(s))+(n?ledger([['旁注',rule,'不加入题目材料']]):''),
   questions:t?adjacency(q,h):[least(s),origin(i)],
   before:'画面和登记一起读。原稿可以画两次。换成独立的另一张观察单，需要重核共同点。',
   instruction:'换画法或排法，观察原有关系是否保留。另换所问，只取两边都有依据的部分。',
   after:'图示形态、观察来路和借来的解释分层。能说像，不代表对象相同或作用已经得到证实。',
   sources:[['PBRU524Q3','BR8DSKS2'],...(t?['PARAC2U6X','PARJAZKPN']:[['PBR2KJW5F','BR8XD3FE'],'PBRVDHRFH',['PBR9EWKCQ','BR5273HK']])],
   witnesses:[t?'methods.6 次序与结构':'methods.1 从木取象',t?'R32.1 先设想':'R32.0 先登记',
     ...(!t&&i?['methods.4 取材顺序','R32.3 材料范围']:[]),...(!q?['methods.5 何时撤线']:[]),
     'R33.0 相似处',...(n===5?['R33.1 换一问']:n===2?['R33.2 另找材料']:n===1?['R10.0 先看归属']:[])],
   links:[t?reading('另查邻位的规则',123,{tab:1}):reading('按两份说明撤线',152,{object:0,right:j===1?1:2,rightNote:!q?2:i===2?1:0}),
     reading('回看第三个例子',185,{topic:0,third:i?4:0,supply:q?0:3}),
     t?reading('另问同列是否相动',208,{probe:h?1:0}):reading('换成职分与取象',151,{caseNo:0,image:q?1:0})],
   quiz:['另画简符，尚未增加的是哪一项？',['画面数量','可选画法','独立取材'],2,'改画和重新观察分开计数。']
 }
}
export const analogyMinimum=caseLesson(209,{mode:0,pair:0,seen:1,aim:0,extra:0,look:0,claim:1,note:0},problem,
 s=>({mode:1-s.mode,pair:s.mode?(s.pair+1)%4:s.pair,note:0}),'条件取象',[
 '图示是课堂另画的比较。处事引申归开放讨论。','相似点取自画面或有来路的附记。数量以底稿来源计。','换对象要重新比形、动作或处境，借力学词要注明只作比方。','拿掉相似点时保留对象。只见文字不能倒推画面和词源。'
])
