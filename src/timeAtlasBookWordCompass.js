import {row,figure,line,text,compare} from './timeAtlasStudyKit.js'
import {readingPaths,readingKinds,studyIntent} from './timeAtlasReadingPaths.js'
import {gold,mint,ink,blue,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const teachers=['qi.3 运动方式','spirit.1 形神用语','R23.0 上下配合','R15.1 单次与平素','methods.4 记录和解释',
 'R38.0 并列和次序','R23.1 借水火','R19.0 分清所问','R28.0 分期需要的条件']
const material=[['PARAZBFGC','AREZZMC5'],['PARWLGQXQ','BR9HNGDL'],'PAR27GGJW',['C04','BRT7VFGK'],'PBRQ4G3E4','PARF2FGES',['PAR27GGJW','ARF8KMRP'],'PAR72577Z','PAR7YZ3EZ']
const requests=[
 ['已有讲解','这个词已有一处教师入口。又找到一张相似的卡。','保留并另列','原有讲解和候选卡可以同时存在。','直接替换','字面相同仍要核对语境。'],
 ['多条同名','有两张同名的卡，没有说明选哪张。','给出候选','需知道所查的重点。也可以用准确的研读编号。','只读第一张','排列在前面未必就是所问。'],
 ['未载资料','需要的选读只在本机资料里，这次没有载入。','先读内置课','另给出载入提示，不代写选读内容。','补出卡片','不能照标题猜测缺少的材料。']
]
function problem({term:i,intent:k,shown,request:r}){
 const word=readingPaths[i].words[0],route=studyIntent(i,k)
 const [label,cue,ok,why,bad,hint]=requests[r]
 const option=t=>[readingKinds[t],['概念课用来厘清所指。','观察题关心给出了哪些现象或记录。','取义要说明借用的相似之处。','这里要找的是一道题的指定位置。'][t]]
 const first=shown?
   ask('只看第一签所问，先找哪类入口？',i+k,option(k),option((k+1)%4),option((k+3)%4)):
   ask('只剩一个主题词，可以定位到哪一步？',i,['先问目的','一个词能通往几种问题。'],['直接定位','没有给定题目。'],['只有总题','总题可以先读，还有其他用法。'])
 const second=ask('按第二签，怎样处理检索结果？',r+i,[ok,why],[bad,hint],['合写一条结论','目录负责指路，没有合并不同说法的依据。'])
 const witness=i===1&&k===2?'spirit.0 方法借喻':teachers[i]
 const prompt=shown?route.prompt:'所问已收起。没有补充上下文。'
 return {focus:word+' · 找课',subject:'查读分路',questions:[first,second],
   controls:row('第一签 · 目录用词','term',readingPaths.map(t=>t.words[0]),i,3)+
     row('题面','shown',['只留主题','附上所问'],shown,2)+
     (shown?row('换个提问','intent',['甲','乙','丙','丁'],k,4):'')+
     row('第二签 · 模拟检索情况','request',requests.map(a=>a[0]),r,3),
   diagram:done=>{
     const mark=done&&shown
     let art=tag(58,98,word,gold,100)
     readingKinds.forEach((name,j)=>{
       const tone=!mark?blue:k===j?gold:ink,y=23+j*50
       art+=line(108,98,171,y,tone,k===j&&mark?3:1.4)+tag(240,y,name,tone,132)
     })
     const note=mark?'入口 · V5.'+route.version+' '+route.label:'先分清所问，核对后可进课'
     art+=text(160,218,note,mint,13)
     return figure(word+'。四种入口。'+note,236,art)+compare('第一签 · '+word,prompt,'第二签 · '+label,cue)
   },
   before:'两签独立。第二签是课堂设定，不代表这台设备实际载入了什么。',
   instruction:'先看所问。查含义、核记录、讨论借义、回到某一道题，起点可以是同一个词。实际检索请进入教师的查书目录。',
   after:'沿目录打开一题时，先给出题面。可以回到来处再核原先选中的行。换题对照另列，不作本题的直接依据。',
   sources:[material[i]],witnesses:[witness],
   links:[...(shown?[reading('进入'+readingKinds[k]+' · '+route.label,route.version,route.selection)]:[]),
     reading('再问推理依据',185,{topic:i===2||i===6?1:0,supply:r===1?1:0})],
   quiz:['两张同名卡的题目不同，应怎样辨认？',['只看次序','核对提问','合成一张'],1,'先核所问与材料范围。']}
}
export const wordCompass=evidenceLesson(186,{term:0,intent:0,shown:1,request:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.intent=(s.intent+1)%4;s.request=(s.request+1)%3;s.shown=1;return}
 if(!['term','intent','shown','request'].includes(k))return false
 s[k]=n
 if(k==='request')return 'second'
 if(k!=='term')return 'first'
},'图式查读',[
 '这些提问是观络设计的导航练习。',
 '分路仅表示问题的方向，按编号查的是同一张卡。',
 '概念、观察、取义和题内定位各有不同的阅读目标。',
 '没有上下文就保留候选。研读包未载入时不提供本机卡片。'
])
