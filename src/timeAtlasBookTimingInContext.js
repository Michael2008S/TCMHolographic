import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger,sources,on} from './timeAtlasSeminarInquiry.js'
import {fragmentPlate} from './timeAtlasBookFormulas.js'

const times=['明说有外邪','另论未感时','未说明时点']
const roles=['疏散外邪','借升散谈护表']
const texts=[
 '常见方解从散的一面讨论防风。题中提及外邪，才有这一问的条件。',
 '另一个解释先把时点换到未感之时，再从升散与卫外的联系说明这个角色。',
 '没有给出时点。先查方论在讨论哪一种情形，不能凭名字选解释。'
]
function timing({moment:i,note:k}){
 const name=fragmentPlate(1,1).label
 const art=roles.map((a,j)=>{
   const x=81+158*j,t=i===j?mint:blue
   return (i===j?arrow(160,55,x,101,t):line(160,55,x,101,ink,1,'stroke-dasharray="4 6"'))+
    tag(x,127,a,t,144)+text(x,172,i===j?'本问可读':'待核前提',t,14)
 }).join('')
 return {title:'玉屏风散 · '+name+' · '+times[i],
  controls:row('固定同一味，换问题卡','moment',times,i)+row('标出接下来要核的内容','note',['时点','方中分工','另一个解释'],k),
  plot:figure(name+'不变。实箭头表示题中给了前提，虚线表示待查。',200,tag(160,30,name,gold,101,17)+art)+
   compare('当前说明',texts[i],'我的待核项',['时点','方中分工','另一个解释'][k]),
  caption:'两种方解按所问条件分开讨论。虚线不表示已否定。',bodyText:texts[i],
  contrast:'时点只区分文献语境，不能用来决定用药，也不表示已经证明预防效果。',
  bids:['BRTDPUN5 BRBB8K3T BRSSXUG9','BRTQ25PY BRTB4FDV BRMJA8SN BR3CHRM4','BRBB8K3T BRSSXUG9 BRJSC8HK'][i],
  quiz:['现在有哪一条理由具备所需的时间前提？',[...roles,'两条都待查'],i,texts[i]],
  links:[reading('带题到原有方意图',42,{tab:1,fragment:1,part:1,wordsOn:1}),reading('另看方图答辩',96,{tab:2})]}
}
function evidence({mask:b,question:i}){
 const labels=['卫气达表','清肃异物','合看卫外'],why=['由宣发表述','由肃降表述','还要查元气与卫气各自的职分']
 const axes=['宣发','肃降','卫外']
 return {title:'宣肃与卫外 · '+labels[i],controls:row('这一次问什么','question',labels,i)+sources('分别保留材料',b,axes),
  plot:ledger(labels.map((name,j)=>[name,on(b,j)?why[j]:'待查',i===j?'当前提问':'',on(b,j)])),
  caption:'宣、肃分别有自己的对象，不把二者画成同一物往返。',bodyText:'先回查三种说明，各自的分工不依赖防风的角色。',
  contrast:'卫外的传统说法不能验证任何方的实际效果。',bids:'BR3CHRM4 BRTGY8CD BRT8V7AP BRWLCW3U BR2KM4CE',
  quiz:['所选问题有哪项材料仍在？',[...axes,'还缺这一项'],on(b,i)?i:3,why[i]+'。'],
  links:[reading('达表和清肃分别核对',98,{object:2}),reading('卫气与开合',69,{tab:1})]}
}
const examples=['营卫与收散','温脾与统血']
const hints=['先查两组收与散在方中如何配合。','先查为何要给反向的一面加上制约的解释。']
function transfer({other:i,check:k}){
 return {title:'换一张图 · '+examples[i],controls:row('改读另一组方意','other',examples,i,2)+row('回查这张图的角色','check',['暂不接线','另核本例'],k,2),
  plot:ledger([['前例角色','不带入'],['这一例',examples[i]],['本例依据',k?hints[i]:'待核','',!!k]]),
  caption:'回到原题可恢复原先作答。切换本例会收起上一条角色说明。',bodyText:'主旨或对象改变时，先前的分工不能自动接到新图。',contrast:'只讨论方解的理由，不作等效判断或替换建议。',
  bids:(i?'BRSSXUG9 BRJSC8HK':'BRH5TRGY BRSSXUG9 BRJSC8HK'),
  quiz:['新图中还可以沿用原方的角色吗？',['能直接套用','另查本例'],1,hints[i]],
  links:[reading('带着待核项去答辩',96,{tab:2}),i?reading('读被质疑的推论',131,{tab:1}):reading('复看收与散',65,{layer:1})]}
}
export const timingInContext=studio(132,{moment:2,note:0,mask:7,question:0,other:0,check:0},'PBRBB8K3T PBR3CHRM4 PBRTGY8CD PBRT8V7AP PBRWLCW3U PBR2KM4CE PBRH5TRGY PBRSSXUG9 PBRJSC8HK',
 'F10.2 F10.3 lungs.0 qi.12 qi.13 R32.3 R38.1',[
 ['时点与角色',timing],['宣肃证据',evidence],['换图重核',transfer]
],(s,k,n)=>{
 if(k==='other'&&n!==s.other)s.check=0
 if(k==='moment'&&n!==s.moment)s.note=0
 s[k]=n
})
