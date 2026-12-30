import {options,caseLesson} from './timeAtlasSeminarCase.js'
import {figure,circle,text,path,body} from './timeAtlasStudyKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {ledger,on} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'

const senses=['合看维持生命所需的多种精微物质','只在繁衍这个问题里谈精','题签只写了一个精字']
const origins=['从父母所禀谈起','摄入水谷，经运化后供脏腑使用','没有记下从何而来']
const stores=['谈封藏时，关注所蓄和所守。','谈使用时，追问在什么条件下调动所蓄。','讲卫外还要区分物质基础和功能。']
const terms=[['广义','这里合看多类物质，讨论范围较宽。'],['狭义','只就与繁衍有关的特定含义提问。'],['范围待查','单凭精字不能判断用义，来路也不代替语境。']]
function arcs(m){
 let svg=''
 const pins=[]
 for(let i=0;i<2;i++){
   const active=on(m,i),tone=active?i?'#ffdb95':'#86ebd6':'#769994'
   const d=i?'M247 112 Q160 211 73 112':'M73 78 Q160 -21 247 78'
   svg+=path(d,tone,2,active?'':'stroke-dasharray="5 6"')
   if(active)svg+=path(i?'M87 116L73 112L76 126':'M233 72L247 78L243 63',tone,2)
   pins.push([160,i?164:26,'mask',m^(1<<i),(i?'充养':'支持')+(active?' · 收起':' · 补回'),active,108,tone])
 }
 for(const [i,name] of ['先天','后天'].entries()){
   const x=i?276:44
   svg+=circle(x,95,29,'#94cabe')+text(x,100,name)
 }
 return figure('上弧从先天到后天，下弧从后天到先天。虚线表示本题缺材料。',190,svg+text(160,100,'各查一向','#b4ccc8',13),pins)
}
function problem(s){
 const {mask:m,sense:a,origin:b,store:d}=s
 const both=m===3,one=m===1||m===2
 const links=[['双向相资','上弧讲先天如何支持后天的活动，下弧讲后天如何不断充养先天。必须分别有据。'],
  ['只能留一向',m===1?'只留从先天到后天。充养方向另待说明。':'只留从后天到先天。支持方向另待说明。'],
  ['两向待查','缺两项关系说明，仍可谈精的用义与来路。']]
 const senseRef=[['PBRZEAMMB','BRD6KUSD'],['PBRZEAMMB','BRM2S3EN']][a],originRef=['PBRGJUEVV','PBRRXWLM7'][b]
 // Both directions are explained together. The second note adds
 // context for replenishment and cannot establish it by itself.
 const join=m?['PBRU55K5T',...(on(m,1)?[['PBRU55K5T','BRBP5MT7']]:[])]:[]
 return {focus:'两向分开核对',subject:'精的含义、来源和相资',
  controls:options(s,['sense','所问范围',['多种精微','只谈繁衍','只有单字']],['origin','所述来路',['所禀','所养','缺说明']],['store','图外另读',['封藏','调动','卫外']]),
  diagram:done=>ledger([['语境',senses[a]],['来路',origins[b]]])+arcs(m)+detail('点弧线上的文字可收起一向。两向共用一份说明。虚线只留位置。')+
   ledger([['另读',stores[d],done?'范围和来路分别判断。':'与相资分开核对']]),
  questions:[decide('sense'+a,'就语境而言，精字取哪个范围？',a,terms,1),
   decide('mutual'+m,'图中材料还能支持几向联系？',both?0:one?1:2,links,2)],
  before:'按传统医理，怎样用一个词、从哪里来、如何互相支持，需要分别提问。',
  instruction:'先读语境，不用来路猜范围。再点图收起其中一弧，试着说出还剩的方向。',
  after:'先天的支持与后天的充养是两个判断。封藏与调动另读。三维只提示本课谈到的脏腑。',
  sources:[senseRef,originRef,'PBR6F7AFQ',...join,d===2?'PBRVEZ4SD':null].filter(Boolean),
  witnesses:[...(a<2?['jing.'+a+' 用词范围']:[]),...(b<2?['jing.'+(2+b)+' 来源']:[]),'jing.4 相资两向',(b===1?'jingx4.4':'jingx3.4')+' 从来路回看',...(d===2?['jing.7 卫外另读']:[])],
  links:[reading('精与气分栏',78,{axis:d===2?2:0}),reading('先后天并读',108,{tab:1})],
  scene:body(4),quiz:['只把讨论范围改窄，来路应该怎样改？',['一律改所禀','一律改所养','照原记录'],2,'讨论范围变化不会替来源补上一条新记录。']}
}
export const essenceExchange=caseLesson(226,{sense:0,origin:0,mask:3,store:0},problem,
 s=>({sense:(s.sense+1)%3,origin:(s.origin+2)%3,mask:(s.mask+3)%4}),'查读与基本关系',[
 '传统脏腑理论中的两种相资关系。','语境决定用义。两向共用一条说明，后天一侧另有补读。',
 '讨论双向相资要能分别说明两向，藏和泄单独讨论。','只保留给出的解释，图中无年龄、能力或强弱刻度。'
])
