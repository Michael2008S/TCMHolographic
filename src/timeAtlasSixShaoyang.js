// Prompt: prompts/six-shaoyang.prompt.md

import {sixSlots} from './timeAtlasSixWindowsData.js'
import {places} from './timeAtlasSixSpatial.js'
import {fresh,practise,quiz} from './timeAtlasSixRecheck.js'

export const modes=['三表辨窍','单双取象','两段脉文','撤去再答']
export const exercises=[
 {task:'此处的两目分计两项。',items:['这一组是两目。','按九窍表把左右分开数。'],remove:1,correct:[0,2],why:'还知道部位，缺少计数规则。',lookup:{table:2}},
 {task:'舌是九窍中另列的一孔。',items:['九窍表不把舌另列为孔。','五窍表以舌联系心。'],remove:1,correct:[1,1],why:'否定这句话的材料还在。',lookup:{table:2,point:5}},
 {task:'眼前的图是泰。',items:['上卦为坤。','下卦为乾。'],remove:0,correct:[0,2],why:'只有下卦，不能定六画。',lookup:{mode:1}},
 {task:'换卦后，双组也移到下排。',items:['改的是上下卦。','双组仍在上排。'],remove:0,correct:[1,1],why:'双组位置未变，仍有明文。',lookup:{mode:1,flip:true}},
 {task:'这一段把转入少阳和沉紧写在一起。',items:['本段脉语为沉紧。','同段先说太阳未解，接着转入少阳。'],remove:1,correct:[0,2],why:'留下脉语，转入的前情已经撤去。',lookup:{mode:2,ask:1}},
 {task:'本段脉语为弦细。',items:['这一段写到头痛。','还写到发热。'],remove:1,correct:[2,2],why:'两份材料都没有写脉。',lookup:{mode:2,pulse:[false,true]}}
]

const slot=[...sixSlots.少阳]
export function startShaoyang({branch},shape){
 return {kind:'sy',name:'少阳',branch:slot.includes(branch)?branch:slot[0],
   mode:shape==='泰'||shape==='否'?1:0,table:0,point:2,cover:false,
   nose:true,symbol:true,flip:shape==='否',
   lead:[true,true],pulse:[true,true],ask:0,theory:false,answer:null,...fresh()}
}

// Keep the selected site even when the next table omits it. Only the three
// outline sites have a gesture and a sensation to carry into the spatial view.
export const points=[...places.map(p=>p.site),'耳','鼻','舌','前阴','后阴']
const readings=['借苦味说火','借近火易干作比','借动摇比风火']
const doubles=['耳','目','鼻'],singles=['口','前阴','后阴']
export const tables=[
 {label:'三窍',unit:'提纲部位',entries:places.map(p=>[p.site,p.site+'的开合',1])},
 {label:'五窍',unit:'五脏联系',entries:['心与舌','脾与口','肺与鼻','肾与耳','肝与目'].map(v=>[v.at(-1),v,1])},
 {label:'九窍',unit:'分开计数',entries:[
   ...doubles.map(site=>{
     const part=site==='鼻'?'鼻孔':site
     return [site,'左'+part+'、右'+part,2]
   }),
   ...singles.map(site=>[site,site==='口'?'一口':site+'一处',1])
 ]}
]
export function selectedSite(s){
 const part=points[s.point],table=tables[s.table]
 const [,detail,count]=table.entries.find(([site])=>site===part)||[part,'本表没有这一栏',0]
 const place=s.table===0&&places[s.point]
 const visible=place&&!s.cover
 return {part,detail,count,table,action:place?.act,
   sense:visible?place.word:null,reading:visible?readings[s.point]:null}
}

export function groups(s){
 const pairs=s.nose?doubles:doubles.slice(0,-1)
 return {pairs,singles,count:2*pairs.length+singles.length}
}
const canDraw=s=>s.symbol&&s.nose
// In the Yi model the first three bits encode the LOWER trigram.
// The drawing, its label and the transported six lines share one source.
export function groupFigure(s,context){
 if(s.mode!==1||!canDraw(s))return
 const seq=s.flip?context.hex('坤','乾'):context.hex('乾','坤')
 return context.describe(seq)
}
export function shaoyangDestination(s,id,context){
 if(s.kind!=='sy'||id!=='syLab')return
 const figure=groupFigure(s,context)
 if(figure)return {section:5,seq:figure.seq}
}

const passages=[
 {prior:'伤寒一段写到头痛、发热。',sign:'弦细'},
 {prior:'原有太阳病未解，随后转入少阳。',also:'还写胁下硬满、干呕而吃不下、寒热往来，未用吐下。',sign:'沉紧'}
]
export function pulseRows(s){
 return passages.map(({prior,also,sign},i)=>({
   prior:s.lead[i]?prior:null,also:s.lead[i]?also:null,sign:s.pulse[i]?sign:null
 }))
}

export function shaoyangQuiz(s){
 if(s.mode===0){
   const {count}=selectedSite(s)
   return quiz('按当前表，所选部位计几项？',['一项','两项','本表不列'],
     [['提纲按部位归类。','这里按五脏联系各计一项。','单列一处，只计一项。'][s.table],
       '这一组分左右，各计一项。','未列这一项，不能向别表借。'],count?count-1:2)
 }
 if(s.mode===1)return quiz('按眼前的单双取象，卦图能读成什么？',['泰','否','依据不足'],
   ['上坤下乾，按这次取象读泰。','上乾下坤，按这次取象读否。','取象和六组材料要同时具备。'],
   canDraw(s)?Number(s.flip):2)
 if(s.mode===2)return quiz('甲乙'[s.ask]+'段的两格还剩哪些？',['两格齐全','只剩脉语','只剩前情','两格都缺'],
   ['两格都有文字，可以在本段合读。','只有脉语，不能借另一段补前情。','只有前情，不能借另一段补脉语。','所查两格都已撤去。'],
   (s.lead[s.ask]?0:1)+(s.pulse[s.ask]?0:2))
}

export function changeShaoyang(s,id){
 if(typeof id!=='string')return s
 const update=patch=>({...s,...patch,answer:null})
 const mode=/^syMode([0-3])$/.exec(id)
 if(mode)return +mode[1]===s.mode?s:update({mode:+mode[1],...fresh()})
 if(s.mode===3)return practise(s,id,exercises)
 if(s.mode===0&&id==='syCover'&&selectedSite(s).action)return update({cover:!s.cover})
 if(s.mode===1){
   if(id==='syNose')return update({nose:!s.nose,flip:false})
   if(id==='sySymbol')return update({symbol:!s.symbol,flip:false})
   if(id==='syFlip'&&canDraw(s))return update({flip:!s.flip})
 }
 if(s.mode===2&&id==='syTheory')return update({theory:!s.theory})
 const match=/^(olHour|syAnswer|syTable|syPoint|syLead|syPulse|syAsk)([0-7])$/.exec(id)
 if(!match)return s
 const i=+match[2]
 const select=(page,field,options)=>s.mode===page&&i<options.length&&i!==s[field]?update({[field]:i}):s
 const toggle=field=>s.mode===2&&i<passages.length?update({[field]:s[field].map((v,j)=>j===i?!v:v)}):s
 switch(match[1]){
  case 'olHour':return slot[i]&&s.branch!==slot[i]?{...s,branch:slot[i]}:s
  case 'syAnswer':return shaoyangQuiz(s).labels[i]&&s.answer!==i?{...s,answer:i}:s
  case 'syTable':return select(0,'table',tables)
  case 'syPoint':return select(0,'point',points)
  case 'syLead':return toggle('lead')
  case 'syPulse':return toggle('pulse')
  case 'syAsk':return select(2,'ask',passages)
 }
}

export function shaoyangLookup(s){
 if(s.mode!==3||!s.shown)return s
 const start=startShaoyang(s)
 const {pulse,...selection}=exercises[s.at].lookup
 return {...start,...selection,pulse:pulse?[...pulse]:start.pulse}
}
