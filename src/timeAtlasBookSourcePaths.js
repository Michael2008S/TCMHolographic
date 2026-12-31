import {body,figure,row,compare,text,line,circle} from './timeAtlasStudyKit.js'
import {duties} from './timeAtlasStudyDuties.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {tag} from './timeAtlasSeminarInquiry.js'
import {positions} from './timeAtlasSeminarPractice.js'
import {evidenceLesson,judge} from './timeAtlasSeminarEvidence.js'

const examples=[
 {id:'F01',title:'肝的疏泄',action:'调畅',entry:'从职分入手，讨论气机的条畅。',extra:['旧词用法','疏通','另查这两个字用于土地时的意思。对象已经改变。'],
   images:[['枝条','舒展','只借枝条伸展开的一面。'],['风','行走','从风取流动。'],['雷','突发','这里借雷声的发动之势。'],['火','上腾','从火焰取向上的动势。']]},
 {id:'F10',title:'肺的宣发',action:'外布',entry:'从职分入手，讨论向外布散。',extra:['另一职分','下行','从肃降一面反看宣发的方向。'],
   images:[['云气','上浮','只取云气向上散开这一面。']]}
]
function problem({caseNo:k,edge,record,image}){
 const item=examples[k],{organ,role}=duties.find(d=>d.id===item.id)
 const simile=item.images[image-1],copy=record===1
 const paths=[['职分卡',item.action,item.entry],
   copy?['复述甲',item.action,'将甲卡换句话复述。两条线共用开头那份材料。']:item.extra,
   simile||['待查卡','未归类','手里只有一个名称，特点和出处均待查。先放在图外。']]
 const [a]=positions(k*2+record),[,b]=positions(k*5+image)
 const q1=judge('甲、乙两卡有几条不同来路？',a,[
   ['一条',copy?'乙只是甲的改写，两张卡的来路相同。':'乙能单独回查，不能并入甲。'],
   ['两条',copy?'复述增加了字数，没有新增来路。':'甲、乙各有来路。两条来路也不等于两份独立观察。'],
   ['无法分辨','乙是否复述甲，题内已有交代。']],copy?0:1)
 const q2=judge('丙能怎样参与这次讨论？',b,[
   ['另作比喻',simile?'这里只比较「'+simile[1]+'」这一点，职分仍根据甲来读。':'还没找到可供比较的特点。'],
   ['独证职分','相似的一面不能代替关于职分的说明。'],
   ['暂放图外',simile?'已指定相似之处，可以标为比拟。':'未知材料先不连线，甲不受影响。']],simile?0:2)
 const witnesses=k?['F10.0 宣与肃的方向','F10.1 云雨取象']:['F01.0 疏泄所指','F01.1 谁在疏通','F01.2 木的伸展']
 if(!k&&image>1)witnesses.push('R09.1 春风的取义')
 if(!simile)witnesses.push('R32.3 材料有多大范围')
 return {focus:item.title+' · 看来路',subject:item.title,questions:[q1,q2],scene:body(organ),
   controls:row('换职分','caseNo',examples.map(e=>e.title),k,2)+row('乙卡','record',[item.extra[0],'改写甲卡'],record,2)+
     row('丙卡','image',['待查',...item.images.map(t=>t[0])],image,k?2:3),
   diagram:done=>{
     let art=text(49,13,'材料',gold)+text(158,13,'取哪一点',gold)+text(268,13,'职分',gold)
     const pins=[]
     for(const [i,[title,trait]] of paths.entries()){
       const y=51+55*i,lit=edge===i||copy&&i<2&&edge<2,active=i<2||simile,color=lit?gold:i===2?blue:mint
       pins.push([49,y,'edge',i,'甲乙丙'[i]+' '+title,i===edge,94,color])
       if(active){
         art+=line(96,y,121,y,color,lit?3:1)+line(195,y,230,106,color,lit?3:1,i===2?'stroke-dasharray="4 4"':'')
         art+=circle(108,y,3,color)
       }
       art+=tag(158,y,trait,active?color:ink,72)
     }
     if(copy)art+=line(108,51,108,106,edge<2?gold:mint,2)
     art+=tag(270,106,item.title.slice(2),gold,78)
     const message=copy&&edge<2?'甲乙共用来路':edge===2&&!simile?'丙未接入':'查看'+'甲乙丙'[edge]+'线'
     return figure(item.title+'。'+message+'。'+paths.map(p=>p[0]+'取'+p[1]).join('，'),190,art,pins)+
      compare(message,paths[edge][2],done?'核对后再试':'再看另一条',done?'切换乙或丙，查看哪一问须再答。':'选图中材料看线索。虚线表示借喻。')
   },
   before:'点甲乙丙查看来路。换乙卡或丙卡，分别重答第一问或第二问。',
   instruction:'只计算甲乙的材料来路。另看丙能否接在同一职分上。保留对原词所指对象的区分。',
   after:'甲保留了'+item.title+'的传统解释。换比喻、换用词，并不改变这份说明的来源。图线表示解释关系。',
   sources:['PBRZW27YE','PBRUL6L2C',['PBR44Q6V4','BR5DB6NA'],...(!simile?['PBRQ4G3E4']:!k&&image>1?[['PBR6QP6TD','BR565KCT']]:[])],witnesses,
   links:[reading('按职分回看',136,{organ,role}),reading('换取象角度',26,{tab:k?1:2}),
     reading(simile?'撤去丙的比拟':'补上丙的比拟',151,{caseNo:k,record,image:simile?0:1,edge:2})],
   quiz:['只拿走丙，甲卡怎样处理？',['随丙撤下','保留原说明','升级为实测'],1,'没有撤掉甲的根据，解释的性质也没有改变。']}
}

export const sourcePaths=evidenceLesson(151,{caseNo:0,edge:0,record:0,image:1},problem,(s,k,n)=>{
 if(k==='edge'){s.edge=n;return false}
 if(k==='record'||k==='image'){s[k]=n;s.edge=k==='record'?1:2;return k==='record'?'first':'second'}
 if(k==='nextPair'||k==='caseNo'){
   s.caseNo=1-s.caseNo;s.image=1;s.edge=0
   if(k==='nextPair')s.record=1-s.record
   return
 }
 return false
},'医理辨据',[
 '职分沿用传统说法，来路比较由观络设题。',
 '甲作说明，乙考察来源，丙只借一项特征。',
 '比较来路需要知道乙有没有复述甲。',
 '丙的特点未列时先不接线，保留甲的说明。'
])
