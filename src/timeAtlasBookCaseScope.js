import {row,pick,group,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {inquiry,ledger,tag,on,sources} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'

// 只比较两个虚构集合的成员关系。符号没有症状含义，也没有分值。
const marks=['圆与方','圆与角','只有圆','只有方']
function sets({broad:i,record:j}){
 const groups=i?[[0,1,2],[0,1,2]]:[[0],[1]]
 const inside=groups.map(g=>g.includes(j))
 const route=inside.every(Boolean)?'两组重叠':inside.some(Boolean)?'只入一组':'两组均漏'
 const pins=marks.map((name,n)=>[67,82+n*55,'record',n,name,n===j,116])
 const art=groups.map((g,k)=>{
   const x=177+k*94
   return text(x,22,k?'乙组':'甲组',mint,15)+text(x,46,i?'有圆':k?'圆与角':'圆与方',blue,13)+
    marks.map((_,n)=>tag(x,82+n*55,g.includes(n)?'入组':'—',n===j?gold:g.includes(n)?mint:ink,78)).join('')
 }).join('')
 return {title:'符号组合 · '+route,controls:row('两套虚构约定','broad',['严格照两个图形','放宽到只看圆'],i,2),
  plot:figure('横着核对同一项是否进入甲组、乙组，破折号表示未进入',279,art,pins)+
    compare('当前纸条',marks[j]+' · '+route,'再看另一种约定','收紧时注意遗漏，放宽后注意两组是否失去区别。'),
  caption:'四张纸条与医学项目没有对应关系。只比较归类边界，不给表现打分。',bodyText:i?'两套条件现在相同，含圆的纸条均会重叠。只有方的纸条仍然落在组外。':'只得一个图形的纸条都留在组外，不能从遗漏推出它们没有特点。',
  contrast:'作者借标准化的难处追问证型与当次材料之间的距离。这个编者例子不能评定现实诊断标准。',
  bids:'ARDRMRDP ARJ4KL3E ARLV7WSX ARKJGV8E ARNLK9QA ARRHGSHZ ARV2ZLF6',rows:[2],more:'R16',
  links:[reading('关于规范化的论辩',60,{tab:2}),reading('另查总候与分候',43,{tab:1})],
  quiz:['这张纸条当前落入几组？',['均未进入','一组','两组'],inside.filter(Boolean).length,'按当前约定逐列看，横线表示没有进入该组。']}
}
const premises=[['情志侧重','作者把情绪低落和叹息放在一组讨论。'],['气机侧重','作者另从胁腹一带的胀闷讨论运行。']]
function shared({mask:m}){
 const status=['只有名称','可读情志一例','可读气机一例','可比较两例'][m]
 const rows=premises.map(([label,note],i)=>[on(m,i)?label:'第'+(i+1)+'组',on(m,i)?note:'前提已撤，解释待查。','',on(m,i)])
 const reason=m?'保留哪一组，就能读哪一组的解释。共同名称仍然不能决定另一组的意思。':'仅有同名，不能选定一种解释。'
 return {title:'肝气郁结 · '+status,controls:sources('固定名称，分开核对两组前提',m,['甲组材料','乙组材料']),
  plot:figure('上方的名称不变，下方只接有前提的说明',166,
    [0,1].map(k=>on(m,k)?line(160,60,81+158*k,103,mint):'').join('')+
    tag(160,36,'肝气郁结',gold,150)+rows.map(([name],k)=>tag(81+k*158,126,on(m,k)?name:'待查',on(m,k)?mint:blue,134)).join(''))+
    ledger(rows),
  caption:'这里只读作者用来比较的两组例子。撤去材料时，对应的解释也退出。',bodyText:reason,contrast:'不能把两种侧重当成涵盖所有情况的分型标准。',
  bids:'ARLQCG9D ARVULZF7 '+(m?'AR85GDKJ':''),rows:[1],
  links:[reading('同是春天 · 换前提',55,{tab:1,reason:m===1?1:0}),reading('不畅的不同含义',45,{tab:1})],
  quiz:['能凭共同名称唯一确定作者的侧重吗？',['能','还要读两组前提'],1,reason]}
}
const objects=['疾病全程','一组表现','单项颧红']
const replies=[
 ['学生的概括','把这一组表现归到阴虚来理解。',1,'作者将这层解释放在证机。它给出总体背景。','ARJYVGXN'],
 ['作者的追问','把焦点放在虚火向上，追问为何局部出现红色。',2,'作者把这层解释归入症机，专门回答这一项。','ARU5ESL4 ARDJHG8M ARPFZJVX'],
 ['编者换例','若问一种疾病整体怎样发生与演变，先要把完整过程列为研究对象。',0,'此处病机用狭义，所问范围是疾病全程。','ARXY27RW']
]
function replay({scope:i,turn:j}){
 const [role,answer,target,note,id]=replies[j],hit=i===target
 const why=note+(hit?' 本轮问答处在同一层。':' 当前问题换了层次，需重新组织回答。')
 return {title:'颧红问答 · '+objects[i]+' · '+(hit?'层次相合':'需要重评'),
  controls:row('同一句回答，题目问的是','scope',objects,i)+row('换一句回答再判断','turn',replies.map(t=>t[0]),j),
  plot:ledger([['所问对象',objects[i]],[role,answer]])+compare('要做的判断','这句回答实际在解释哪一层？','判读任务','只选回答对象，不评病人。'),
  caption:'师生对话经课堂改写。第三句是观络为比较范围所补的例子。',bodyText:'先指出回答实际指向什么，再看它是否回应了这轮问题。',
  contrast:'这是作者对术语层次的区分，不能由颧红推出个人证候。换成眩晕等单项也要另查条件。',
  bids:id+' ARQL94X6 ARBGW8QG AR9QHXBP ARR3T3ME AR98EU74 ARDJHG8M ARTT7HVV',rows:[3,0],
  links:[reading('同层回放 · 咳嗽',40,{tab:2,scope:i}),reading('术语层次',23,{tab:2,layer:[2,1,0][i]}),reading('再练追问',89,{})],
  quiz:['这句回答在解释什么？',objects,target,why]}
}
function occasion({meaning:i,materials:m,time:t}){
 const note=i===0?m?'当次材料可供对读，仍要说明为何采用这个名称。':'只给证名，不能补出当次表现。':
   i===1?t?'先后有记录，可以讨论两个时点的关系，仍不足以决定干预时刻。':'无时间记录。机理一词不自带时机。':'作者又用几字谈细小的变化，需要另有细节才能讨论。'
 return {title:'证与机 · '+['当次材料','时机','细微变化'][i],controls:row('同一字所问不同','meaning',['证名','时机','见微'],i)+
   group('两份课堂假设可各自撤下',pick('materials',1-m,m?'撤当次材料':'加入当次材料',!!m)+pick('time',1-t,t?'撤时序':'加入时序',!!t)),
  plot:ledger([['证名','关于某一状态的概括'],['当次记录',m?'有甲、乙两项叙述':'未给','',!!m],
    ['时间',t?'甲先，乙后':'未给','',!!t],['判读',note]]),
  caption:'第二册另从状态的轮廓谈证名。时机与细微之义另查第一册。',bodyText:note,
  contrast:'同一名称允许有差异。课堂记录没有给出临床建议。',bids:'BRDG6FV7 BRFJS3GL ARZW6EHN ARKGJKB7',
  rows:[0,2],links:[reading('名称与当次材料',59,{tab:1}),reading('时间与记录',43,{tab:2})],
  quiz:['机理的说明不动，现有时间材料能支持什么？',['没有先后记录','甲先乙后','甲造成乙'],t?1:0,t?'补记给了先后，仍不能证明因果。':'只谈机理，不能添出顺序。']}
}
export const caseScope=inquiry(90,{record:2,broad:0,mask:3,scope:1,turn:0,meaning:0,materials:0,time:0},'PARDRMRDP PARLV7WSX PARRHGSHZ PAR85GDKJ PAR9QHXBP PARR3T3ME PARDXPDDU PARZW6EHN',
 'Q11.5 R12.1 R15.0 R38.1',
 [['证型边界',sets],['同名异机',shared],['颧红问答',replay],['证名与时机',occasion]])
