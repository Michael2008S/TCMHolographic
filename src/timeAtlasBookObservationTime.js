import {row,pick,group,figure,text,line,circle,compare} from './timeAtlasStudyKit.js'
import {workshop,reading,original,evidence,gold,mint,blue,ink,rose} from './timeAtlasSeminarKit.js'

// 轴上只有课堂占位记录。标记用离散序号，不读取日期、设备或用户数据。
const dates=['一日晨','一日下午','二日晨','二日晚','三日晨','三日晚']
const x=i=>39+i*48
function timeline({sample,report,observe}){
 const collect=sample?2:0,arrival=report?5:3
 const upper='记录甲 · '+dates[0]+'采样甲，'+dates[1]+'收报'
 const lower='记录乙 · '+dates[collect]+'采样'+(sample?'乙':'甲')+'，'+dates[arrival]+'收报'
 const track=(y,start,end,name)=>{
   const ticks=dates.map((_,j)=>circle(x(j),y,3,ink,ink)).join('')
   return text(16,y,name,blue,16)+line(39,y,279,y,ink)+ticks+line(x(start),y,x(end),y,mint,2)+
    circle(x(start),y,6,mint,mint)+text(x(start),y-25,'采',mint)+
    circle(x(end),y,6,gold)+text(x(end),y-25,'收',gold)
 }
 const status=sample?'不同次采集':'同次采集'
 return {title:status+' · '+(report?'三日晚收报':'二日晚收报'),
  controls:row('换乙所引样本','sample',['同一次','另一次'],sample,2)+row('只移动乙的收报点','report',['二日晚','三日晚'],report,2),
  plot:figure('同一课堂故事的两份记录，从第一日到第三日。采是取材，收是获知，三日晨是比较时刻',282,
   text(63,20,'第一日',blue)+text(159,20,'第二日',blue)+text(255,20,'第三日',blue)+
   track(86,0,1,'甲')+track(164,collect,arrival,'乙')+
   dates.map((word,i)=>text(x(i),207,word.at(-1)==='午'?'午后':word.at(-1),i===4?gold:blue,14)).join('')+
   (observe?line(x(4),223,x(4),241,mint,2):'')+text(220,260,observe?'晨间另记 · 乙象':'晨间观察未记',observe?mint:ink))+
   compare(upper,'一日晨另记“甲象”。',lower,arrival>4?'三日晨尚未知乙报告。':'三日晨已知乙报告。')+
   group('另查三日晨',pick('observe',1-observe,observe?'撤下新观察':'加入新观察',!!observe)),
  caption:'两轨属于同一份虚构材料。点间等距只为阅读，间距不按小时换算。“甲象”“乙象”仅为占位标签。',
  bodyText:(sample?'乙改引第二日取得的另一份样本。两次取材不能冒充同一次。':'甲乙两份报告都引用第一日同一次采集。同一份样本不算两次观察。')+
    (observe?'第三日晨另有一条观察，记录用词有别，原因未定。':'第三日晨没有新的观察。')+' 只改回报时刻，仅改变何时知道结果。',
  contrast:'到报较晚不能证明状态已变或未变。示意不涉及任何真实检查、数值、就诊记录或个人判断。',
  bids:'BRTXWN6V BRXPH4UR ARWXTQT9',teachers:[original('Q11',5),original('methods',4)],
  links:[reading('显候与背景 · 缺项',43,{prior:0,date:0,weather:0,leaf:0}),reading('撤一次记录',56,{tab:1,event:0})],
  quiz:['只移动乙的收报点，哪项一定改变？',['取材时刻','获知时刻','当时状态'],1,'只改记录到达时间。取材和独立观察仍在原位。']}
}
const questions=[
 ['命名一致吗','区分临床规范化与指标化，也肯定规范化研究的必要性。','BRPG2XSC BR2RRW6F BRXYZU62'],
 ['有没有相关','作者讨论统计关系和实际应用的距离，另问研究对象和条件。','ARWXTQT9 BRZWKWKT BRUJLBLY BRX2J3PX'],
 ['能解释此刻吗','作者追问取材与获得结果的时间差，以及人体之外的背景。','BRTXWN6V BRXPH4UR']
]
function problems({question:i,labels,observe,report,sample}){
 const [name,author,bids]=questions[i]
 const result=[labels?'两张课堂命名卡用了不同的字。':'两张课堂命名卡同字，只能确认字面一致。',
  sample?'虽然有两次采集，仍缺配对数据与足够的独立记录。':'同次采集出两份报告，不能当作两个独立样本。',
  (report?'第三日晨，乙报告还没到。':'第三日晨，乙报告已到。')+(observe?'另有一条晨间观察乙象。':'新的晨间观察未记。')][i]
 const unknown=['两名记录者是否依据相同定义、范围和标准。','关系的方向、稳定性、可能的混杂及能否解释原因。','背景、相同时点的其他材料与变化原因。'][i]
 const question=i===0?['两位记录者同用一个字，能证明标准一致吗？',['能','还须看定义'],1,unknown]:
  i===1?['两份报告就能说明存在总体相关吗？',['能','数据不足'],1,unknown]:
  ['只让报告晚到，就能断言状态已变吗？',['不能','能'],0,'回报不改采集。'+unknown]
 return {title:'换问题 · '+name,controls:row('固定时间线 · 只换提问','question',questions.map(t=>t[0]),i,1)+
  (!i?row('另给同一时点的两张命名卡','labels',['两张同字','两张异字'],labels,2):''),
  plot:compare(...(!i?['命名卡一','甲类','命名卡二',labels?'乙类':'甲类']:['采集',sample?'乙另采':'共用样本甲','三日晨',observe?'乙象有记录':'新观察未记']))+
   figure('每个问题分三栏，手头材料只够说到中间一步',115,
    ['作者评论','课堂推断','仍未知'].map((t,j)=>text(54+106*j,34,t,[blue,gold,mint][j],15)+
      text(54+106*j,83,['查依据','查卡片','问缺项'][j],blue)).join(''))+
   compare('作者评论',author,'课堂推断',result),
  caption:'两张命名卡是另一个课堂例子，不是采样记录。第一题比字，不改时间线。',
  bodyText:'仍未知　'+unknown+' '+result,contrast:'作者对方法的评论有其语境。标签、相关与当次解释分别审查，不由本例否定临床检查。',
  bids,teachers:[original('R38',i===1?2:1),original('Q11',5)],links:[
    reading('检查材料来源',38,{tab:1}),reading('再读四诊合参',23)],quiz:question}
}
function research({method:i},c){
 const t=c.bookLessons.get('methods')
 return {title:i?'指标化 · 研究对象':'规范化 · 共同用词',controls:row('同说证的研究','method',['规范化','指标化'],i,2),
  plot:figure('分开研究目标、所需材料和问题边界',207,
   [['定义','取材'],['用词与标准','实验指标'],['可否同名','怎样比较']].map((pair,k)=>{
    const y=37+k*68
    return text(72,y,pair[0],!i?gold:ink,16)+text(248,y,pair[1],i?gold:ink,16)
   }).join('')+line(160,15,160,192,blue,1.5,'stroke-dasharray="4 4"'))+evidence(t,4),
  caption:'两列的材料各自核对。教师行另举观察与解释的先后。',
  bodyText:i?'作者另问指标的研究对象是否相同、时间能否对齐，背景如何保留。课堂可先查样本与时点，不能直接得到证。':'本段讨论共同术语、调查与专家意见。定义趋同仍需另问是否存在数据关联。',
  contrast:'书中讨论抽象、具体与观察方法。此处只比较问题，不对研究手段或临床检查作笼统评价。',
  bids:'AR6AJZ2F BRVAVZ6V BRPG2XSC '+(i?'BRZWKWKT BRUJLBLY BRX2J3PX BRTXWN6V BRXPH4UR BRWURH88':'ARWXTQT9 BR2RRW6F BRXYZU62'),
  teachers:[original('methods',4),original('R38',1)],links:[reading('另读研究象与假说',53,{tab:1})],
  quiz:['规范用词、找相关、解释当前能合成一个问题吗？',['能','要分别核查'],1,'三问所需材料不同。']}
}
export const observationTime=workshop(60,{sample:0,report:0,observe:0,question:0,labels:0,method:0},
 'PAR4VHSQU PBRVAVZ6V PBR8WHFX6 PBRX2J3PX PBRTXWN6V PBRWURH88',[['双时间线',timeline],['同材料三问',problems],['两类研究',research]])
