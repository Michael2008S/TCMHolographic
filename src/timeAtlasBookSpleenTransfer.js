import {row,body,figure,text,compare} from './timeAtlasStudyKit.js'
import {reading,mint,gold,blue} from './timeAtlasSeminarKit.js'
import {inquiry,tag,on,sources,ledger,arrow,fork} from './timeAtlasSeminarInquiry.js'

// 两个半图共享主语，中间不连线。遮住半句不等于整段都消失。
function diagrams(mask,focus){
 const a=on(mask,0),b=on(mask,1)
 let svg=text(80,20,'中央与四旁',focus?mint:gold)+text(242,20,'经心肺布达',focus?gold:mint)
 svg+=tag(80,116,'脾',gold,54)
 for(const [x,y] of [[80,61],[80,171],[24,116],[136,116]]){
  if(a)svg+=arrow(80+(x-80)*.5,116+(y-116)*.39,80+(x-80)*.72,116+(y-116)*.73)
  svg+=text(x,y,a?'旁':'·',a?mint:blue)
 }
 svg+=tag(242,169,'脾',gold,70)+tag(242,112,b?'心 · 肺':'待查',b?mint:blue,98)+tag(242,55,'全身',b?mint:blue,90)
 if(b)svg+=arrow(242,151,242,132)+arrow(242,94,242,75)
 return figure('同一脾散精，左图中央与四旁，右图经心肺布达',224,svg+
  text(80,209,a?'脾自散精':'前半待查',a?mint:blue)+text(242,209,b?'上输心肺':'后半待查',b?mint:blue))
}
function delivery({verb,mask,water,focus}){
 const title=water?'水液':'水谷',visible=on(mask,focus)
 const why=!verb?'“化”问水谷怎样称作精微。“运”再问精微如何输布。':
  ['两处解释都收起，只余化运相协的概括。','前半仍从中央说布散，后半上输心肺暂不作据。','后半仍可读心脉运载和肺的宣降，前半另查。','两种说法并列在 BRZKGJUG。不能接成先走四旁，再经心肺。'][mask]
 const extra=water?'水液是水谷的一部分。BRZ8XZ6P 另引上归于肺，并不单独说“心脉运载”。':'水谷与水液可以同看。先把“化”和“运”问清。'
 return {title:'脾散精 · '+title+'之'+(verb?'运':'化'),scene:verb&&focus&&visible?body(2,1,3):body(2),
  controls:row('同一材料 · 换问法','verb',['化','运'],verb,2)+row('聚焦其中一面','water',['水谷','水液'],water,2)+
   (verb?row('对照图与部位','focus',['中央布散','上输心肺'],focus,2)+sources('只遮 BRZKGJUG 中的一种说法',mask,['脾自散精','上输心肺']):''),
  plot:(verb?diagrams(mask,focus):fork('脾化水谷与运精微分问','脾',[['化','水谷成精微'],['运','输布精微']]))+
   ledger([['共同句','化与运相协','BREJKUQL'],water&&['水液另列','两肠协作，合看肺、肾、三焦和膀胱','BRZ8XZ6P · 只看新增分工']]),
  caption:verb?'左右各读一条。选中一侧查看部位，收起相应文字后只留脾。':'两问共同解释运化，图不表示两个先后阶段。',
  bodyText:why+' '+extra,contrast:'中央与四旁是传统取象。图中不表示体内管道、比例或速度。',
  bids:[!verb||mask?'BRZKGJUG':'',water?'BRZ8XZ6P BRW8G3DU':'','BREJKUQL'].join(' '),rows:verb?[0,2]:[1,0],more:'Q13',
  links:[reading('脾升清与升举',46,{subject:1,task:0}),reading('图 338 · 脾',29,{route:3,at:3}),
    water&&reading('两肠并称原段',67,{claim:1})],
  wrong:verb?{4:'BRZKGJUG 将两种讲法并列，不能接成先走四旁、再经心肺的连续路线。'+(mask!==3?why:'')}:undefined,
  quiz:!verb?['“化”这一问的对象是什么？',['水谷化为精微','四旁的方位'],0,why]:
   ['仅看 BRZKGJUG，现在可读到哪些讲法？',['两处都待查','中央布散','上输心肺','两者并列','两者串联'],mask,why+' 原段用两种说法解释同一问题。']}
}
function origins({caseNo,extra}){
 const direction=caseNo===1
 const basis=direction?'AREVH5E8':'BRREBG3J',next=direction?'AR52MNEZ':'BR8FUJH2'
 return {title:direction?'中焦在三组配合中':'水谷精气 · 来源与充养',controls:row('换例核对','caseNo',['四气来源','升降分组'],caseNo,2)+row('只读首段或加读另一段','extra',['只读首段','两段对读'],extra,2),
  plot:direction?fork('中焦的升清降浊和分组','中焦',[['升清','脾'],['降浊','胃'],['一升一降','配偶与交感',extra]]):
   fork('水谷精气与营卫宗元关系','水谷精气',[['直接来源','营、卫'],['与清气合','宗气'],['后天充养','元气',extra],['营与津液','血的组成',extra]]),
  caption:'水谷、清气、先天精气的来源分类另读第一册。可撤去续文，观察哪一项还成立。',
  bodyText:direction?'中焦一升一降可据首段。'+(extra?'另一段还分配偶、同心、交感。':'三组关系仍待查。'):'水谷精气与宗气还隔着清气这一项。'+(extra?'另有材料讨论元气的后天充养。':'首段未说完元气的后天一面。'),
  contrast:'来源、补充条件与方向分组各有自己的问题。',bids:basis+(extra?' '+next:'')+' AR6HCXGR',rows:[3,1],more:'R27',
  links:[reading('脾化与生血',47,{job:4}),reading('回到宗气',28,{tab:2,kind:1})],
  quiz:[direction?'三组配合的材料齐了吗？':'有元气后天充养的完整句吗？',['续文未列','已列出'],extra,'还须核对 '+next+'。']}
}
export const spleenTransfer=inquiry(68,{water:0,verb:1,mask:3,focus:0,caseNo:0,extra:1},'PAR6HCXGR PAREVH5E8 PAR52MNEZ PBRZKGJUG PBRREBG3J PBRZ8XZ6P',
 'waterRoles.2 F06.2 F06.3 R11.1',
 [['化运分读',delivery],['另换一例',origins]])
