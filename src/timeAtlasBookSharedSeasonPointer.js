import {names,figure,text,line,circle} from './timeAtlasStudyKit.js'
import {seasonalEvidence} from './timeAtlasBookSeasons.js'
import {tag,ledger} from './timeAtlasSeminarInquiry.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const {seasons,texts,examples,excerpts}=seasonalEvidence
const frames=['法时','休王','主气']
const edges=['前一分钟','交节时','后一分钟']
const asides=['收起','日内类比','隔六位','阶段比方']
const trials=['只留脏名',...examples.map(x=>x[0])]
const sides=['本位','我生','我克','克我','生我']
const readings=[
 ['问伸展','再问开散','','看收束','两面待核'],
 ['升势再问','火势再问','','看凉降','看寒藏'],
 ['暖寒并看','看暑与寒','','轻重有别','再遇寒意']
]
const discussions=[
 ['春季重在能否舒展。','这里借夏季的开散作解释。','','此处把秋季的收束作为对照。','冬季同时谈凉寒和滋养两面，保留疑问。'],
 ['同样在春，升发也可以成为反问的条件。','本例要追问火势是否会随暑热增强。','','此处从清凉和向下转问。','着眼于冬季的寒和闭藏。'],
 ['虽有暖意也可能留寒，例中有所保留。','用暑热解释寒意消散。','','程度略有不同与明显加重需要分辨。','这个条件与冬寒并提，另提出反问。']
]
const words=(o,i)=>o?[excerpts[o-1][i],'—']:[texts[0][i],texts[1][i]]
const value=x=>x==='—'?'未列':x
function position(o,i,l,k,cal){
 if(l===2){
   const pick=j=>[cal.qiNames[j]+'气','由大寒起的每四个节气合为一步，注意交界采用哪一格。']
   return question('step'+k,'只看主气下轨，落在哪一步？',k,pick(k),pick((k+1)%6),pick((k+5)%6))
 }
 const label=value(words(o,i)[l])
 const why=o?l?'本栏没有这份对读材料。':'按本脏自己的法时记录看，未列也照留。':
   '此列是'+seasons[i]+'。'+(l?'休王把生我一方排得更靠前。':'法时在比较中把我生一方排得更靠前。')
 const other=(l?['休','相','旺','未列']:['起','愈','持','甚','未列']).filter(x=>x!==label)
 const offset=((o&&l?0:i)+o)%other.length
 const wrong=j=>[other[(offset+j)%other.length],'核对当前主体、方法和季段这三个条件。']
 return question('season'+o+l+(o&&l?'':i),'按'+names[o]+'的'+frames[l]+'栏，本季应读哪一格？',o+l+(o&&l?0:i),
   [label,why],wrong(0),wrong(1))
}
function check(o,i,j){
 if(o||!j)return question(o?'other'+o:'absent','本例能按哪种设定继续？',o+1,
   [o?'不移用':'先补条件',o?'这三种设例专为肝而设，别脏未提供同等记录。':'只给脏名，缺少判别设例的条件。'],
   [o?'照搬肝例':'默认肝火','历法和名称都补不出这条条件。'],['可定个人变化','没有个人资料。'])
 const notes=readings[j-1]
 const choose=k=>[notes[k],'要先把问题移至'+seasons[k]+'季。']
 const answer=notes[i],order=[0,1,3,4],at=order.indexOf(i)
 const why=discussions[j-1][i]
 return question('trial'+i+j,'只核下方设例，本季另问哪一面？',j+i,
   [answer,why+'整例的评价不能移作个人结论。'],
   choose(order[(at+1)%4]),choose(order[(at+3)%4]))
}
function art(t,cal,done,l){
 const x=j=>10+j*12.5
 let svg=''
 for(const [name,y,count,span,start]of [['四时',46,4,6,0],['主气',111,6,4,-1]]){
   for(let j=0;j<count;j++){
     const index=span===6?t.season:t.k,tone=index===j?gold:mint
     const label=span===6?'春夏秋冬'[j]:!done&&l===2&&index===j?'？':cal.qiNames[j]
     for(const base of [start+j*span,start+j*span+24]){
       const a=Math.max(base,0),b=Math.min(base+span,24)
       if(a>=b)continue
       svg+=line(x(a)+1,y,x(b)-1,y,tone,4)
       svg+=text(x((a+b)/2),y+15,label,tone,12)
     }
   }
   svg+=text(160,y-28,name,blue,12)
   for(let i=0;i<24;i++){
     const p=x(i+.5)
     svg+=i===t.i?line(p,y-15,p,y-2,gold,2)+circle(p,y-15,3,gold,gold)
       :line(p,y-7,p,y-3,blue,1)
   }
 }
 const note='共用指针 · '+t.term.name+'，第'+(t.i+1)+'格。上轨每六格一季，下轨每四格一步，尾格与开头三格同组。'
 return figure(note,138,svg)
}
function problem(s,c){
 const {solar:z,edge:e,lens:l,trial:j,organ:o,aside:a}=s,cal=c.calendar
 const t=cal.atTerm(2026,z,(e-1)*60000),i=t.seasonOrgan,term=cal.terms[z].name
 const [left,right]=words(o,i),b=seasons[i]
 const notes=['','从一天的早晚比开合。只换尺度，不推个人时刻。',
   c.yi.cycle[0]+'与'+c.yi.cycle[6]+'在十二格上相隔六位。图上位置不是已过的月份。','借四时谈起、展、收、藏。图中阶段不规定练习日程。']
 const example=o?'此处没有配套设例':trials[j]
 const note=!o&&j?examples[j-1][1]+' · 整例评价':'先看题中给了什么'
 const truth=done=>ledger([['法时',done||l!==0?value(left):'待选',o?'按脏另查':'我生列在生我之前'],
   ['休王',done||l!==1?value(right):'待选',o?'有无另查':'生我列在我生之前'],
   ['设例',example,note],a&&['旁注',notes[a]]])
 return {focus:term+' · '+edges[e]+' · '+names[o],subject:'一个游标，两把历尺',
   controls:options({...s,quarter:Math.floor(z/6),slot:z%6},
     ['quarter','锁一组交节',['立春起','立夏起','立秋起','立冬起'],4],
     ['slot','换交节',cal.terms.slice(z-z%6,z-z%6+6).map(x=>x.name)],
     ['edge','时点',edges],['lens','第一问只核',frames],['organ','换主体',names,5],
     ...(!o?[['trial','第二问换条件',trials,2]]:[]),['aside','另看一种比方',asides,2]),
   diagram:done=>ledger([['时刻',cal.dateOf(t.ms)+' '+cal.clock(t.ms),t.term.name+' · '+b+' · '+sides[(i-o+5)%5]]])+
     art(t,cal,done,l)+truth(done),
   questions:[position(o,i,l,t.k,cal),check(o,i,j)],
   before:'同列两点标出所选时刻。上轨立春起，每六格一季。下轨大寒起，末格接开头三格，每四格一步。四时没有单切长夏。气势术语与日常字义分读。',
   instruction:'从交节前移到当刻，看哪一栏换格。只换设例，核对日历和两行原分类。旁注可收起。',
   after:'同一夏季，选法时或休王会读到不同的词。换设例是另一次提问。休王中的死只指传统分类，不涉及人的生死。',
   sources:[...(o?['PARZZ7WUK']:[['PAR6EFHGG','AR2QBKB6'],['PARFQHP8P','ARB2QWTT'],['PARAAG8HX','AR6WNDBC'],['PARSLLYZY','AR6DNBUK'],'PARUZ99J9',['PAR6NMQCF','ARUPFQUC'],['PARKRGNB5','ARE5376S'],'PAR9JTLZX']),
     ...(!o&&j?[[['PARX53QU8','ARU9S5M6'],['PARDN5JMW','ARQ4SGPT'],'PAR7L4XJU'][j-1]]:[]),...(!o&&!i?['PBRK2Q75Q',['PBR5EAMBY','BRBFBXBE']]:[]),
     ...(a===2?[['PARWLCNZL','AR9MJXWY']]:a===1?['PBR4RYM6N']:[])],
   witnesses:[...(o?['Q24.0 长夏另读']:['R12.'+j+' 设例条件','R13.0 法时次序','R13.1 休王次序','R13.2 问题与答案']),
     ...(a===2?['R30.2 对径另核']:a?['R30.3 刻度另核']:[])],
   links:[reading('带时刻回到两圈',178,{year:2,solar:z,edge:e,scale:Number(l===2)}),
     reading('同季换提问',126,{tab:j?2:1,organ:o,season:i,caseNo:j?j-1:0,source:Number(l===1&&!o)}),
     a?reading('对读不同尺度',124,{tab:1,spoke:0,scale:Number(a===3)}):
       reading('回看分脏材料',27,o?{tab:2,other:o-1,season:i}:{season:i,source:Number(l===1)})],
   quiz:['同一时点改看另一个肝例，哪项应重新核？',['交节时间','设例的理由','已有记录次数'],1,'变化的是题中条件，不是日历。']
 }
}
export const sharedSeasonPointer=caseLesson(206,{solar:6,edge:1,organ:0,trial:1,lens:0,aside:0},problem,
 s=>({solar:(s.solar+6)%24,lens:(s.lens+1)%3,trial:s.organ?0:(s.trial+1)%4}),'条件取象',[
 '两表是不同传统说法。肝的三例用于核对条件。','历法分期、分类用词和对例子的解释分别登记。','交节以课堂历例为准，一列换格并不要求另一列同时更新。','未载的格子留空。比方不能取代资料或生成个人推断。'
],(s,k,n)=>{
 if(k==='organ')return {organ:n,trial:0}
 if(k==='quarter')return {solar:6*n+s.solar%6}
 if(k==='slot')return {solar:s.solar-s.solar%6+n}
})
