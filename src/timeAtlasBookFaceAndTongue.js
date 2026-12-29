import {row,figure,circle,text,compare,names} from './timeAtlasStudyKit.js'
import {inquiry,sources,on,present,ledger,fork} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {faceOutline,faceCoords,regions} from './timeAtlasBookRegions.js'

const region=(c,tab)=>regions.render({...regions.initial,tab},c)
function face({sector:i,whole,field,viewpoint:v,bounds:k},c){
 const sites=['画面左颊','额','鼻','画面右颊','颏']
 const [x,y]=faceCoords[i],pair=sites[i]+'配'+names[i]
 const shade=whole?'<ellipse cx="160" cy="130" rx="104" ry="124" stroke="#90e3cf" fill="#90e3cf" fill-opacity=".09" stroke-dasharray="5 5"/>':''
 const seen=[on(field,0),on(field,1)]
 const claim=seen[0]?'色字说明涉及血色。':'没有颜色记录。'
 const why=seen[1]?'泽字说明强调润泽。':'没有光泽记录。'
 return {title:pair+' · '+(whole?'整面层同时保留':'只看分区'),scene:region(c,0).scene,
  controls:row('固定面部区域','sector',sites,i,3)+row('整面层','whole',['收起','保留心之华'],whole,2)+
    row('左右参照','viewpoint',['画面左右','对面而立'],v,2)+sources('加读观察词的释义',field,['色','泽'],'field')+
    row(sites[i]+' · 现在哪些范围还在？','bounds',['只保留本区','整面和本区','只保留整面'],k),
  plot:figure('虚线表示整面范围，金圈只选择一个区域，均无真实观察值',294,shade+faceOutline+
    circle(x,y,17,gold,'none',2.4)+circle(x,y,4,gold,gold)+
    text(73,274,v?'对方右侧':'画面左侧',blue)+text(247,274,v?'对方左侧':'画面右侧',blue))+
   compare('区域联属',pair,'整面所华',whole?'心 · 讨论整体':'整面层已藏')+
   ledger([k!==3&&['范围追问',k===whole?'对应 · '+pair:'重看整面开关',whole?'两层各说各的范围':'只剩本区配属',k===whole],['色',seen[0]?'血色 · 释义':'释义未列','所见未填',seen[0]],['泽',seen[1]?'润泽 · 释义':'释义未列','所见未填',seen[1]]]),
  caption:'换侧只改观看说明。虚线与金圈都是范围标记，颜色只用于区分图层。',
  bodyText:(whole?'整面的外华和局部分候可以并读，鼻配脾没有取消整面与心的联系。':'只凭区域配属查不到个人的面色。')+claim+why,
  contrast:'色和泽可各自查词，查到词义仍未看见任何人的面部。本课不采集照片，也不作预后推断。',
  bids:[whole?'BRR68GNE':'','BRPLDZAK BRTXK93P BR88MNTT AR7926R8 ARSH6C62',present(field,['BRL28KAA','BRS2P9MN']),field?'BR8N4JT2':''].join(' '),
  rows:[2,0,3],more:'F04 F05',links:[reading('回到原有分区',30,{sector:i,viewpoint:v,fromBook:1}),reading('分清所见与所问',38,{clue:0}),reading('五色的联属',20,{tab:2,axis:3,organ:i})],
  quiz:['换区域或展开释义，哪一栏可写入实测结果？',['只有色','只有泽','两栏都不能'],2,'图层标示关系，没有给出可记录的观察。']}
}
const basis=['血脉','言语','辨味']
const anchors=['BR56TXK6','BR5SU5Y6','BRMXDYLQ']
const notes=['以舌的形态与色泽为线索，讨论血脉这一职分。','从说话需要舌的运动，接到心神对表达的统摄。','先问怎样辨味，再读心与舌在功能上的联系。']
function tongue({mask,reason:i},c){
 const ready=on(mask,i)
 return {title:basis[i]+(ready?' · 可查':' · 材料暂藏'),scene:region(c,1).scene,
  controls:sources('三条理由各自核对',mask,basis)+row('这次要解释什么','reason',basis,i),
  plot:fork('把心与舌相联的三条论证','心与舌',basis.map((s,j)=>[['形色','表达','感受'][j],s,on(mask,j)]))+
   ledger(basis.map((label,j)=>[label,on(mask,j)?notes[j]:'此项待查',on(mask,j)?anchors[j]:'',on(mask,j)])),
  caption:'三条理由可以各自成立。暂藏一条只会撤掉这一行的解释。',
  bodyText:ready?notes[i]:'现有材料没有展开'+basis[i]+'的理由。保留总说也不能替它补齐中间一步。',
  contrast:'此处说整舌的联系。若另问舌尖、舌根等区域，应回到分区图。教学模型只提示口部。',
  bids:'BRUGKMHW '+present(mask,anchors)+(on(mask,0)?' BRM7VZ2B':''),rows:[1],more:'F04 F05',
  links:[reading('整舌与局部另读',30,{tab:1,whole:1}),reading('从所见取象',23,{method:0})],
  quiz:['本次保留了说明'+basis[i]+'的理由吗？',['保留','尚缺'],Number(!ready),ready?notes[i]:'总说与另两条理由不能代替这一条。']}
}
const lenses=['形窍与神窍','分区与整体','苗的比喻','眼睑另读']
function scope({lens:i},c){
 const eye=i===3
 const [left,a,right,b,note,refs]=[
  ['形窍之问','从有没有可辨的孔隙立论。','神窍之问','作者从能否感知、发挥功能重新发问。','两说的标准不同。并列后可以保留分歧，不必把舌说成孔。','BRL3966E BR9MAPEB'],
  ['整体','讨论舌与心的联系。','局部','另有按根、中、边、尖来分的解释。','整舌的关系不排斥局部再分。两册分区课都可以返回。','BRUGKMHW BR3DANC6 BR5SLGK2 ARB3UT32'],
  ['苗窍','从细小迹象理解苗。','火苗','作者用火与苗的搭配讲心舌取象。','这是作者对称呼的解释，不能据此替每一窍另造一条相同的说法。','BRGUB6US BR63AKAE'],
  ['五轮','眼睑归入肉轮。','分工','作者联系脾与肌肉讨论。','五轮有自己的部位和规则。不能把上一步选中的舌区带过来。','BRPBTG5W BRL7EDMN']
 ][i]
 return {title:lenses[i],controls:row('换一个所问','lens',lenses,i,2),
  plot:(eye?region(c,2).plot:fork('同一题的两个观察角度','分开问',[['先看',left],['再看',right]]))+compare(left,a,right,b),
  scene:region(c,eye?2:1).scene,caption:note,bodyText:a+b,
  contrast:'经典转述、作者的解释和课堂对读分开。形体标记只帮助辨认部位。',
  bids:refs,rows:eye?[3]:[1],links:[reading(eye?'查肉轮':'回看整舌与分区',30,eye?{tab:2,part:0}:{tab:1,whole:Number(i!==1)}),reading('另读五官',20,{tab:2,axis:11,organ:eye?2:1})],
  quiz:[eye?'这里应该沿用哪种区域？':'哪一类解释可以保留？',eye?['舌尖分区','五轮自己的分区']:['只留第一种','按各自语境分别留存'],1,note]}
}
export const faceAndTongue=inquiry(74,{sector:2,whole:1,field:0,viewpoint:0,mask:7,reason:0,lens:0,bounds:3},'PARSH6C62 PBRBPLMLS PBRPLDZAK PBRUGKMHW PBRL3966E PBRGUB6US PBRPBTG5W',
 'D4.1 D12.1 pair.6 Q11.1',
 [['整面与局部',face],['舌的三条理由',tongue],['换个标准',scope]],(s,k,n)=>{
  if(k==='whole'||k==='sector')s.bounds=3
  s[k]=n
 })
