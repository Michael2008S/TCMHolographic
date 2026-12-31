import {row,figure,text,line,circle,compare} from './timeAtlasStudyKit.js'
import {frameVocabulary,frameLabels,columnName} from './timeAtlasBookLogic.js'
import {gold,blue,mint,ink,rose,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const logs=[
 ['顺次',['甲','乙','丙'],'甲乙丙顺次','三次登记各有其位。'],
 ['缺段',['甲','','丙'],'仅甲先于丙','只知两个端点。第二次没写，不能补成乙。'],
 ['并行',['甲','乙丙',''],'乙丙同记','两张卡共用一次登记，不分先后。'],
 ['倒序',['丙','乙','甲'],'丙乙甲倒序','先读第一次的丙，甲放在最后。'],
 ['单点',['','乙',''],'只有乙','一张卡不能排成两段变化。']
]
const views=['病类与层名','所处分段','解释改变','六爻对比']
const points=['初','二','三','四','五','上']
function secondQuestion({frame:f,event:j,lens,reason,point}){
 if(lens===0)return ask('只看目录，能回答哪一问？',f,['属于哪一栏','名称在哪一栏有登记。'],
    ['事件先后','目录不是这次发生的事情。'],['怎样转变','列出名称不等于说明改变的理由。'])
 if(lens===3)return ask('圈出'+points[point]+'位，这说明了什么？',point,
    ['局部位置','这处只供比较序位。另查传承或阶段，需要独立材料。'],
    [f?'跨栏换算':'逐格相等',f?'比较的两栏连格数都不同。':'同有六格也推不出每格的含义相同。'],
    ['可定源流','比较图没有给传承记录。'])
 const stage=['暂合先后','中段未明','有同记项','与假设反向','无法排段'][j]
 if(lens===1)return ask('甲再乙再丙的假设与登记怎样比？',j,[stage,logs[j][3]+'只核对顺序，不能定为实际病程。'],
    [j===0?'仅有单点':'三步顺次',j?'必须按甲、乙、丙依次登记才满足假设。图中未满足。':'甲乙丙都已登记。'],
    ['由目录补齐','目录不能证明中间一次发生了什么。'])
 const seen=j===0||j===3
 const why=['尚未提供改变的解释。',seen?'乙的特征另有记录，可以比较这个提议，仍不能当成因果证明。':
   '要有单列的乙和可比的相邻记录，当前提议的条件没有凑齐。'][reason]
 const certain=reason&&seen
 return ask('旁注能解释为什么要另分一段吗？',j+reason,
    [certain?'可讨论理由':'先保留问题',why],
    [certain?'完全没有线索':'足以继续论证',certain?'乙有单列的另记条件。':'缺分段理由或缺可对照的记录。'],
    ['照序即解释','登记先后本身不回答为什么。'])
}

function problem(s,c){
 const {frame:f,event:j,lens,point,reason}=s
 const [title,names]=frameVocabulary(c)[f]
 const columns=names.map((_,i)=>columnName(i))
 const [period,entries,result,why]=logs[j]
 const first=ask('中轨只看登记，能排成什么？',j,[result,why],
   [logs[(j+1)%5][2],'要求另一种登记。核对乙有没有单列。'],
   [logs[(j+3)%5][2],'请按各次登记的卡名核对，空格仍算空格。'])
 const witnesses=['R38.0 分清两种顺序']
 if(lens===3)witnesses.push('R38.1 比结构')
 if(f===2)witnesses.push('R21.2 三分的目的',lens===1?'R21.1 讨论阶段':'Q26.0 所论对象')
 const offset=[0,6,10][f]
 const note=['哪一组名称','假设 · 甲后乙，乙后丙',reason?'提议 · 单列的乙另有新项':'没有解释条目','六个位置可逐格换算吗'][lens]
 const compareWith=['读上排名称，找一组词所属的栏目。','暂按三段来读。相抵和未列的位置都要留下。',
   reason?'课堂另记，乙若有独立时点，所见新增一项。试与相邻记录核对。':'没有解释变化的材料，只给了时点。',
   '只圈一个位置。对比格数和次序，源流另问。'][lens]
 const memo=lens===2&&reason&&(j===0||j===3)
 return {focus:title+' · '+period,subject:'分开目录和阶段',questions:[first,secondQuestion(s)],
   controls:row('上轨按哪一栏排','frame',frameLabels,f,3)+row('中轨登记','event',logs.map(x=>x[0]),j,5)+
    row('下轨另问','lens',views,lens,2)+(lens===3?row('圈一处','point',points,point,6):lens===2?row('附加解释','reason',['撤下','另有记录'],reason,2):''),
   diagram:done=>{
     let art=text(36,17,'目录',mint)
     names.forEach((word,i)=>{
       if(names.length===6){
         const x=104+83*(i%3),y=i<3?9:28
         art+=text(x-18,y,columns[i],blue,12)+text(x+15,y,word,mint,14)
       }else{
         const x=66+(i+.5)*250/names.length
         art+=text(x,9,columns[i],blue,11)+text(x,26,word,mint,14)
       }
     })
     art+=line(8,38,312,38,ink)+text(36,77,'登记',blue)
     entries.forEach((e,i)=>{
       const x=104+83*i
       art+=text(x,55,'第'+'一二三'[i]+'次',blue,13)+tag(x,93,e||'空',e?blue:ink,72)
       if(memo&&e==='乙')art+=circle(x+25,80,5,gold,gold)
     })
     art+=line(8,124,312,124,ink)+text(36,150,'待核',gold)
     if(lens===3)points.forEach((p,i)=>{
       const x=84+42*i
       art+=circle(x,150,16,i===point?gold:ink)+text(x,150,p,i===point?gold:mint)
     })
     else art+=tag(189,150,note,gold,238)
     const status=done?secondQuestion(s).choices[secondQuestion(s).correct][0]:'先核登记，再看下排问题'
     art+=text(160,193,status,done&&lens===1&&j?rose:gold)
     return figure('目录 '+names.map((name,i)=>columns[i]+' · '+name).join('，')+'。登记 '+entries.map(x=>x||'空').join('、')+'。'+(lens===3?'圈出'+points[point]+'位':note)+(memo?'。乙另记一项':''),211,art)+
       compare('中轨 · 课堂事件','甲乙丙是三张记录卡。只按第一次至第三次阅读。',views[lens],compareWith)
   },
   before:'上轨的栏号只用于查词。' + (f===0?'六经分两行，先读上行的一至三栏，再读下行的四至六栏。':'') + '中轨看登记次数，下轨核对想法。乙右上方的金点表示另有一项记录。',
   instruction:'试把中间那次收掉，或者让两张卡同时登记。目录位置不会跟着改，也不要用目录补写记录。',
   after:'分类、概括当时的状态、解释为何改变，三种问题各查自己的依据。局部爻位只作序位参看，不能推断临床经过。',
   witnesses,sources:[['PARBR4GAV','AR7GYR3J'],'PARBH95TZ',...(f===1?['PARF2FGES']:[]),...(lens===3?[['PARY6W4ZH','ARVQ8M5N'],['PARL7NDUW','AR8S6M8Y'],'PAR7SSAKN']:[])],
   links:[reading('对照三栏目录',148,{left:offset,right:offset+2,record:[1,4,3,2,4][j]}),
     lens===3?reading('只看局部爻位',52,{tab:0,at:point}):reading('三种传变说法',40,{tab:1,frame:f,readingMode:j===2?2:1}),
     reading('保留同一时点的材料',118,{tab:0,moment:j===2?0:j===1||j===4?2:1})],
   quiz:['两张登记卡同刻出现，能否单凭目录排出它们的先后？',['能','看格数','不能'],2,'目录位置不能代替事件的时点。']}
}
export const stageTracks=evidenceLesson(166,{frame:0,event:0,lens:1,reason:0,point:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.event=(s.event+1)%logs.length;s.lens=(s.lens+1)%views.length;return}
 if(!['frame','event','lens','point','reason'].includes(k))return false
 s[k]=n
 if(k==='frame'&&(s.lens===1||s.lens===2))return false
 if(k==='event')return s.lens===1||s.lens===2?undefined:'first'
 return 'second'
},'观察辨机',[
 '三栏词目沿用旧课。甲乙丙和下轨提议都为课堂设定。',
 '上轨有编排，中轨有次数，解释为何分段另查旁注。',
 '按先后谈阶段，需要可比的事件和明确的分段条件。',
 '单点不补全程。并列位置不能单独支持历史影响的推断。'
])
