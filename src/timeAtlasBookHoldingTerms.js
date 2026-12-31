import {body,figure,row,line,text,compare} from './timeAtlasStudyKit.js'
import {mint,blue,gold,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {receivingNames,receivingCard} from './timeAtlasBookReceiving.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const topics=['摄纳','封藏','称谓']
const names=[...receivingNames,'丹田 · 另名','丹田 · 范围']
const similes=[
 ['形','谷地凹入','从形状去想容纳。','只见外形，还没有给出藏精的专门理由。',['PBR6TAQ72','BR7QJ7AP']],
 ['性','水向低处','从趋下借说纳入。','只说向下，没有交代怎样持守。',['PBR6TAQ72','BRB4RZAJ']],
 ['环境','冬日收藏','这可提示收敛，仍需说明纳的对象。','从冬藏借说守藏的一面。',['PBR6TAQ72','BR6Y68X5']]
]
const times=['只记一个表现','补入一段时间','只剩久字']
const prompts=['只写喘，没记何时发生。','在两个课堂时段都记下同一个词。','留了久字，没有起止或两次记录。']
const roles=['穴名','别名称呼','宽泛区域']
function wordCard(i){
 const kind=i<4?0:i-3
 const option=j=>[roles[j],j===kind?['只读名单中的名称，没有定位资料。','此条按另一名称来读，并非由称谓判断一个固定位置。','这一用法在说一个范围，没有指定某个点。'][j]:'要按本卡把这个名称放在什么地方来分。']
 const story=i<4?'旧课的四个名称中列有这一项。':i===4?'一条名称记录把丹田列在气海的另一称呼栏。':'一段讨论用丹田泛指一带，没有单独标出位置。'
 return {controls:row('选词卡','card',names.map(receivingCard),i,2),
   diagram:()=>compare('本卡 · '+(i<4?names[i]:'丹田'),story,'空间资料','本题没有提供经核对的坐标。'),
   first:ask('本卡的词放在哪一栏？',i,option(kind),option((kind+1)%3),option((kind+2)%3)),
   source:[i<4?['PBRMMZXSF','BRJ8W3YP']:i===4?['PBRMMZXSF','BRWYUJK9']:'PBRMMZXSF'],
   rows:['Q25.0 另读肺肾分工','F17.2 藏与纳的说法'],
   link:i<4?reading('旧课同一名称',48,{tab:3,source:i}):reading('切回名称与职能',107,{tab:1,kind:1})}
}
function analogy(j,k){
 const [label,word,receive,keep,ref]=similes[k]||['收起','汇聚比方已撤','','',['PBR6TAQ72','BRNWGX7E']],ok=j?k===2:k!==2,object=j?'精':'肺气'
 const hint=j?keep:receive
 const support=['可作比拟',ok?hint:'这组线索还没有给出所问的特征。']
 const unknown=['条件尚缺',ok?'只在限定的一面可以借用。':hint]
 return {controls:row('换一种材料','angle',[...similes.map(t=>t[0]),'撤掉'],k,4),
   diagram:done=>k===3?compare('借喻','没有保留。','职分记录',j?'只给藏精这一项。':'只给摄纳肺气这一项。'):figure('借'+word+'来问'+topics[j]+object,111,
     line(112,42,208,42,done&&!ok?ink:blue,2,'stroke-dasharray="4 5"')+
     tag(60,42,word,mint,104)+tag(260,42,topics[j]+object,gold,106)+
     text(160,88,done?ok?'限于借喻':'两端仍缺联系':'核对中间的相似点',blue,13),[[160,42,'rotate',0,'换'+label,null,66]]),
   first:k===3?ask('不借形容，还能读到什么？',j,['保留职分','纳和藏各有自己的对象，职分说明没有随比方撤去。'],['丢掉对象','对象已经在职分栏交代。'],['当成坐标','职分没有提供坐标。']):ask('只凭所选的这一点，能说到哪？',j+k,ok?support:unknown,ok?unknown:support,['画出通路','相似特征不能提供空间资料。']),
   source:[ref],rows:j?['F15.0 冬与藏精','jing.9 肾精和肾气']:['F17.1 一种由来解释','F09.2 呼吸里的分工','F17.0 纳的对象'],
   link:reading('核对动词和对象',107,{tab:0,verb:j,obj:j,frame:j?2:0}),scene:body(4)}
}
function problem({job:j,angle:k,card:i,caseNo:t}){
 const panel=j===2?wordCard(i):analogy(j,k)
 const enough=t===1
 const yes=['可比两次',enough?'可比较先后两条记录，不能据此定因。':'没有两次明确的时间。']
 const no=['还要补时段',enough?'已给两次登记。':'单条用语没有提供可比较的两个时点。']
 return {focus:'肾 · '+topics[j],subject:topics[j],questions:[panel.first,ask('时间卡支持哪一步？',t+1,
    enough?yes:no,enough?no:yes,['锁定原因','时间信息本身不能判定所说的原因。'])],
   controls:row('固定所问','job',topics,j)+panel.controls+row('独立时间卡','caseNo',times,t),
   diagram:done=>panel.diagram(done)+compare('时间卡',prompts[t],'另问','可否比较两次登记？'),
   instruction:'区分所取的特点、借用的范围和所说的职分。时间卡为虚构记录，只查是否给出时间条件。',
   before:'称谓题收起人体参照。形、性、环境只用作课堂比拟，不能据此作定位或练习。',
   after:'名称、形态与时段各回答一问。即使两次都有记录，也不据此判断个人情况。',
   scene:panel.scene,sources:[...panel.source,['PBRPQRRWL','BRHZVFZL']],witnesses:panel.rows,
   links:[panel.link,reading('另看肺与肾的配合',48,{tab:0,breath:3})],
   quiz:['知道区域还有另一名称，就能补出坐标吗？',['能','不能','按字数推算'],1,'名称和位置需要分开查。']}
}
export const holdingTerms=evidenceLesson(161,{job:0,angle:0,card:0,caseNo:0},problem,(s,k,n)=>{
 if(k==='nextPair'){s.job=(s.job+1)%3;s.caseNo=(s.caseNo+1)%3;return}
 if(k==='rotate'){s.angle=(s.angle+1)%4;return 'first'}
 if(!['job','angle','card','caseNo'].includes(k))return false
 s[k]=n
 return k==='caseNo'?'second':'first'
},'脏腑合看',[
 '传统分工和解释线索分列，时间卡由观络编写。',
 '名称给出词义范围，形态只借一面。',
 '提问的是哪一职分，所借特点就要与它对应。',
 '未给定位材料不标点，未给时段不补先后。'
])
