import {row,group,pick,compare,figure,text,line} from './timeAtlasStudyKit.js'
import {inquiry,ledger,tag} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'

// 同一组内才可比较，切换后从新组独立选取。字段只用于复述该段分类。
const tables=[
 [['白芷','辛'],['黄芪','甘'],['石榴皮','酸'],['苍术','苦'],['肉苁蓉','咸']],
 [['生姜','温'],['薄荷','凉'],['附子','热'],['石膏','寒']]
]
function cards({lock:i,a,b}){
 const choices=tables[i],names=choices.map(t=>t.join(' · '))
 const [left,x]=choices[a],[right,y]=choices[b],fixed=i?'辛':'温',variable=i?'气':'味'
 const lane=(k,name,v)=>{
   const center=82+156*k
   return text(center,28,name,gold,16)+tag(center,81,fixed,mint,118)+
    line(center,104,center,124,blue,2)+tag(center,149,v,blue,118)
 }
 return {title:'锁'+fixed+' · '+left+'与'+right,
  controls:row('只在同一组材料内换例','lock',['锁温 · 换味','锁辛 · 换气'],i,2)+
   row('甲 · 选一例','a',names,a,3)+row('乙 · 选另一例','b',names,b,3),
  plot:figure('上排保留一个共同分类，下排比较另一项',182,lane(0,left,x)+lane(1,right,y))+
   compare('甲 · '+left,'同为'+fixed+'，'+variable+'记作'+x,'乙 · '+right,'同为'+fixed+'，'+variable+'记作'+y),
  caption:'绿色是固定项，蓝色是本轮所比。点另一张卡的对象可以交换左右。',
  bodyText:i?'四个例子在本段都列辛味。换例时，气要跟着各自的记载重读。':'这五例在本段同列温性。按另一列读，五味各举一例。',
  contrast:'只记录两组例子在这里的比较角度。并非完整药物条目，未列的性质不补算，也不据此替换用药。',
  bids:'BR3EZKKX '+(i?'BRNQYLLZ ':'')+'BR6XESCP BR7C2LZQ',rows:[0,1],more:'D3',
  links:[reading('回到药象 · '+variable,24,{facet:i?0:1}),reading('另查辛的配行',61,{tab:0,taste:0})],
  quiz:['乙卡的'+variable+'按本段记作什么？',[x,y,'照搬固定项'],1,'只查乙卡这一栏。甲乙共享的是'+fixed+'，所比的是'+variable+'。']}
}
function degree({pair:i,citeMore:h,left,right},{sweet}){
 const items=i?['牡丹皮','赤芍']:['黄芪','胡桃仁']
 const label=i?'苦、辛与微寒':'甘与温'
 const notes=i?(h?['所引说法以气较突出解释偏散。','所引说法以味较突出解释偏敛。']:['引说未列。','引说未列。']):
  ['作者把温的程度写得较轻，称作微温。','作者另用正温，强调程度有别。']
 const why=i?(h?'这里在读作者引入的另一种解释，不能把引说当作直接测得的强度。':'并举的两个名称还在。缺少引说就不能说明哪一项占先。'):
   '两个宽泛的分类一致，程度仍可不同。'
 const sweetPair=sweet[left][0]+'与'+sweet[right][0]
 return {title:items.join('与')+' · '+(i?h?'引说在场':'只留并举':'辨程度'),controls:row('本段明确并举的两组','pair',['同称甘温','同列二味'],i,2)+
   (i?group('另列解释材料',pick('citeMore',1-h,h?'收起引说':'恢复引说',!!h)):''),
  plot:compare('甲 · '+items[0],label,'乙 · '+items[1],label)+compare('这一例怎么讲',notes[0],'与它并举',notes[1])+
   ledger([['旧题回看',sweetPair+'同属甘平，归经须另查。']]),
  caption:'两组材料不交叉配对。保留从甘平课带来的原比较，方便回看。',bodyText:why,
  contrast:'作者用不同例子讲程度与主次。文字比较无法推出两者可以通用。',
  bids:'BRE6QS39 '+(i&&h?'BR7ADRUF ':'')+'BRHSZGGU BRZXAWEZ BR4BTT6Z',rows:[2,3],more:'R32',
  links:[reading('回到甘平 · '+sweetPair,24,{tab:1,left,right,reveal:2}),reading('多维对读',41,{tab:1})],
  quiz:i?['当前材料允许解释二者的主次吗？',['只剩并举','可转述引说'],h,why]:
   ['同一个温字是否把程度也说尽了？',['是','没有'],1,why]}
}
const senses=[
 ['四气','作者从所述作用反过来讨论寒热等药性。','属性分类','BRB7LVLL BRC537E2'],
 ['五味','材料可能据滋味而记，也可能按传统作用归类。要分清取义的依据。','味的归类','BR7UFGLL BRCKDTP2 BRC537E2 ARWLCM3Q'],
 ['嗅感','芳香等描述可以来自鼻所感。古人有时也用气味谈浓淡，再作走向的解释。','感官记录','BRG3CS3Y BRTJ8QMT']
]
function sense({sense:i}){
 const [term,note,type,bids]=senses[i]
 return {title:'气味 · '+term+' · '+type,controls:row('同一个词，换上下文','sense',senses.map(t=>t[0]),i),
  plot:ledger([[term,type,note],['还需要','形、质、色、所取部位等要另查。嗅感不能代填药性。']]),
  caption:'从材料怎样取得，区分感觉、分类和引说。',bodyText:note,contrast:'讲取象的用语，不要求品尝或嗅闻任何药物。',
  bids:bids+' BR5CA9PR BR7C2LZQ BRCN3SF8',rows:[0,1],more:'R32',
  links:[reading('五味归类',61,{tab:2}),reading('回到药象课',24,{facet:i===1?1:0})],
  wrong:{0:['把鼻子闻到的感受当成了寒热等气性，尚缺分类依据。','闻到、尝到和药性归类分属三问。这里没有给滋味或寒热。','嗅感来自闻这一途，不能代写滋味，更不能代写四气。'][i]},
  quiz:['知道一项嗅感，可以把四气栏一起填了吗？',['可以','不能'],1,'两栏所据不同，需要另一份属性记录。']}
}
export const pairedFlavours=inquiry(91,{lock:0,a:0,b:1,pair:0,citeMore:1,sense:0,left:0,right:2},'PBRNCN68Z PBRCKDTP2 PBRG3CS3Y PBR3EZKKX PBR6XESCP PBR7ADRUF PBRRQWG8N',
 'Q12.1 Q12.2 R18.0 R18.1',
 [['双卡换轴',cards],['程度与主次',degree],['三种气味',sense]],(s,k,n)=>{
 if(k==='lock'&&n!==s.lock){s.a=0;s.b=1}
 if(k==='a'||k==='b'){
  const other=k==='a'?'b':'a'
  if(n===s[other])s[other]=s[k]
 }
 s[k]=n
})
