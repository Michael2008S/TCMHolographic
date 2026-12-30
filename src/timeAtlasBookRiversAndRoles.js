import {figure,text,line,compare} from './timeAtlasStudyKit.js'
import {ledger} from './timeAtlasSeminarInquiry.js'
import {duets,samples} from './timeAtlasBookOrders.js'
import {mint,blue,ink,gold,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const topics=['外合经水','经脉循行','井与泉','省称','取名角度']
const captions=['看部位','借功用','两面合参']
const byKind=['用手上的隆起解释这个名称。','从水的汇聚讲名字里的泉。','名称同时借部位和传统解释。']
const titleOf=p=>p.name+(p.alias?'（候选）':'')
function phases(r,j,i){
 const p=r.points[j]
 const format=(a,b)=>a+' · '+b
 const scope=r.yin?'阴经':'阳经'
 return question('cell'+p.code,'依次读整经和这一列的配行，哪组合适？',i+2*j,
   [format(r.element,p.phase),'先查整经的归类，再按'+scope+'的'+p.role+'列核对。'],
   [format(r.element,r.points[(j+1)%5].phase),'整经没变，列却挪了一格。'],
   [format(r.points.find(q=>q.phase!==r.element&&q.phase!==p.phase).phase,p.phase),'后一项对了，前一项要回到经本身。'])
}

function measure(s,c,r){
 const {topic:t,channel:i,given:g}=s
 const water=!t,what=water?'外合':'循行'
 const label=j=>water?c.shuRows[j].river:c.channels[c.shuRows[j].id].direction
 const clue=water?(g?'有本经的外合记录':'只看见水字'):(g?'另给图谱方向':'方向签收起')
 const why=water?'古水名随整经核对，不能从单穴名称猜。':'须查本经图谱，五输的表头不能代替走向。'
 const need=water?'外合待查':'方向待查'
 return {title:what,line:clue,reveal:g?label(i):need,
   ask:question(what+i+g,'依这张签，哪项可以登记？',i+g+t,
     [g?label(i):need,why],
     g?[label(i^1),'这是表里另一经的记录。']:[water?'字面可补':'照抄列序',why],
     [g?need:'照搬穴名',g?'另有相应材料，可以查回。':'名称和所问的记录是两件事。']),
   sources:water?[c.network.main[i].startsWith('足')?'PBR5VNDTE':'PBR5LP56V']:['PBRG945CT','PBRLV4RB8'],
   link:reading('同一格 · '+what,19,{tab:water?2:0,channel:i,shu:s.shu,side:s.side})}
}
function separate({topic:t,pair:k,mode:m,side},c){
 const name=code=>c.markedPoint(code,side,'另例').mark.name
 if(t===4){
   const example=[0,1,samples[2].length-1][m],code=samples[m][example]
   return {title:name(code)+'的另例',line:byKind[m],reveal:captions[m],
     ask:question('naming'+m,'这次按什么思路解释名称？',m+2,
       [captions[m],byKind[m]],[captions[(m+1)%3],'再看这里提到的是位置还是作用。'],['经水外合','这里没有列河流。']),
     sources:[['PBR5U8KUD','PBRA68P2G','PBRN38TAQ'][m]],link:reading('另看这条命名示例',37,{tab:2,kind:m,example,side})}
 }
 if(t===3){
   const [abbr,a,b]=duets[k]
   return {title:'另签 · '+abbr,line:'只给省称，不借上表',reveal:name(a)+'、'+name(b)+'待辨',
     ask:question('short'+k,'只凭省称可定哪一处？',k,
       ['并留候选','两处都可能被这样简称，还要核对列和部位。'],[name(a),'不能把上面选中的一格当作这张签的证据。'],[name(b),'另一处也可这样写。']),
     sources:['PBRG945CT'],link:reading('补条件辨名',122,{tab:0,duet:k,mask:0,side})}
 }
 const [,a,b]=duets[k?2:4]
 return {title:'名称另例',line:name(a)+'、'+name(b),reveal:k?'只有后者入井列':'只谈上下的形象',
   ask:question('names'+k,k?'两处都有泉，能怎样归列？':'借这两个名称作上下比较，能说明什么？',k+1,
     [k?'只后者为井':'借名说上下',k?'另查肾经五输，井列可见涌泉。水泉不在这一列。':'上下的名称对照不是一条路线。'],
     [k?'都在井列':'肩井在井列','穴名带井或泉字，仍要在实际的表列中核对。'],['可定循行','穴名不能决定整经方向。']),
   sources:k?['PBRA68P2G','PBRN38TAQ']:['PAREXCPGA','PBR8N67R6'],link:reading('单看两个名称',37,{tab:3,duet:k?2:4,member:1,side})}
}
function strips(r,j,done){
 const pins=r.points.map((p,k)=>[36+k*62,31,'shu',k,p.role,k===j,54])
 const aria=r.points.map(p=>p.role+'列'+p.name+(done?'配'+p.phase:'')).join('，')
 return figure(aria,119,line(14,58,306,58,ink)+r.points.map((p,k)=>{
   const x=36+k*62,tone=k===j?gold:mint
   return text(x,77,p.name+(p.alias?'*':''),tone,13)+text(x,103,done?p.phase:p.image,done?tone:blue,13)
 }).join(''),pins)
}
function problem(s,c){
 const {channel:i,shu:j,side,topic:t,mode:m,atlas}=s
 const r=c.shuRows[i],p=r.points[j],label=c.short[i],name=titleOf(p)
 const extra=t<=1?measure(s,c,r):separate(s,c)
 const mark=atlas&&t!==3?c.markedPoint(p.code,side,p.alias?'全表候选':'选中格'):null
 const fish=p.code==='LU10',pointOnly=mark?{...mark,excerpt:'point',legend:p.alias?'上表候选点 · 仍待复核':'只标上表选中格，不照字面补线'}:undefined
 const hasShort=r.points.some(q=>q.alias)
 return {focus:label+' · '+p.role+'列 · '+topics[t],subject:'从五输换读经水',
   controls:options(s,['channel','锁列换经',c.short,4],['side','参照侧别',c.network.sideLabels,2],
     ['topic','保留上表，另问',topics,3],...(t<2?[['given','这一栏的材料',['收起','列出']]]:
        t===4?[['mode','换取名例',['第一例','第二例','第三例']]]:
        [['pair','换名称',t===2?['井泉上下','两处泉名']:duets.slice(0,2).map(q=>q[0])]]),
     ...(t!==3?[['atlas','上表点位',['只看表','核对后参照']]]:[])),
   diagram:done=>strips(r,j,done)+
     compare('上表锁定 · '+(r.yin?'阴经':'阳经'),name+' '+p.code,'图谱',t===3?'省称不落点':atlas?c.network.sideLabels[side]:'已收起')+
     ledger([['五输',done?'本经配'+r.element+'，此列配'+p.phase:'按表头从左至右读',hasShort?'* 为表内候选，待复核':'不表示操作顺序'],
       [extra.title,extra.line,done?extra.reveal:'只按这张签作答']]),
   questions:[phases(r,j,i),extra.ask],
   before:'点五输表头换列。经和列各有归类，下面另核经水、方向或名称。侧别只指身体一侧。',
   instruction:'先留同一列比较两条经，再留同一格切换下方的问法。读序、走向、名称各有自己的依据。',
   after:'五输从井到合是读表次序。井、泉等字在穴名中另有用法。经水按整经核对，不能从所选穴的字面得出。',
   scene:pointOnly,sources:[['W12','BRDN85XR'],'PBRREVV5G','PBRDN85XR',...extra.sources],
   witnesses:['Q08.0 五输读序',r.yin?'Q08.1 阴经表头':'Q08.2 阳经表头',
     ...(fish?['Q08.3 荥列','R26.0 肺经配行','R26.1 阴经荥列','Q16.1 鱼际在表中']:[]),
     ...(!r.yin&&j===1?['R26.2 阳经荥列']:[]),...(t===4&&!m?['Q16.0 鱼际得名']:[])],
   links:[reading('本列 · 再换一经',133,{channel:i,shu:j,side}),extra.link,
     reading('同穴三序',37,{tab:0,channel:i,shu:j,side})],
   quiz:['只改人体左侧为右侧，同一经同一列要重算配行吗？',['整经要改','穴位要改','两项都保留'],2,'这张表按经和五输角色归类，改侧别并不换表。']
 }
}
export const riversAndRoles=caseLesson(198,{channel:0,shu:1,side:0,atlas:1,topic:0,given:1,pair:0,mode:0},problem,
 s=>({channel:(s.channel+1)%12,shu:(s.shu+1)%5,topic:(s.topic+1)%topics.length,given:1,pair:0,mode:0}),'形神经脉',[
 '经与穴的配行、经水和借景命名按传统表述分别设问。','表头、图谱与名称解释独立登记。',
 '只换侧别，配行保持。只换经，前一列保留，按新行另读。','方向不明不画线。仅有省称先列候选，不把表中一点认作唯一所指。'
],(s,k,n)=>k==='topic'?{topic:n,given:1,pair:0,mode:0}:undefined)
