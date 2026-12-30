import {figure,compare,text,line} from './timeAtlasStudyKit.js'
import {areas,observations} from './timeAtlasBookProductLoops.js'
import {tag,arrow,ledger,sources,on} from './timeAtlasSeminarInquiry.js'
import {blue,mint,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const topics=['先分名称','痰的记录','瘀的记录','脏职借义']
const headings=['分说两类停聚，以稠和稀作比较','饮再分说，痰饮与其他分名并列','单独一个痰饮，未附说明']
const names=['合用两名','饮的分名','范围待查']
const modes=['收起','看见','听闻','触察','明记未见']
const edges=['形成','后续','反馈']
const dates=['两签无日期','甲早乙晚','复制说明','乙早甲晚']
const kinds=['借外界变化细分','从疏泄和水行说','借清明与阻碍作比','此处只讲运化一面','另从根本处说起']
function term(i){
 const choice=n=>[names[n],['这一处把痰和饮放在一起谈。','这里只指饮中的一类，另有悬饮、支饮、溢饮等说法。','孤立的名称不能决定是哪层用法。'][n]]
 return question('name'+i,'痰饮在这里用在哪一层？',i+1,choice(i),choice((i+1)%3),choice((i+2)%3))
}
function observed({topic:j,seen:k,effect:e}){
 const positive=k>0&&k<4
 const first=positive?(e?'两说分列':'有观察'):e?(k===4?'未见也另记':'仅有解释'):k===4?'明确未见':'无观察记录'
 return question('seen'+j+k+e,'上栏保留什么？',e+j+k,
   [first,(positive?'这次有'+modes[k]+'材料。':k===4?'未见是一条有内容的记录。':'收起不表示已知没有。')+'按特点命名与观察到什么须分列。'],
   ['已见实体','记录的是题签所说的范围，功能用词不能补成一个可见物。'],
   [k===4?'当作漏记':'可以定因','保留记录原意，仍须另查怎样形成。'])
}
function readingSlip({topic:j,seen:k,effect:e,organ:i,sense}){
 if(!j)return compare('名称签','痰饮','所在语境',headings[sense])
 if(j===3)return compare('从原课取一栏',areas[i],'此处的说法',kinds[i])
 const notes=j===1?['','记录可见的痰样物','听到有痰声的描述','只记可触及的形状','记录写明未见该物']:
   ['','另有'+observations[3][0]+'记录','听取局部痛感的陈述','只记录触及的形状','记录者没有见到所述颜色']
 return ledger([['材料',k?notes[k]:'没有列出',k===2?'保留转述层':'',!!k],
   ['解释',e?j===1?'按阻碍的特点来命名':'用运行受阻解释这组描述':'说明签收起',null,!!e]])
}
function signs({topic:j,edge:k,mask:m,dates:d}){
 const yes=on(m,k),valid=j!==2||k!==2
 const both=yes&&valid
 const choice=!both?'关系待查':d===1?'甲先乙后':d===3?'乙先甲后':'只有解释'
 const reason=!both?'本题没有这一条的解释，时间也不能替代它。':d===1||d===3?'两张签可以按时点排，但仍不能确认因果。':'保留解释，补日期才能排先后。重抄一份也不能补日期。'
 return question('edge'+j+k+both+d,'先核所选边的解释，再查两签，能读到哪一步？',k+d,
   [choice,reason],[both?(d===1?'乙先甲后':'甲先乙后'):'只有解释','点亮解释也不等于取得独立时间记录。'],
   ['病程已证实','题板不记录个人病程。'])
}
function graphic({topic:j,edge:k,dates:d,mask:m}){
 const stasis=j===2
 const labels=stasis?['形成条件','瘀血','可能继发']:['水液停聚','痰','运行受阻']
 const links=[[110,48,207,48],[258,70,217,102],[103,102,61,70]]
 const art=links.map(([x,y,X,Y],i)=>{
   const tone=k===i?gold:mint
   return on(m,i)&&!(i===2&&stasis)?arrow(x,y,X,Y,tone):line(x,y,X,Y,ink,1.5,'stroke-dasharray="2 5"')
 }).join('')
 const pair=d===1||d===3
 const chronology=pair?arrow(d===1?84:236,176,d===1?236:84,176,blue):
   text(160,176,'先后待查',blue,13)
 return figure('所选'+edges[k]+'。虚线为待核解释。另有两张时间签 · '+dates[d],202,
   text(160,12,'说明关系 · '+edges[k],blue,12)+art+
   tag(58,48,labels[0],mint,96)+tag(262,48,labels[1],mint,96)+tag(160,119,labels[2],mint,104)+
   line(10,151,310,151,ink)+text(47,176,'甲签',blue)+text(273,176,'乙签',blue)+chronology)
}

function problem(s){
 const {topic:j,sense:i,seen:k,effect:e,edge:h,mask:m,organ:o,dates:d}=s
 const termRows=['Q09.1 比较范围',i===1?'fluids.1 液的性状':'fluids.0 津的性状']
 const view=j===3?question('role'+o,'换成这一脏，当前附说在讲哪一面？',o,
   [o<3?'变化的解释':'另说根本','肺、肝、心的几种解释与脾肾一面分读。'],
   [o<3?'只讲根本':'已有变化段','要看这个分支在原课中有没有另列。'],['身体坐标','名称不能定位。']):j?observed(s):term(i)
 const proofs=!j?termRows:j===3?['Q11.0 四诊分读']:['Q11.5 合参',...(j===2?['Q09.0 两种情形']:[]),...(k===3?['Q11.4 触察']:[])]
 return {focus:topics[j]+' · '+edges[h],subject:'从命名到可能的后续',
   controls:options(s,['topic','换上栏',topics,2],...(!j?[['sense','换语境',['合看','另分','只留名']]]:
     j===3?[['organ','原课脏职',areas,5]]:[['seen','材料种类',modes],['effect','命名说明',['收起','列出']]]),
     ['edge','选环上一边',edges],['dates','两张独立登记的日期',dates,2])+
     sources('各边的解释材料',m,j===2?edges.slice(0,2):edges),
   diagram:()=>readingSlip(s)+graphic(s),
   questions:[view,signs(s)],before:'上栏只查命名和见闻。环图另取概念作例。实箭头读解释，虚线表示待核，底栏只排时间。',
   instruction:'先看上栏写了什么。再选下方的一条边，先查这条解释在不在，再看甲乙两张纸能否排序。',
   after:'解释环可以在没有日期时保留。痰的一种说法把阻碍和停聚回连，换读瘀血时本例只给形成与后续，不照搬反馈。',
   witnesses:proofs,
   sources:['PBRRDQERK','PBR3Y443G',...(!j?[['PBRKPLH4T','BR5EPFC9']]:j===1?[['PBR5QBCVQ','BRUKN54V'],'PBRD4YCHJ',...(e?['PBR7H99F8']:[])]:
      j===2?['PBRZ97TB9','PBRE2GLBG',...(k?['PBRD5F3X4']:[])]:['PBR37MZLP','PBR5JDYAL'])],
   links:[j===2?reading('瘀的材料另核',88,{tab:0,look:[0,3,0,1,3][k],forward:Number(h===1)}):
     reading('原课 · 反馈要另给',88,{tab:1,next:Number(h!==0),loop:Number(on(m,2)&&h===2),sight:k===3?2:3}),
     !j?reading('另比痰饮和水液',57,{tab:2,comparison:1}):j===3?reading('从根本到表现',88,{tab:2,part:o}):
       j===1?reading('形态和效应分开',57,{tab:1,sense:k===4?0:k,effect:e}):reading('再问形成条件',57,{tab:0})],
   quiz:['把反馈说明转抄两份，就能排出三次观察吗？',['能','另需独立记录','随图转一圈'],1,'概念的反馈关系不能换算成实际发生的次数。']
 }
}
const base=topic=>({topic,seen:1,effect:1,sense:0,organ:0,edge:0,mask:7,dates:0})
export const productEvidence=caseLesson(202,base(0),problem,
 s=>base((s.topic+1)%topics.length),'四诊辨机',[
 '本例是传统命名和关系的读法。甲乙两签为独立的课堂示例。','可见、转述、触察和解释分开保留。','要排先后先找日期。要理解一条解释，先找这一边的材料。','撤去材料不自动推定相反，也不把功能词画成可见物。'
],(s,k,n)=>k==='topic'?base(n):undefined)
