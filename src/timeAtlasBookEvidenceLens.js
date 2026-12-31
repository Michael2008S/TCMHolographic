import {figure,line} from './timeAtlasStudyKit.js'
import {studyMargins} from './timeAtlasReadingEvidence.js'
import {tag,ledger,on,sources} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,options,question} from './timeAtlasSeminarCase.js'

const topics=['肝与肺','心与肾','证的跨度','五输','读图依据']
const sheets=[
 [['肝藏','贮存与调配','贮调','肺助',['PBR2RF4RE','BRWCYHBQ']],['肺助','与心协作','协助','贮调',['PBRC633AE','BR2NN8BU']]],
 [['心肾','图上心高肾低','上下位置','实际流量','PARWBYMYH'],['水火','取中画作比','比拟','实测','PARFCW24F']],
 [['证','题签限定一个阶段','阶段','全程',['C04','BRJTEVVX']],['合参','同时核对多种观察','多路','单次','PBRCXUXAP']],
 [['井到合','同看表头的先后','读序','走向','PBRDN85XR'],['经内归类','一经内的五个位置','各列','整经','PBRREVV5G']],
 [['观察与推想','先辨认所问对象的特点','方法','发生年代',['PBRT9CU3L','BRG2ZFET']],['图与数','核对用的是图形还是计数','材料类别','多一例',['PARBS9RVS','ARLQR6ML']]]
]
const idOf=item=>Array.isArray(item)?item[1]:item.slice(1)
const names=['甲','乙']
function evidence({topic:t,mask:m,copy:k,edge:i}){
 const [a,b]=sheets[t]
 const separate=[on(m,0),on(m,1)&&!k]
 const named=[a,k?a:b]
 const textOf=j=>!on(m,j)?'本签缺席':j&&k?'复述甲的说法':named[j][1]
 const direct=[a,b].filter((_,j)=>separate[j]).map(x=>x[4])
 const key=i&&k?0:i
 const repeat=k&&i===1&&on(m,1)
 const yes=on(m,i)&&separate[key]
 const detail=!on(m,i)?'内容未给，另查这张签':repeat?yes?'复述甲，同一份只算一次':'转述还在，甲原件未见':'按这一份原件查'
 return {named,textOf,direct,locator:{record:yes?idOf(named[i][4]):null,direct:direct.map(idOf),repeat,label:names[i]+'签',detail}}
}
function task({topic:t,mask:m,copy:k},data){
 const [a]=sheets[t],present=on(m,0)
 const n=data.direct.length,why='本题数可回查的原件。转述不重复计数，未列的原件暂不算。'
 const entry=j=>[j+'份',why]
 return [question('read'+t+Number(present),'只看甲的原件，能直接核对哪一项？',t+Number(present),
   [present?a[2]:'甲件待补',present?'只核甲签写明的范围。':'即使另处出现相近的话，甲原件仍缺席。'],
   [a[3],'换一层问题，还要重新检查所据。'],[present?'甲件待补':a[2],'先看这一张签的原件在不在。']),
   question('count'+m+(on(m,1)?k:0),'可回查的独立原件有几份？',m+n,[n+'份',why],
     entry((n+1)%3),entry((n+2)%3))]
}
function board(s,data,done){
 const {edge:i,mask:m,margin:j,show:h}=s
 const {named,textOf,locator}=data
 const margin=studyMargins[j],pins=[]
 let art=''
 for(const [k,name]of names.entries()){
   const y=35+63*k,tone=k===i?gold:mint
   pins.push([65,y,'edge',k,name+' · '+named[k][0],i===k,120,tone])
   art+=line(127,y,154,y,tone,k===i?3:1.5,on(m,k)?'':'stroke-dasharray="4 3"')+
     tag(233,y,textOf(k),on(m,k)?tone:blue,155,13)
 }
 return figure('选中'+names[i]+'签。甲，'+textOf(0)+'。乙，'+textOf(1)+'。',134,art,pins)+
   ledger([['正看',locator.label,locator.detail,!!locator.record],
     h?[margin.shared?'共用':'扩读',margin.label+' · '+margin.use,margin.limit]:null,
     done?['可查',data.direct.length+'份原件','打开材料回看选中的关系。']:null])
}
function problem(s){
 const {edge:i,topic:t,margin:j,show:h,copy:k,mask:m}=s
 const data=evidence(s),margin=studyMargins[j]
 const anchors=[reading('核对血的分工',194,{job:i&&!k?3:1}),reading('两种关系',157,{pair:0}),
   reading('核对阶段',203,{scope:1,reason:1}),reading('看读序与列',198,{topic:0,atlas:0}),
   reading('另查问法',205,{talk:3})]
 const groups=[['blood.1 贮调','blood.3 协助'],['R23.0 位置','R23.1 另一种解释',...(k?['R23.2 同气另说']:[])],
   ['Q11.0 观察','Q11.5 合参'],['Q08.0 读表'],['R32.0 先有记录','R32.3 范围']]
 return {focus:topics[t]+' · '+names[i]+'签',subject:'原件、转述与旁读',
   controls:options(s,['topic','分别核对这一组',topics],['copy','乙的来路',['独立一份','转述甲']],
     ['show','另看一张',['收起旁读','并列查看']],...(h?[['margin','换扩读例，看范围',studyMargins.map(x=>x.label),4]]:[]))+
     sources('题内两张签',m,['甲','乙']),
   diagram:done=>board(s,data,done),questions:task(s,data),
   before:'点击图中的甲乙两处，金线指向正在查读的关系。题签是练习设定，只按可直接回查的原件计数。',
   instruction:'先查甲，再分清乙是另外一份，还是把甲的说法又说一遍。扩读和换题不参加本题的计数。',
   after:'点两条线可分别回查。重复说同一件事不增加独立材料。有些卡只共用一段，其他内容仍由各自的问题限定。',
   locator:data.locator,sources:[...data.direct,'PAR6PJ288'],witnesses:[...groups[t],...(m===0?['R33.2 拿掉材料']:[])],
   links:[anchors[t],...(h?[reading('回看扩读所关联的课',margin.version,margin.shared?{supply:j===14?5:6}:{})]:[]),
     reading('从行内回看',219,{caseNo:[i&&!k?3:2,0,9,8,1][t]})],
   quiz:['同一段材料被两张卡用到。单看这一段，独立材料有几份？',['两份','一份','按解释条数'],1,'按各自的来路核查，不能按卡片数累加。']
 }
}
export const evidenceLens=caseLesson(220,{topic:0,edge:0,mask:3,copy:0,show:0,margin:0},problem,
 s=>({topic:(s.topic+1)%5,copy:1-s.copy,edge:0,mask:3,margin:(s.margin+1)%studyMargins.length}),'教师复盘',[
 '课堂示例只核查材料身份。两份原件是否互相支持，还要另问。','计数看能核到的原件。另提的观点或说明只作读法提示。',
 '按本题实际使用的部分回看，不将整张选读卡纳入。','缺少原件就说明缺口。即使同一主题，也不能拿另题的说法补入。'
])

// Reuse the original sheets and grading rules in the optional discussion.
export function readSheets(s){
 const data=evidence(s)
 return {direct:data.direct,locator:data.locator,questions:task(s,data),art:done=>board(s,data,done)}
}
