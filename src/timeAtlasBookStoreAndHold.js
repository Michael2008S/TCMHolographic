import {row,figure,text,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'

const verbs=['纳','藏','固','泄','生']
const objects=['肺气','精','耳','二阴']
const frames=['纳气','精室职分','闭藏特性','开窍联属']
const evidence=['BRGRHKX8','BRSVVAQV','BR4EMPSU','BRBLHJ66']
const say=['摄纳所指','留存所谈','约束所谈','排出所谈','生成所谈']
const functions=['生成','贮存','约束','排出']
const meaning=['从精的来处发问。','问已经形成的精如何留存。','强调约束的一面。','另从排出的一面读。']
const kinds=['有形的说法','命门与丹田','两说互参']
function relation({verb:i,obj:j,frame:f,show:h}){
 const permitted=[j===0&&i===0,j===1&&i>0,j===1&&(i===1||i===2),false][f]
 const yes=permitted&&h
 const what=yes?'这一段可连':!h?'已收起职分':j>1?'另查开窍':'本段暂不连'
 const note=j>1?objects[j]+'在这里是肾与窍的联属。不能拿来替代动作的对象。':!h?'只留候选对象和动词，恢复材料才能判断。':
  yes?frames[f]+'可以说明'+say[i]+'的对象是'+objects[j]+'。':'当前材料不足以把这两项接起来，试换对象或语境。'
 return {title:verbs[i]+' · '+objects[j]+' · '+what,
  controls:row('先选动词','verb',verbs,i,5)+row('再换对象','obj',objects,j,2)+row('只读这里','frame',frames,f,2)+row('这一段的职分','show',['收起','列出'],h,2),
  plot:figure(frames[f]+'。'+verbs[i]+'和'+objects[j]+'，'+what,147,
   text(160,23,frames[f],gold)+tag(58,74,verbs[i],mint,86,18)+tag(262,74,objects[j],mint,90,16)+
   (yes?arrow(106,74,212,74,gold):text(160,74,'未连',blue))+text(160,124,what,yes?gold:blue,15)),
  bids:(h?evidence[f]+' ':'')+'BRVL9UFL BRA58R55 '+(j>1&&(!h||f!==3)?'BRBLHJ66 ':'')+(f===2?'BR4HMN7C ':'')+'BRSUSQ7D',
  caption:'实线只说明所选词能在这段话里连读。',bodyText:note,contrast:'纳气和藏精可以共谈封藏。共用上位概念，仍要分开查各自所指。',
  quiz:['现在有同段根据把两端连起来吗？',['可连','暂不连','一律相同'],yes?0:1,note],
  wrong:{2:'共用一个藏字，不能抹掉对象的区别。'},links:[reading('吸纳与呼吸',48),reading('属性与同一',78,{axis:3})]}
}
function chamber({kind:k,duty:i}){
 const shown=k!==1||i===1
 const chart=functions.map((name,n)=>{
  const x=81+158*(n%2),y=35+Math.floor(n/2)*78
  const here=k!==1||n===1
  return tag(x,y,name,here?n===i?gold:mint:blue,124)+text(x,y+33,here?['来处','留下','约束','排出'][n]:'另核',here?mint:blue,13)
 }).join('')
 const note=shown?meaning[i]:'单看命门和丹田的这层讲法，暂不能借入形体讨论中的全部职分。'
 return {title:kinds[k]+' · '+functions[i],controls:row('沿用精室旧课的语境','kind',kinds,k)+row('分看四项','duty',functions,i,2),
  plot:figure('精室四问，按问题分格，无身体位置。'+note,176,chart)+
   compare('贮存','留住什么','排出','什么得以排出'),
  caption:'四格分开读，不排发生顺序。',bodyText:note,contrast:'有形的讨论和养生语汇可以并列，不能由此确定现代器官。',
  bids:k===1?'BRB7DD9W BR4JV88F BRSUSQ7D':'BRSVVAQV BRB7DD9W BRMMPF4D '+['BR4W9Q99','BR9MPC5Z','BRUX6WWE','BR2MK24Q'][i]+(k===2?' BR4JV88F':''),
  quiz:['按选中的语境和职分，问的是什么？',['来处','留存','约束','排出','还要另核'],shown?i:4,note],
  links:[reading('精室两说',85,{tab:2,kind:k}),reading('回看命门各说',104,{tab:0})]}
}
function capacity({level:l,held:h}){
 const choices=['所藏','能藏','联属']
 const labels=['精','肾气的固摄','耳与二阴']
 const detail=['追问被保存的对象。','追问约束和留存的作用。','属于与窍的联系，不归入前两栏。']
 return {title:labels[l]+' · '+choices[l],controls:row('就这个说法提问','level',labels,l)+row('比较的词','held',['藏精','纳气'],h,2),
  plot:ledger(labels.map((a,i)=>[a,choices[i],detail[i],i===l]))+
   compare('共同点','封藏这一特性','换词后看对象',h?'从摄纳之气谈':'从所藏之精谈'),
  bodyText:detail[l],caption:'对照词独立切换，只改变下面一行。',contrast:'不要把来处、保存、约束和联属都并到一起。',
  bids:['BRK7LXK7','BRA58R55','BRBLHJ66'][l]+' BR4HMN7C BRSUSQ7D '+(h?'BRGRHKX8':'BRSVVAQV'),
  quiz:['当前所选的“'+labels[l]+'”属于哪一问？',choices,l,detail[l]],links:[reading('辨生长和纳气',103),reading('肾与闭藏',75,{organ:4})]}
}
export const storeAndHold=studio(107,{verb:0,obj:0,frame:0,show:1,kind:0,duty:1,level:0,held:0},'PBRVL9UFL PBRSVVAQV PBR4HMN7C PBRSUSQ7D PBRS74FEF PBRB7DD9W PBRPKPMRM PBR9HR5BJ PBRBLHJ66',
 'F17.0 F17.2 F18.3 jing.1 jing.5 pair.4',[
 ['动词与对象',relation],['精室四问',chamber],['藏的两面',capacity]
])
