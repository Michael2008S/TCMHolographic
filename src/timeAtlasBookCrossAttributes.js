import {row,figure,text,body,compare,line} from './timeAtlasStudyKit.js'
import {mint,gold,blue,ink,rose,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger} from './timeAtlasSeminarInquiry.js'

const roles=['生长','纳气']
const basis=s=>row('保留一例','role',roles,s.role,2)+row('试用哪种判断','equal',['按属性归类','画等号'],s.equal,2)
const sent=(i,e)=>['肾精','肾气'][i]+(e?'＝肾':'可从')+['阴','阳'][i]+(e?'':'来归类')
const why=['生长可以同时讨论所藏与推动。仅说精属阴，不能穷尽生长的解释。','摄纳是职分之一，不能用它概括肾阳，也不能以温煦替代摄纳。']
const bridge=({role:i,equal:e})=>reading('带着'+roles[i]+'到方论',95,{dispute:2,bridge:1+2*i+e,source:1})
function cross(s){
 const {role:i,equal:e}=s
 const words=i?['摄纳','温煦']:['所藏','滋润']
 return {title:roles[i]+' · '+(e?'等号待证':'换轴归类'),scene:body(4),controls:basis(s),
  plot:figure('横读精气所指，纵看属性。所选例子为'+roles[i],207,
    text(134,16,'精',gold)+text(250,16,'气',gold)+text(36,61,'阴',blue)+text(36,118,'阳',blue)+
    line(65,90,306,90,ink)+line(192,33,192,146,ink)+
    tag(134,61,i?'另问':words[0],i?blue:gold,86)+tag(250,118,i?words[0]:'推动',mint,86)+
    text(250,61,'待辨',blue)+text(134,118,'待辨',blue)+text(160,177,sent(i,e),e?rose:mint,16))+
   compare('当前问题',roles[i],'再换一问',words[1]),
  caption:'只列举读法，空项不表示绝对排斥。红字是待验的假设。',
  bids:'BR24XT7S BRDYWZ3M '+(i?'BR85SV35':'BRFVLXFL'),links:[bridge(s),reading('回去试改动词',78,{axis:3,caseNo:i,equal:e})],
  bodyText:why[i],contrast:'归类只需说明这一次取什么属性。若要同义，还得说明双方在所谈范围内能否互换。',
  quiz:['现在这一步还要补什么？',['明确所取属性','查双向是否都成立','计算阴阳多少'],e,e?'等号要求两边都说得通。'+why[i]:'分类的依据是这次所取的属性。'],
  wrong:{2:'图中只有概念和关系，没有计量尺度。'}}
}

const forms=['热的表现','所扰之处','相对偏亢','失于滋润']
const explains=['这一句只在描述热的表现。','这一句要补充哪里受到扰动。','强调相对变化，要先找参照。','这里要找濡润这一面少了什么。']
const organs=['心','脾','肾'],jobs=['推动血行','运化饮食','水液气化']
function words({group:g,form:f,organ:o}){
 const choices=g?jobs:forms,index=g?o:f
 return {title:g?organs[o]+'阳虚 · 先补职分':'阴虚 · '+forms[f],
  controls:row('先选比较对象','group',['阴虚的措辞','同称阳虚'],g,2)+
    (g?row('限定所论之脏','organ',organs,o,3):row('只换叙述重点','form',forms,f,2)),
  plot:g?ledger(organs.map((x,i)=>[x+'阳虚',jobs[i],i===o?'本例':'另一个语境',i===o])):
    ledger(forms.map((x,i)=>[x,explains[i],f===i?'当前':'',f===i])),
  caption:'传统术语辨析。各行可独立阅读，不能当作疾病进程。',scene:g?body([1,2,4][o]):undefined,
  bids:g?'ARZ5SLZA '+['ARY8586A','ARFHQ5ZJ','ARMRMZTD BRRRKYSC'][o]:'BRFXE7YC '+['BRB484X2','BR4G26K7','BRWFJNNG ARNV9HQN','BRG7Y5X3'][f],
  bodyText:g?'三例共用阳虚这个名称，解释还要放回对应职分。':explains[f],
  contrast:'这是理解用词的例子，不能依据一项描述推定个人证候。',
  quiz:[g?'这次换到哪项职分？':'哪项最贴近本次说法？',choices,index,g?'先认所问的脏，再读其职分。':explains[f]],
  links:[reading('另看心肾配合的几种说法',50,{tab:0})]}
}

function rationale(s){
 const {role:i,equal:e}=s
 return {title:'从'+roles[i]+'到方义',controls:basis(s),
  plot:ledger([['原先所问',roles[i],sent(i,e)],['支持范围','可讲联系','保留广义归类'],['双向替换','尚无充分依据','不能涂满重合区',false],['方论主次','另查解说','仅凭概念不能确定',false]]),
  caption:'下一课仍能看到本次选择。',bids:'BRZELYMT BRVJ57XF BR24XT7S',
  bodyText:why[i]+' 用补阴重述补精时，还得核对原先强调的含义是否都在。',
  contrast:'这里比较方意的说法，不判断用药与效果。',links:[bridge(s)],
  quiz:['删去“补精”，整段意思必然不变吗？',['必然','还要核对'],1,'归类没有交代方论把哪层意思放在前面。']}
}

export const crossAttributes=studio(103,{role:0,equal:0,group:0,form:0,organ:0},'PBR24XT7S PBRFXE7YC PARZ5SLZA PBRDYWZ3M PARNV9HQN PBRZELYMT PBRRRKYSC PBRVJ57XF',
 'jing.9 jing.10 F15.0 F16.0 F17.0 F18.3 Q18.0',[
 ['交叉分类',cross],['用词比较',words],['转入方论',rationale]
])
