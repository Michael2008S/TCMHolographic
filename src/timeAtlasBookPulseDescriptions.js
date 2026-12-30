import {row,figure,text,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger,sources,on,arrow} from './timeAtlasSeminarInquiry.js'
import {dimensions,dimensionLabels,mix} from './timeAtlasBookSigns.js'

const fragments=['只说较深','数目较密','描述较细','强调力弱','往来通畅','偏于绷紧','借波涛单举一例','只举了起落的一例','间歇较有规律']
const options=dimensions.map(a=>a[0])
function sort({phrase:i,place:p}){
 const missing=!dimensions[i][2]
 const accepted=missing?9:i,correct=p===accepted
 const picked=p===10?'还没选':p===9?'暂缺':options[p]
 const note=p===10?'先选一栏':correct?'对应':'换一栏再试'
 return {title:'描述片 · '+fragments[i],controls:row('更换一张描述片','phrase',fragments.map((t,j)=>j+1+' · '+t),i,2)+
    row('按已有对照归栏，只有单例时选暂缺','place',[...dimensionLabels,'暂缺'],p,2),
  plot:ledger([['描述片',fragments[i]],['这次选了',picked,note,correct],
    correct&&['复查',options[i],missing?'仅单例，不添对词':'本题只读一个方面']]),
  caption:'用观络自己的短句练习归栏，不还原触觉。',bodyText:'位置、频次、形态、力量和节律都要各自找词，其他列也可单独查。',
  contrast:'一个描述不足以判断实际脉象。',bids:(i<4?'BR3TTJQY':'BRSG6DMH')+' BR6BZ4FT',
  quiz:['就这张卡，能把哪一项写进练习？',['只写对应一栏','先保留空格','补齐其他列'],missing?1:0,missing?'本组没有成对词。':'本题只给一条描述。'],
  links:[reading('复核原来的这一维',38,{tab:2,dimension:i}),reading('四种来源是否齐全',89,{tab:2,depend:3})]}
}
const depths=['未记位置','较浅','较深']
function name({depth:d,details:b}){
 const labels=['形细','力弱'],valid=b===3
 const choices=mix.slice(0,2).map(([term,phrase],i)=>{
   const x=80+160*i,keep=valid&&(!d||d===i+1)
   return (keep?arrow(160,65,x,103,gold):text(x,84,valid?'撤':'待补',blue))+tag(x,128,term,keep?mint:blue)+text(x,168,phrase,keep?mint:blue,14)
 }).join('')
 const result=!valid?'共同条件缺项':d?mix[d-1][0]+'例':'两名都留'
 return {title:'一名多象 · '+result,controls:sources('先核共同条件',b,labels,'details')+row('另加位置描述','depth',depths,d),
  plot:figure('按位置筛选两个课堂候选。'+result,194,tag(160,32,depths[d],gold,138)+choices)+
    compare('形态',on(b,0)?'较细':'未知','力量',on(b,1)?'偏弱':'未知'),
  caption:'两项共同条件都在时，才按深浅筛选。缺项会收起连线，已选的位置仍可看。',bodyText:'先看共同描述，再问深浅能否排除另一项。',contrast:'只在两个课堂例词之间核对，不给人定脉。',
  bids:'BRF9AKHZ BRDYMGUQ BR3TTJQY',quiz:['在本题的全部条件下，可以留哪一项？',['仍留两名','濡例','弱例','先补共同描述'],valid?d:3,result],
  links:[reading('细软两例原位对照',58,{depthWord:d}),reading('一名下的多项特点',38,{tab:3,mixed:d===2?1:0})]}
}
const add=['弦','细','数']
const clues=['借弦说形象','形态较细','至数偏快']
function bundle({mask:b,scope:s}){
 const words=add.filter((_,i)=>on(b,i)).join('')||'未列'
 const count=add.filter((_,i)=>on(b,i)).length
 const note=s?'这个名称可供追查。现有材料不能展开整套定位。':'多一个词只多一项所述，力量和观察背景仍须另查。'
 return {title:s?'三部九候 · 待查':'相兼 · '+words,
  controls:sources('逐个增减名称',b,add)+row('另看一个问题','scope',['词组与条件','三部九候'],s,2),
  plot:ledger([...add.map((x,i)=>[x,on(b,i)?clues[i]:'未列','',on(b,i)]),['力量','未知'],['季节与饮食','未知'],s&&['三部九候','未核定部位']]),
  caption:'名称不补观察记录。',bodyText:note,contrast:'索引词没有给出独立定位依据，不画触诊操作。',
  bids:'BRF9AKHZ BRYFRT79 BRCXUXAP',quiz:s?['仅凭索引能完成全套定位吗？',['可以','仍须查材料'],1,note]:
   ['当前词组包含几个名称？',['零','一个','两个','三个'],count,note],
  links:[reading('对读相兼旧例',38,{tab:3,mixed:3}),reading('看另列的背景',58,{tab:3})]}
}
export const pulseDescriptions=studio(117,{phrase:0,place:10,depth:0,details:3,mask:7,scope:0},'PBR3TTJQY PBRSG6DMH PBRF9AKHZ PBR6BZ4FT PBRYFRT79 PBRCXUXAP PBR47F9CU PBRV3HWXD',
 'Q11.4 Q11.5 stomach.4 R32.2',[
 ['反找栏目',sort],['同名多项',name],['多名相兼',bundle]
],(s,k,n)=>{
 s[k]=n
 if(k==='phrase')s.place=10
})
