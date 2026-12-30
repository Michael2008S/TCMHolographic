import {body,figure,line,circle,path,text,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const frames=['呼吸','气机','助心行血','行水']
const roles=['协调呼吸的出入','让气机的升降有序','配合心推动血行','参与水液的调节']
const sheets=['甲乙分记','乙转抄甲','收起乙','同刻另记','只留例名']
const second=['乙 · 晚','乙 · 引甲','乙 · 缺','乙 · 早','乙 · 未记时']
const examples=['呼吸','胃肠活动']
const aims=['数时点','核借义','问通路','问周期']
const reasons=[
 '早、晚各有一次，先后可以比较。',
 '乙写得再详细，所指仍是甲那一次。',
 '只有甲留下时点。未给乙，不能说乙没有发生。',
 '甲乙可以是两位记录者，二者写的仍是同一时点。',
 '有活动名，没有给出何时记录。'
]

function register({swap,sheet:i,note,duty,example,frame},done){
 const left=swap?255:65,right=320-left,repeat=i===1
 const a=i===4?'甲 · 未记时':'甲 · 早'
 const upper=duty?'职分 · '+frames[frame]:'职分 · 撤下'
 const lower=note?'比拟 · 有序':'比拟 · 撤下'
 const title=upper+'。'+lower+'。'+examples[example]+'例，'+a+'，'+second[i]
 const x=i===0?257:63
 let svg=line(left,47,160,75,duty?mint:ink)+line(right,47,160,75,note?gold:ink,1.6,'stroke-dasharray="4 4"')+
   tag(160,75,'肺 · 治节',blue,104)+line(160,92,160,105,ink)+
   text(160,119,examples[example]+' · 虚构登记',blue)+
   line(30,187,290,187,ink)+text(63,204,'早',blue,13)+text(257,204,'晚',blue,13)
 if(i!==4)svg+=line(63,168,63,187,mint)+circle(63,187,4,mint,mint)
 if(i===0||i===3)svg+=line(257,168,x,187,mint)+circle(x,187,4,mint,mint)
 if(repeat)svg+=path('M203 151H117l7 -5m-7 5l7 5',gold)
 if(done&&repeat)svg+=text(160,166,'同源',gold,12)
 svg+=tag(63,151,a,i===4?blue:mint,102)+tag(257,151,second[i],i===0||i===3?mint:blue,102)
 return figure(title,218,svg,[
   [left,26,'duty',1-duty,upper,!!duty,122],
   [right,26,'note',1-note,lower,!!note,122,gold]
 ])
}

function timing({sheet:i,example:e,aim,note}){
 const label=examples[e],key=e+'/'+i,why=reasons[i]
 if(aim===0)return question(key,label+'例有几个不同的时点？',i+e+1,
   [i===0?'两个时点':i===4?'都未标时':'一个时点',why],
   [i===0?'一个时点':'两个时点',i===0?'晚一栏另有记录。':'先核记录所指，不能按纸张计数。'],
   [i===4?'一个时点':'都未标时',i===4?'例名里没有时间。':'甲至少写了早。'])
 if(aim===1){
   const ok=note&&i===0
   return question(note?key:'hidden'+e,'能按比拟签比较先后吗？',e+1+Number(ok),
     [ok?'可比先后':'暂缓比较',!note?'比拟签已收起，取义未定。':why],
     [ok?'暂缓比较':'可比先后',ok?'有两时点，也给出了想借的次序。':'先核对比拟签和两个可区别的时点。'],
     ['已知成因','相似点只回答像在哪里。'])
 }
 if(aim===2)return question('path'+e,'能给体表增画一条气体通路吗？',e+2,
   ['另需实据','职分与时间记录都没有交代这种结构。'],['凭同名添线','先区别术语和身体结构。'],['按先后添线','时点不标记空间路径。'])
 return question('cycle'+key,'可以怎样描述这个例子的周期？',i+e,
   ['周期待查',why+'还要有可供比较的多段间隔。'],['间隔固定','至多给出一段间隔。'],['绝无周期','材料不足也不能断定不存在。'])
}

function problem(s){
 const {frame:f,duty,example:e,aim,sheet:i,note}=s
 const name=frames[f],title=examples[e]+'例 · '+aims[aim]
 const dutyProof=question(f+'-'+duty,'哪里直接说明肺与'+name+'的职分？',f+duty,
   [duty?'职分签':'还缺原说明',duty?'签上明说了'+roles[f]+'。':'职分签已撤下。两次登记也补不回定义。'],
   [duty?'还缺原说明':'比拟签',duty?'先看标有职分的签。':'比拟只说明所借的一点。'],
   ['登记栏','登记回答何时写过，不能代替职分说明。'])
 return {
   focus:title,subject:'肺与治节',scene:body(3),
   controls:options(s,['frame','职分所问',frames,2],['example','换例不换职分',examples],
     ['sheet','怎样登记',sheets],['aim','第二问',aims,2],['swap','两签位置',['职分在左','职分在右']]),
   diagram:done=>register(s,done)+compare('职分签',duty?roles[f]:'暂未展示','比拟签',note?'取前后有序这一点':'未给相似点'),
   questions:[dutyProof,timing(s)],
   before:'点图上两签可分别收起。下方是课堂虚构记录，两个点之间不补画波形。',
   instruction:'职分提问始终指向肺。早与晚是同一天的两个登记栏。换成胃肠例时，只把数时点的办法带过去。',
   after:reasons[i]+(note?'比拟取次序，不推身体机制。':'取义暂停，登记仍按原样读。'),
   sources:[e?'PBR4UYEFR':'PBR3VYETD',...(duty?['PBR5H9M6G',...(f===1?['PBR7MZHE8']:[])]:[]),
     ...(note?['PBRDTDCR6',...(aim===1||aim===2?['PBRWYCSXC']:[])]:[])],
   witnesses:[duty?(f===1?'F13.1 治的解释':'F13.0 四种职分'):'R28.2 记录条件',
     ...(f===1&&note?['F13.2 相傅的比方']:[]),...(f===0?['F09.0 主气的范围']:[]),
     ...(duty&&i!==0?['R28.2 记录条件']:[])],
   links:[reading('对读职分的四个角度',72,{tab:2,frame:f}),reading('治与节分开看',54,{tab:1,role:aim===3?3:f===1?1:0}),
     reading('谁记，谁又转述',164,{slip:i===1?2:0,sampled:+(i!==4)}),aim===2&&reading('回看体表用语',69,{tab:0})],
   quiz:['把一行话分写成两行，原事件数怎样变化？',['多一次','不变','少一次'],1,'纸上分行不会增加事件。']
 }
}
export const lungRegisters=caseLesson(187,{frame:0,duty:1,sheet:0,note:1,example:0,aim:0,swap:0},problem,
 s=>({example:1-s.example,sheet:(s.sheet+1)%5,aim:0}),'脏腑辨线',s=>[
 '职分来自传统藏象的讲法。用时间的先后来读节，是另一层解释。',
 examples[s.example]+'只作登记练习。'+reasons[s.sheet],
 s.duty?'职分签只解释'+frames[s.frame]+'这一问。':'在本题材料中，职分暂时缺据。',
 s.note?'谈稳定周期还需复核间隔。比拟本身不能添出通路。':'收起比拟后不猜取义，登记仍能单独复核。'
])
