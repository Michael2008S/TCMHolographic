import {row,group,pick,body,figure,compare} from './timeAtlasStudyKit.js'
import {reading,gold,mint} from './timeAtlasSeminarKit.js'
import {inquiry,ledger,tag,arrow} from './timeAtlasSeminarInquiry.js'

const slips=[
 ['没精神，提不起劲','一般背景','共通描述不支持独定一脏。'],
 ['气息短，像不够用','呼吸','此处讲呼吸和宣降，并提宗气。'],
 ['声轻，不大愿说话','声音','声音一项和宗气有关，来源可另查。'],
 ['易出汗，怕吹风','卫外','这一组还提卫气与控汗。'],
 ['痰清而稀','行水','原段以此说明行水一项。'],
 ['胸中发闷，心里怦跳','助心行血','这里问谁相助，和谁主血脉分读。'],
 ['一活动就更明显','变化条件','这一条补充时间和活动条件。']
]
const roles=['共通背景','分工举例','变化条件']
const label=(i)=>i===0?0:i===6?2:1
const list=slips.map(x=>x[0])
const choices=['全部列出','撤活动后','只留背景']
function cards({strip:i,pending:j}){
 const [word,task,why]=slips[i],file=label(i)
 const again=j===i?'取消待议':'将此条留待议'
 const links=[i===1&&reading('再看一呼一吸',48),i===2&&reading('查宗气来源',48,{breath:2}),
  i===3&&reading('从汗读开合',69,{tab:1,job:1}),i===4&&reading('回行水课堂图',48,{tab:1}),i===5&&reading('查宗气助行',48,{tab:2}),
  reading('撤一条后重读',72,{tab:1,strip:i,pending:j})]
 return {title:'纸条 '+(i+1)+' · '+word,controls:row('选一张课堂纸条','strip',list,i,2)+group('只标一处疑问',pick('pending',i===j?7:i,again,i===j)),
  plot:compare('本次归栏',word,'留待再议',list[j]||'未标')+
   ledger(roles.map((role,k)=>[role,['是否为共通背景','本组在说什么职分','什么时候变了'][k]])),
  bodyText:'先不看主题名，判断纸条在段中起什么作用。'+(i===5?'心与肺位置只供对照主与助。':'')+' 可以标记一条再去查书。',
  scene:file===1?i===5?body(3,1):body(3):undefined,caption:'三栏都是可选项。选一栏，再读本条的理由。',contrast:'练习采用固定的课堂材料。不得从这些纸条推断个人情况。',
  bids:['BR7KJMTC','BR2LJZRX','BR6GNEEJ','BRQWDXRT','BRM56BEL','BR5PFWVV','BRQ4Y8YB'][i]+' BR9GTUCB BR3PG2ZU'+(i===5?' BR2NN8BU':''),rows:i===5?[1]:i===1||i===2?[0]:[2],more:'F10 F11 Z4 lungs',
  links,quiz:['把“'+word+'”放入哪一栏？',roles,file,task+'。'+why]}
}
function arrange({scope:k,pending}){
 const jobs=k<2?slips.slice(1,6):[],condition=!k
 const why=['共通背景一组，分工五组，另有活动后变化。','只收起变化条件，五组具体分工都还在。','只余共通背景，不能唯一指向肺。'][k]
 return {title:'七组材料 · '+choices[k],controls:row('只变所列材料','scope',choices,k,3),
  plot:ledger([['一般背景',list[0]],...jobs.map(([word,name])=>[name,word]),!jobs.length&&['分工','五组暂藏','',false],
   ['变化条件',condition?list[6]:'暂藏','',condition]])+compare('具体分工',jobs.length+' 组','待议记录',list[pending]||'未标'),
  bodyText:why+' 材料还提醒各组可以互相影响。',caption:'纸条按原段拆开，并列不保证相互独立。',
  contrast:'暂藏只改变这次能引用的材料。另一段的治节四解不能代填空缺。',
  bids:'BR7KJMTC '+jobs.map((_,i)=>['BR2LJZRX','BR6GNEEJ','BRQWDXRT','BRM56BEL','BR5PFWVV'][i]).join(' ')+(condition?' BRQ4Y8YB':'')+' BR3PG2ZU',rows:[2],more:'Z4',
  links:[pending<7&&reading('回待议条',72,{pending,strip:pending}),reading('另问治节',54,{tab:1})],
  quiz:['现在还列了几组具体分工？',['没有','四组','五组','七组'],jobs.length?2:0,why]}
}
const four=['呼吸','调节气机','助心行血','行水']
function accounts({frame:i,align}){
 const positions=[[160,26],[160,92],[79,166],[241,166]]
 const selected=four[i]
 const tracks=arrow(160,46,160,71)+arrow(138,112,81,146)+arrow(182,112,239,146)
 const why=['从有节律的一呼一吸说起。','由节律呼吸谈气机调节。','再说明气与行血的关系。','再说明气与水液的关系。'][i]
 return {title:'治节常解 · '+selected,controls:row('逐条读第二段','frame',four,i,2)+row('对读前段','align',['分开提问','试按序配对'],align,2),
  plot:figure('节律呼吸到气机，分支读血和水',194,tracks+positions.map(([x,y],k)=>tag(x,y,four[k],k===i?gold:mint,110)).join(''))+
   compare('当前解释',selected,align?'若按序硬配':'另一段所问',align?list[i]+' · 依据不足':'哪些话在讲职分'),
  scene:i===2?body(3,1):body(3),caption:'箭头表示一种常见解释的次序。作者接着对这一概括提出疑问。',
  bodyText:why+(align?' 第一条是共通背景，末条是条件，声音和卫外也没有在四条里单列。':' 四解读概括，七组读举例。'),
  contrast:'同一材料允许相互影响。不能把七组排成七项独立功能。',bids:['BR3JTEF7','BRKRG7U9','BRC5HPT3','BR8KV54A'][i]+' BRTABU9K BR3JTEF7 BRKRG7U9 BRC5HPT3 BR8KV54A'+(align?' BR7KJMTC BR2LJZRX BR6GNEEJ BRQWDXRT BRQ4Y8YB':''),
  rows:[2,3],links:[reading('回相傅与治节',54,{tab:1}),reading('七组重排',72,{tab:1})],
  wrong:{0:'按篇中次序配号会把共通背景错作呼吸。第一段还多出条件一项。'},
  quiz:['两段可按序号直接相配吗？',['可按序号相配','只比较问题和词义'],1,why+' 两段所问不同。']}
}
export const lungPassages=inquiry(72,{strip:1,pending:7,scope:0,frame:0,align:0},'PBRC633AE PBR9GTUCB PBR5H9M6G',
 'F09.3 F12.1 F13.0 R39.3',
 [['纸条归栏',cards],['收放条件',arrange],['治节四解',accounts]])
