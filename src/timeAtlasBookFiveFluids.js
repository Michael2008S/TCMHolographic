import {row,figure,text,names,compare} from './timeAtlasStudyKit.js'
import {reading,gold,mint,ink,blue} from './timeAtlasSeminarKit.js'
import {inquiry,tag,ledger,sources,fork} from './timeAtlasSeminarInquiry.js'

const passages=['BRY7QYZJ','BRK8Z6Q7','BREEHMX7','BRRWNCGJ','BR5GVLML BRJU8KA7']
const places=['目','汗孔','口','鼻','口']
const note=['作者说到泪自目出，随即略过。','本段还从津与血同源、阳气蒸化和情志三面来讲。','这里着重润泽口腔、使食物润软。','从润泽鼻窍说到通气与嗅觉。','本段从口津中较稠厚的一面说起。另列金津、玉液等称呼。']
function columns({fluid:i,show,origin},c){
 const labels=c.axes[13][1],selected=labels[i],where=places[i],short=['略过','津血','润食','润鼻','稠厚']
 const site=[0,null,2,3,2][i],sense=site==null?null:c.organLink(site).sense
 let svg=''
 for(const [j,name] of labels.entries()){
   const x=32+64*j,col=i===j?gold:mint
   svg+=(show?text(x,23,places[j],blue):text(x,23,labels[j],mint))+tag(x,66,names[j],col,50)
   if(show){
    svg+=text(x,112,short[j],j===i?gold:blue)
    if(j===4)svg+=text(x,146,origin?'留疑':'待查',origin?gold:blue)
    if(j===1)svg+=text(x,146,'情志',blue)
   }
 }
 const originLabel=origin?'作者明说起源未有确论，随后提出推想。':'起源段暂藏，不能作已证实。'
 const title=names[i]+' · '+selected
 return {title:title+' · '+(show?short[i]:'只读表'),subject:show?sense?.[1]:undefined,scene:!show||!sense?undefined:{lights:[],spot:[sense[2],mint,sense[1]+'参照','所见 · '+where],legend:'仅标所见区域 · 不定位分泌腺'},
  controls:row('倒过来，从液名查表与段落','fluid',labels,i,5)+row('对照下栏','show',['只读表','添正文'],show,2)+
   (show?sources('唾的起源另查',origin,['BRVVK6Y7'],'origin'):''),
  plot:figure(show?'上为所见，中为表内配属，下为正文举例。各栏留白不补齐。':'五液表内配属',show?173:102,svg)+ledger([
   ['何处所见',show?where+' · 属正文语境':'另查正文','不按所配脏名定位',!!show],['表内配属',title,'BR2P3X6W'],
   ['正文另说',show?note[i]:'正文暂藏',show?passages[i]:'',!!show],['起源判断',i===4&&show?originLabel:'本格不据表推断起源','',i===4&&show&&origin]]),
  caption:'从左到右为泪、汗、涎、涕、唾。图下栏只摘各段论点。空处不按相邻栏补齐。',
  bodyText:show?note[i]+(i===4?originLabel:''):'保留表 344 的配属。撤去正文后，只能从表里认配属。',contrast:'表的五栏等宽，文字解释的范围不同。泪一栏留短，不能把汗的三点移过去。',
  bids:(show?passages[i]+' '+(i===4&&origin?'BRVVK6Y7 ':''):'')+'BR2P3X6W',rows:[i+1,6],more:'D14'+(i===1?' blood':''),
  links:[reading('回表 344 · '+selected,20,{tab:2,axis:13,organ:i}),reading('五脏在液',13,{part:2,aspect:4,organ:i}),
   i===1&&reading('汗孔和腠理',69),i===1&&reading('血的分工',47,{job:0})],
  quiz:!show?['表中'+selected+'配哪一脏？',names,i,'按原行固定列名。']:i===4?
   ['唾的观念起源能作何判断？',['起源段待查','作者留疑','已经证实'],origin,originLabel]:
   [selected+'这一段另外说到什么？',['略而不论','津血同源','使食物润软','润鼻'],i,note[i]]}
}
function mouth({clue,origin,ask},c){
 const names=c.axes[13][1]
 const args=['只知口津','使食物润软','较稠厚','再加一个“口”']
 const keep=[clue!==2,clue!==1]
 const label=keep.every(Boolean)?'涎与唾并留':keep[0]?'段内指涎':'段内指唾'
 const why=['两段都称口津，共词没有排他性。','润食是涎段给出的线索，只在这组文字中匹配。','较稠厚是唾段的描述。','重复一项所见，没有加入可区分的条件。'][clue]
 const reason=origin?'起源无确论。后面的养生起源说是作者推想。':'收起的是起源讨论。表 344 的“肾配唾”不受影响。'
 return {title:'口津 · '+label,controls:row('在共词上加一项','clue',args,clue,2)+sources('起源材料与辨词分开',origin,['BRVVK6Y7'],'origin')+row('这次问什么','ask',['哪段吻合','起源有无定论'],ask,2),
  plot:fork('从同一个口津比较两段','口津',[[keep[0]?'可留':'另段',names[2]+' · 脾'],[keep[1]?'可留':'另段',names[4]+' · 肾']])+
   compare('本题保留',label,'另查起源',origin?'作者留疑':'本段待查'),
  caption:'两项表内配属始终保留。换线索只重选本题候选。',
  bodyText:why+' '+reason,contrast:'读的是作者如何分说口津。不能凭个人所见推断脏腑情况。',
  bids:'BREEHMX7 BR5GVLML BR2P3X6W BRJU8KA7'+(origin?' BRVVK6Y7':''),rows:[3,5,6],more:'D14',
  links:[reading('涎 · 五行表',20,{tab:2,axis:13,organ:2}),reading('唾 · 五行表',20,{tab:2,axis:13,organ:4})],
  wrong:ask?{2:'表中配属与观念的起源是两问。'+reason}:undefined,
  quiz:ask?['目前怎样标注起源？',['有待核查','原段留疑','已证实'],origin,reason]:[args[clue]+'，留下哪一项？',['两者并留','涎','唾'],[0,1,2,0][clue],why]}
}
function kinds({medium}){
 return {title:'所指不同 · '+(medium?'液':'津'),controls:row('换分法 · 回到津与液','medium',['津','液'],medium,2),
  plot:fork('两个分类问题分开读','水液',[['质地作用','津与液'],['表内配属','五液']]),
  caption:'第一册只借同一对象可有不同分法的思路。',bodyText:medium?'此处“液”用来和津相对。五液里的“液”概括表内五项。':'此处“津”与液相对。不能见到口津二字就选定涎。',
  contrast:'五液联属不提供液体成分或数量的测量值。',bids:'BR2P3X6W ARAA4UVS BREEHMX7 BR5GVLML',rows:[0,6],more:'substances',
  links:[reading('津、液相对',14,{tab:1,fluid:medium+3}),reading('回到两肠的说法',67,{claim:medium?0:1})],
  quiz:['只看这一分法，能给口津选定一脏吗？',['不能','能'],0,'需要先弄清选的是哪一行和哪一段。']}
}
export const fiveFluids=inquiry(70,{fluid:2,show:1,origin:1,clue:0,ask:0,medium:0},'PARAA4UVS PBRQDEPRC PBRK8Z6Q7 PBREEHMX7 PBRUUKYPU PBR5LVEHK PBRKRTYXR PBRQ6A3HQ',
 'fluids.1 fluids.4 fluids.5 fluids.6 fluids.7 fluids.8 R40.0',
 [['五液反查',columns],['口津两候选',mouth],['分法换题',kinds]])
