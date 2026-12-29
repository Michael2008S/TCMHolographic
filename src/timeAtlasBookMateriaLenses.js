import {row,figure,text,compare,names} from './timeAtlasStudyKit.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {charts,alternate} from './timeAtlasBookMateria.js'
import {flavorsByPhase} from './timeAtlasBookFlavors.js'

const element='木火土金水'
const roles=['所在格','所借特征','同名核查']
const choose=i=>row('固定脏位','organ',names,i,3)
const registry=(name,c)=>Object.values(c.herbs).find(x=>x.name===name)?.codes.map(k=>c.channels[k].name).join('、')
function shared({organ:o,chartNo:i,check:j},c){
 const [h,,theme,,set]=charts[i]
 const [name,id,note]=set[o]
 const same=c.sweet.find(x=>x[0]===name),exact=registry(name,c)
 const r=flavorsByPhase.findIndex(x=>x[2].includes(name))
 const place=names[o]+'中之'+element[h]
 const ref=[['ARYW4BCN','AR5V2ASE','ARE8WBNF','AR9JH3ZF','ARGYHPC8'][i],id,same?'BRRQWG8N':'',name==='山药'?'BRX9QT96':'',r>=0?'ARWLCM3Q':'']
 const detail=j===0?ledger([['本脏',names[o]],['分入',element[h]],['提问',theme]]):
   j===1?ledger([['本组着眼',theme],['这一格',note],['甘平七例',same?same[3]:'没有同名记录']]):
   ledger([['七例中的记载',same?same[1]:'无同名项'],['味下再分',r<0?'无完全同名项':flavorsByPhase[r][0]+'下另列'],['观络归经表',exact||'同名未收 · 留空','',!!exact]])
 return {title:name+' · '+place+' · '+roles[j],controls:choose(o)+
  row('换成一组药象','chartNo',charts.map(x=>element[x[0]]),i,5)+row('切换核查问题','check',roles,j),
  plot:figure('所选名称和这一格单独列出',80,tag(75,38,name,mint,116)+arrow(141,38,166,38)+tag(242,38,place,gold,132))+detail,
  caption:'按原有称谓逐项匹配。相近的字或别称不自动合并。',bodyText:'图位回答为何归在这一格。查归经时还要说明查的是哪份材料。',contrast:'未收只表示当前表未列，不能按所选脏位补值。',bids:[...new Set(ref)].join(' '),
  quiz:j===2?['观络归经表有完全同名项吗？',['有','未收'],exact?0:1,exact||'本表留空。']:
   ['能拿这一格直接改归经表吗？',['可以','不能'],1,'两表有各自的材料依据。'],
  links:[reading('回到此格',41,{chartNo:i,organ:o}),reading('按脏位查互藏',33,{organ:o,inner:h}),...(r<0?[]:[reading('查味下再分',61,{tab:1,taste:r,sub:flavorsByPhase[r][2].indexOf(name)})])]}
}
const frames=['从敛降看','另取金石']
function metal({organ:o,viewpoint:k},c){
 const items=[charts[4][4][o][0],alternate[o]]
 const n=items[k],exact=registry(n,c)
 return {title:n+' · '+frames[k],controls:choose(o)+row('选一套取例规则','viewpoint',frames,k,2),
  plot:ledger([[names[o]+'位',n],['着眼点',k?'另按石色作比':'敛与降'],['同名归经',exact||'原表留空','',!!exact]])+
   compare('敛降一说',items[0],'另一种说法',items[1]),
  bodyText:'从功能特点换到金石的颜色，所举的例子随着问题变化。',caption:'两说各保留一份说明。',contrast:'颜色不能当成功效或安全性的验证。',bids:'ARGYHPC8 ARCZ7EUH '+charts[4][4][o][1],
  quiz:['当前例子按什么选出？',frames,k,k?'这里读关于金石的另一种解释。':'本组取功能方向。'],
  links:[reading('原来的金类一格',41,{chartNo:4,organ:o}),reading('换到分类条件',125,{tab:1})]}
}
const meanings=['相合','纯一','分明','接续']
const meaningNotes=['几项能相配','成分取其一贯','各有区别可辨','前后彼此衔接']
function terms({method:i,taste:j,meaning:k},c){
 const taste=flavorsByPhase[j][0],p=c.axes[2][1].indexOf(taste),labels=['味与行','方的再分','和字四义']
 const detail=[['五味常配',taste+' · '+element[p]],['味下再分',taste+' · '+element[j]]]
 const rows=[detail,[['二十五方','按类之下再分来读'],['所缺材料','不补写各方或人群类型']],[[meanings[k],meaningNotes[k]],['分开读','回到具体用法再选']]][i]
 return {title:labels[i]+' · '+(i?i===1?'只核方法':meanings[k]:taste),
  controls:row('另读哪个问题','method',labels,i)+(i===0?row('保留同一味','taste',flavorsByPhase.map(x=>x[0]),j,5):i===2?row('按用法','meaning',meanings,k,2):''),
  plot:ledger(rows),bodyText:['同一味在两种表里可以落到不同的行。','脏、味和方可以借用再分类的办法。','同一个和字可按不同角度解释。'][i],
  caption:'分类对象和用字各自核对。',contrast:'相合一格不能证明两套说法出于同一处。',bids:['ARWLCM3Q AR9C2727 BRRQWG8N','ARK4TUTG AR9C2727 ARTDAX3F','BRF9JS39 BR5G2JHR'][i],
  quiz:i===0?['这一味的两种配行相同吗？',['相同','不同'],j===p?0:1,'分别读两个表头。']:i===1?['由分类方法可以补出具体组成吗？',['可以','不能'],1,'所列只是分类方法。']:
   ['本次取哪一层意思？',meaningNotes,k,meanings[k]+'在这里取'+meaningNotes[k]+'之意。'],
  links:[reading('原有味表',61,{tab:1,taste:j}),reading('另读方中的互藏',64,{tab:3,term:0})]}
}
export const materiaLenses=studio(130,{organ:3,chartNo:0,check:0,viewpoint:0,method:0,taste:2,meaning:0},'PARGYHPC8 PARCZ7EUH PBRX9QT96 PARWLCM3Q PAR9C2727 PAR5V2ASE PARE8WBNF PAR9JH3ZF PAR56XE2Y PBRRQWG8N PBRF9JS39 PARYW4BCN',
 'R40.0 R40.1 R40.2 Q12.2 Q12.3 R18.1 D3.2',[
 ['一味多处',shared],['金的两说',metal],['另辨表头',terms]
])
