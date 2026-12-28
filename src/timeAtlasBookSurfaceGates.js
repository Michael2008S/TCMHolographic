import {row,figure,text,path,compare,circle} from './timeAtlasStudyKit.js'
import {reading,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'
import {inquiry,tag,on,sources,present,witnesses,ledger,fork} from './timeAtlasSeminarInquiry.js'

const names=['玄府','气门','鬼门']
function section({alias:i,wide,gate}){
 const gap=gate?24:4
 let svg=tag(160,34,'汗孔',gold,80)+text(50,34,names[i],mint)+path('M77 34H117',mint)
 for(const side of [-1,1]){
  const x=160+side*gap
  svg+=path('M'+(160+side*137)+' 78H'+x+'l'+(side*-2)+' 20',gold,3)
  for(let k=0;k<3;k++)svg+=path('M'+(160+side*22)+' '+(122+k*16)+'q'+side*20+' -9 '+side*48+' 0t'+side*58+' 0',wide?mint:ink)
 }
 svg+=text(160,109,gate?'开':'合',gold,13)+text(160,184,wide?'腠理 · 间隙与纹理':'有时近义 · 只在本段',wide?mint:blue)
 return {title:names[i]+' · 汗孔的别名',controls:row('选别名，放回所指','alias',names,i,3)+row('腠理在何处读','wide',['近义用法','宽说'],wide,2)+row('图解开合两字','gate',['合','开'],gate,2),
  plot:figure('腠理和汗孔的概念剖面。图线上方标门户，下方细纹标宽说。',209,svg)+
    compare('BR2KM4CE · 别名',['由细微幽玄释名。','以门户之义释名。','书中从魄与肺来释名。'][i],wide?'BRWLCW3U · 宽说':'BRCH6JE4 · 近义',wide?'间隙及纹理，所指较宽。':'此段借疏密与开合并说。'),
  caption:'线条仅示“'+(gate?'开':'合')+'”的文义。两种腠理读法不改变三个别名的所指。',
  bodyText:'三名都指汗孔。'+(wide?'说腠理时还可讨论间隙和纹理。':'书中保留“有时”的限定，不能将所有腠理都替换成汗孔。'),
  contrast:'汗与津液另见 BRK8Z6Q7。这里不模拟毛孔或气体交换，也不能由“气门”推断皮肤代肺。',
  bids:'BR2KM4CE '+(wide?'BRWLCW3U':'BRCH6JE4')+' BRETZ3SF BRK8Z6Q7',rows:[0],more:'F10 lungs',
  links:[reading('图 338 · 回到汗',29,{route:0,at:5}),reading('宣发 · 卫气',29,{tab:1,object:2}),reading('汗与呼气分读',48,{tab:1,route:0,at:5})],
  quiz:[wide?'按宽说，腠理还涉及什么？':names[i]+'在本段指什么？',['汗孔','间隙与纹理','脏腑名称'],wide?1:0,'BR2KM4CE 是别名，BRWLCW3U 讨论宽义。']}
}
const jobs=['卫气','元气','津液','三焦'],verbs=['司开合','助卫外','濡润肌肤','通行元气津液']
const ids=['BRCH6JE4','BRD9KDK8','BR98JMUM']
function duties({mask,job}){
 const same=present(mask&6,ids),direct=[on(mask,0)?ids[0]:'',same,same,same]
 const ready=direct[job],both=(mask&6)===6
 return {title:jobs[job]+' · '+(ready?verbs[job]:'待查'),controls:sources('别名段 BR2KM4CE 常在 · 另读三段',mask,['卫气司开合','职分说明','重述材料'])+row('逐一接回动词','job',jobs,job,2),
  plot:fork('四项职分各自看依据','腠理',jobs.map((s,i)=>[s,verbs[i],!!direct[i]]))+
   witnesses(jobs.map((s,i)=>[s,direct[i],i&&both?'重述 · 同一说法':verbs[i]])),
  caption:'蓝色端点保留待查词。虚线不表示关系已定。右侧动词从上至下分属四个问题。',
  bodyText:!mask?'仅余别名段。能识别三个名称，不能分配元卫职分。':(ready?jobs[job]+'与“'+verbs[job]+'”可据 '+ready+'。':'这项动词在所选材料中待查。')+(both?'两份材料重述，不能另算独立的第二份证据。':''),
  contrast:'两份材料也提到卫气温养。这里只核对“司开合”这句，按 BRCH6JE4 判断。',bids:present(mask,ids)+' BR2KM4CE',rows:[0,1],more:'qix13',
  links:[reading('卫气 · 四气对读',28,{tab:2,kind:3}),reading('三焦 · 换一个问题',51,{tab:1})],
  quiz:[jobs[job]+'与“'+verbs[job]+'”在本组有几处可查？',['尚待查','一处','两处重述','两项独立证据'],!ready?0:job&&both?2:1,ready?'对照 '+ready+'。两处重述只算一个说法。':'职分的相应句已遮，别名不能补上。']}
}
function repeat({aside}){
 return {title:aside?'由肺与卫外换读':'两处重述 · 同一层',controls:row('跨段读','aside',['并列重述','再加上下文'],aside,2),
  plot:ledger([['BRD9KDK8','腠理通三焦 · 元卫相合','初读'],['BR98JMUM','回到同一组解释','重述'],aside&&['BR3CHRM4','另查两段材料','BR67WCYL · 作者补说元气与肺的关系'],aside&&['BRVBMEQH','另从门户开合引出壶盖之喻']]),
  caption:'分别查看两处前后文。',bodyText:'重复的是相通与充养一层。'+(aside?'另一个比喻不能替代同一段里的动词。':'只对读两段时，不能还原全部前后文。'),
  contrast:'书中类比只用来说明作者怎样论述。',bids:'BRD9KDK8 BR98JMUM'+(aside?' BR3CHRM4 BR67WCYL BRVBMEQH':''),rows:[1,2,3],
  links:[reading('回读壶盖比喻',57,{tab:2,comparison:2}),reading('肺主治节',54,{tab:1})],
  quiz:[aside?'现在能另查壶盖的比喻吗？':'两段重复能作为两套独立观察吗？',['不能','能'],aside,'比喻另见 BRVBMEQH，重述仍是一组解释。']}
}
export const surfaceGates=inquiry(69,{wide:1,alias:0,gate:1,mask:7,job:0,aside:0},'PBRK8Z6Q7 PBRWLCW3U PBR3CHRM4 PBRCH6JE4 PBR2KM4CE PBRRE9E56',
 'qi.13 jiao.13 R21.2 R25.1',
 [['名称与范围',section],['四项职分',duties],['辨重述',repeat]])
