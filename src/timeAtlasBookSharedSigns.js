import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,rose,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

// Each definition in this exercise has one shared observation and one
// separate requirement. A blank is distinct from an explicit conflict.
const requirements=['遇风更冷','午后缓解']
export const records=[['吹风更冷','没写遇风如何','遇风并未更冷'],['午后减轻','没写午后如何','午后没有减轻']]
const outcomes=['合','缺','抵']
const colors=[mint,ink,rose]
const questions=[
 ['表现','只抄下这一次的冷感。','单项症状','只说了一项所感，没有归纳一组资料。','当下的证','缺少概括这一步。'],
 ['归纳','把这一时段的多条记录归在一起，讨论证的含义。','阶段概括','是在读证这个概念，不能用两条虚构要求判个人。','一条症状','已经换到整组材料。'],
 ['全程','把讨论范围从发端拉到整段演变。','病的范围','这里问全程。两栏都没有给出全程。','已有全程','提问范围不能补成观察。'],
 ['为何','追问这一项冷感为何出现。','反问原因','现在只有问题。问的是一项表现的来由。','原因已明','由果反问，答案仍待证。'],
 ['所指','追问这一阶段的组合为什么会变。','问证机','问整组材料为何改变，和只问冷感不同。','问症机','这只解释单个表现。'],
 ['给定','另有乙文假定风是起因，再讨论它的影响。','题中假设','题目给了前提，不等于已经证实。','实测原因','两栏的记录没有作这样的验证。'],
 ['水势','用水势由缓转急来比一个阶段的变化。','借势作比','比方有先后，记录中仍须另查时间和阶段。','阶段实录','变化的叙述只在水势这个比方里。']
]
function explain(i){
 const [,clue,label,why,bad,hint]=questions[i]
 return ask('旁题 · '+clue,i+1,[label,why],[bad,hint],
   ['可定病名','辨别一句话讨论的范围，不据此命名。'])
}
function result(a,b){
 const pair=(x,y)=>'甲'+outcomes[x]+'乙'+outcomes[y]
 const details=[a,b].map((x,i)=>x===0?'已有记录符合「'+requirements[i]+'」。':
   x===1?'还要问是否有「'+requirements[i]+'」。':'已明确写下与「'+requirements[i]+'」相反的记录。')
 const counter=(v,j)=>'错在'+'甲乙'[j]+'。'+details[j]+(v===1?'缺项只在没有写明时使用。':'须按该栏自己的记录核对。')
 const left=(a+1)%3,right=(b+2)%3
 return ask('只照上图两项约定，甲乙各如何？',a*2+b,[pair(a,b),details.join('')],
   [pair(left,b),counter(left,0)],[pair(a,right),counter(right,1)])
}
function problem({left,right,level},{mechanisms}){
 const status=[left,right],first=result(left,right),second=explain(level)
 const witnesses=['Q11.0 多种材料']
 if(status.includes(1))witnesses.push('Q11.5 还欠什么')
 if(level===1)witnesses.push('R15.1 阶段与平素')
 if(level===4)witnesses.push('R16.3 不同与相兼')
 if(level===6)witnesses.push('R16.0 同向的说法')
 const conclusion=status.every(x=>!x)?'两组都保留。单靠共有记录还不能区分两种说明。':
   status.every(x=>x===2)?'两组都与题设相抵。不能据此杜撰第三组。':
   status.includes(1)?'缺少的项目需另查。它和明确相反的记录分别处理。':'只留条件已合的一组。'
 const target=level===4?1:2
 return {focus:'共见一项 · '+questions[level][0],subject:'病、症、证与机',questions:[first,second],
   controls:row('甲栏另记','left',records[0],left,3)+row('乙栏另记','right',records[1],right,3)+
    row('下方另问','level',questions.map(x=>x[0]),level,4),
   diagram:done=>{
    let art=tag(160,26,'共见 · 自述觉冷',gold,154)
    for(const [i,x]of status.entries()){
      const cx=82+156*i,tone=done?colors[x]:blue
      art+=line(160,44,cx,66,mint)+text(cx,77,'甲乙'[i]+'还要求'+requirements[i],mint,13)
      if(x===0)art+=line(cx,91,cx,111,tone,2)
      if(x===1)art+=line(cx,91,cx,111,tone,2,'stroke-dasharray="3 3"')
      if(x===2)art+=line(cx-6,94,cx+6,106,tone,2)+line(cx-6,106,cx+6,94,tone,2)
      art+=tag(cx,132,records[i][x],tone,143)
      if(done)art+=text(cx,171,['合 · 保留','缺 · 补问','抵 · 撤回'][x],tone)
    }
    const hint=done?conclusion:'实线相合，断续线待补，交叉表示与题设相抵。'
    return figure('共有冷感。'+records[0][left]+'。'+records[1][right]+'。'+hint,done?190:157,art)+
     compare('合、缺、抵',hint,'旁题所问',level<3?'换观察范围':level===3||level===4?'解释对象 · '+mechanisms[target][1]:level===5?'风与冷感的来由':'水势和阶段')
   },
   before:'两种约定都要有冷感，各另查一条记录。只有冷感时，两边都要补问。旁题不改变上图。',
   instruction:'合表示条件已列。缺表示尚无记录。抵表示有明确相反的记录。两栏都只按课堂约定核对。',
   after:conclusion+' 两栏只用来练习核对资料，不能转成个人的证型或诊断。',
   sources:[level<3?'PARQHA3BA':['PARQHA3BA','ARFZEQQN'],'PARSA53NQ',level>2?['PARSA53NQ','ARF8L5Y7']:['PARSA53NQ','ARDTCWNX']],witnesses,
   links:[reading('回看四个概念',23,{tab:2,layer:Math.min(3,level),mech:target}),
    reading('两套分类',90,{tab:0,record:2}),reading('先问是谁记录',164,{slip:1,viewer:1})],
   quiz:['乙没有写午后的情况，能否直接判为午后没有缓解？',['可以','还得问','按甲栏定'],1,'无记录和记录了相反的情况要分开。']}
}

export const sharedSigns=evidenceLesson(165,{left:0,right:0,level:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.right=(s.right+1)%3;s.level=(s.level+1)%questions.length;return}
 if(!['left','right','level'].includes(k))return false
 s[k]=n
 return k==='level'?'second':'first'
},'观察辨机',[
 '两套约定只为展示读法，没有采用临床分类标准。',
 '上图只用共同表现和另记的两项。右下旁题另有前提。',
 '有一个共同点时还要分别查两栏，条件齐全可以同时保留。',
 '缺少一项时先追问。写有相反材料才撤回本栏。'
])
