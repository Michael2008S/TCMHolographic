import {flavourSlot} from './timeAtlasBookInsideFlavours.js'
import {flavorsByPhase} from './timeAtlasBookFlavors.js'
import {names,figure,text} from './timeAtlasStudyKit.js'
import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {on,ledger,sources} from './timeAtlasSeminarInquiry.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'

const kinds=['味下一例','一脏兼性','材料取象','石色另说']
const tastes=flavorsByPhase.map(t=>t[0]),elements=[...'木火土金水']
const outer=(c,k,r)=>r?k:c.axes[2][1].indexOf(tastes[k])
const rowKey=h=>h?'organ':'taste'
const visible=(h,i)=>h!==3||i===3
const explain=[
 '先固定一味，再查内层的举例。常配只调整查阅次序。','一脏的某项特点，还可以借另一行来解释。','材料被放到某个位置，所取的特点需要另核。','按石色另举的是金这一组。'
]
function panel(s,c){
 const {kind:h,rule:r,inner:j,mask:m,flip:d}=s,row=s[rowKey(h)]
 const order=[0,1,2,3,4]
 if(!h)order.sort((a,b)=>outer(c,a,r)-outer(c,b,r))
 const pins=[],x=n=>69+54*n,y=n=>61+58*n
 let svg=''
 order.forEach((o,t)=>{
   const title=h?names[o]:tastes[o]+'·'+elements[outer(c,o,r)]
   const col=elements[t]
   svg+=text(x(t),16,d?title:col,mint,13)+text(20,y(t),d?col:title,mint,13)
   for(let i=0;i<5;i++){
     const here=o===row&&i===j,listed=visible(h,i)
     const mark=!listed?'空':on(m,0)?'例':on(m,1)?'释':on(m,2)?'比':'收'
     pins.push([x(d?t:i),y(d?i:t),'square',o*5+i,mark,here,44,here?gold:listed?mint:blue,
       title+' · '+elements[i]+' · '+mark])
   }
 })
 return figure(kinds[h]+'。'+(d?'纵向看内层，横向换对象。':'横向看内层，纵向换对象。')+'点一格看本格理由。',326,svg,pins)
}
function problem(s,c){
 const {taste:k,organ:o,inner:i,rule:r,kind:h,mask:m}=s
 const n=outer(c,k,r),id=s[rowKey(h)],exists=visible(h,i)
 const shown=exists&&on(m,0),comment=on(m,1),guess=on(m,2)
 const slot=flavourSlot({...s,shown:Number(shown)},c)
 const sentence=!exists?'缺独立举例':shown?'本格列有例':'直接例收起'
 const top=shown?0:exists&&(comment||guess)?1:2
 const missingDirect=top!==1||comment?'只谈解释':'只可推比'
 const explainOnly=comment?'解释属于另一层，不能顶替直接例。':'从别格类推时，只能留下一个问题。'
 const item=j=>[elements[j]+'行','要按上方所选的分类，重新找这一味。']
 const first=decide('outer'+k+r,'这套外层排法把'+tastes[k]+'味放在哪一行？',0,[item(n),item((n+1)%5),item((n+3)%5)],n+k+r)
 const answer=decide('entry'+h+id+i+top,'核对到这一格，最具体的说法是什么？',top,[
    ['本格有例','本次已展开当前格自己的条目。'],[missingDirect,comment?'可核分组理由，直接例仍收着。':'推比只给出一个问题，没有增加举例。'],['不补空格','原说没有这格，或材料已全收起，不能推填。']],i+1)
 return {focus:kinds[h]+' · '+slot.row+' · '+elements[i],subject:'互藏格位与例证',
  controls:options(s,['taste','锁住味名',tastes,5],['rule','味名的外层次序',['五味常配','另据取义']],
    ['kind','格内查什么',kinds,2],['flip','换阅读方向',['对象在左','对象在上']],
    ...(h?[['organ','换本脏',names,5]]:[]),['inner','内层一格',elements,5])+
   sources('显示哪一层',m,['原有举例','后加解释','跨格推比']),
  diagram:done=>panel(s,c)+detail('例为有举例，释为说明理由，比为只作推比，收为材料收起，空为未列。')+
   ledger([['固定',tastes[k]+'味',r?'另据取义':'五味常配'],
    ['例',shown?slot.word:sentence,!h&&shown&&k!==2?'位置依既有分项整理，不能说每格都详述了理由。':'',shown],
    comment&&['解释',explain[h],!h?'外层换位不会改写内层的名称。':'脏内特点、材料例与味名不能相互搬填。'],
    guess&&['推比','同一行的相邻格也有相同说明吗？',done?explainOnly:'须回到所问的那一格。'],
    h===1&&o===0&&['另问','肝对其他脏的影响另有说明，不能从本脏特点外推。']]),
  questions:[first,answer],
  before:'上方选定一味，第一问始终按味的口径。第二问沿选中的格子查举例。空格不表示禁忌。',
  instruction:'点格后交换横纵，再切换外层排法。试着撤掉举例，最后只让推比留在图中。',
  after:'可查到原有举例，也要把举例和解释分开。格位不增加归经、效用或适用依据。',
  sources:['PARWLCM3Q','PAR9C2727','PBRZ729LY',['PAR2T9CK9','ARZD3Y29'],'PAR734T5T',...(slot.source?[slot.source]:[]),...(h===1&&o===0?[['PARRWG97R','ARJPUVHN']]:[])],
  witnesses:['Q12.3 味与归经','R40.1 层次','R40.2 限制',...(h===2?['R40.0 查格']:[]),...(h===1&&o===0?['M1.0 对外另问']:[])],
  links:[reading('原位看两套表头',213,{taste:k,organ:o,inner:i,rule:r,kind:h,shown:Number(shown)}),
    reading('回到味的再分',61,{tab:1,taste:k,sub:i})],
  quiz:['只有解释没有该格的实例，能把邻格的材料填来吗？',['能','留空','写成禁忌'],1,'相似之处可供提问，不能移来邻格的例子。']}
}
export const slotEvidence=caseLesson(250,{taste:2,organ:0,rule:0,kind:0,inner:1,flip:0,mask:7},problem,
 s=>({taste:(s.taste+1)%5,inner:(s.inner+1)%5,kind:(s.kind+1)%4,rule:1-s.rule}),
 '药象与方意',['传统分类的解释和推比有别。','材料例、脏的特点、味的例子分层查询。','转置只动坐标，换排法要认准外层。','没有举例就不补例，不据此选用。'],
 (s,key,n)=>key==='square'?{[rowKey(s.kind)]:Math.floor(n/5),inner:n%5}:undefined)
