import {names,row,group,pick,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,gold,rose,ink,mint,blue} from './timeAtlasSeminarKit.js'

const seasons=['春','夏','长夏','秋','冬']
const heavens=['甲乙','丙丁','戊己','庚辛','壬癸']
const hours=['平旦、日出','日中','日昳（未时），另列辰、戌、丑、未时','下晡（申时）','夜半']
const tie=['木在本位','木生火 · 我生','木克土 · 我克','金克木 · 克我','水生木 · 生我']
const texts=[['起','愈','缺项','甚','持'],['旺','休','囚','死','相']]
const comments=[
 ['本位，作者读作有起色。','转述把我所生的夏列在前。','表 448 上行明确写缺项，不能借下格的囚补成经文。','秋金克木，表里用“甚”。','冬水生木，转述取相持的意思。'],
 ['时与木相当，在此称旺（王）。','木生火，所生在时，木为休。','木克土，书中依我克一项记囚。','木受金克，死是这一套强弱用词，不指人的生死。','水生木，生我之时，木为相。']
]
const examples=[
 ['肝气郁结','大体相合',['木升，作者以条达解春','从开散解释夏','', '从收束解释秋','寒凝与水生木并提，作者保留犹疑']],
 ['肝火上炎','方向相反',['加上木升，作者反问原说','作者改问火会否更盛','','转看秋凉与降','转看寒与藏']],
 ['寒凝肝脉','部分相合',['春暖仍有寒，作者有保留','借暑热释寒散','','区分略增和甚','作者以寒逢寒提出相反看法']]
]
// 按四个独立材料编号区分来源，未提及的项目留空。
const excerpts=[['持','起','愈','—','甚'],['甚','持','起','愈','—'],['—','甚','持','起','愈'],['愈','—','甚','持','起']]
export const seasonalEvidence={seasons,texts,examples,excerpts}
const moments=c=>c.clocks?.length?c.clocks:c.clock?[c.clock]:[]
function sourceButtons(c){
 const a=moments(c)
 return a.length?group('从时序带入四季列 · 长夏单独选',a.map((s,i)=>pick('useTime',i,(a.length>1?'AB'[i]+' · ':'')+s.term.name+' → '+seasons[s.seasonOrgan])).join('')):''
}
function matrix(s,rows,labels){
 let svg=''
 const pins=[]
 rows.forEach((a,i)=>{
  const y=91+52*i
  svg+=text(30,y,labels[i],s.source===i?gold:mint,13)
  a.forEach((word,j)=>{
   const x=87+51*j,is=j===s.season
   if(is)svg+=line(x,y-44,x,y-17,gold,2)
   svg+=circle(x,y,19,is?gold:ink,is?'#423926':'#102e31')+text(x,y,word,word==='缺项'||word==='—'?rose:is?gold:mint,word.length>1?13:17)
  })
 })
 seasons.forEach((l,j)=>pins.push([87+j*51,30,'season',j,l,j===s.season,48,gold]))
 return figure('按春夏长夏秋冬对位，从同一列比较上下两行',72+52*rows.length,svg,pins)
}
function alignment(s,c,controls){
 const {season:j,source:i}=s
 const r=c.bookLessons.get('R13')
 return {title:seasons[j]+' · 法时 '+texts[0][j]+' / 休王 '+texts[1][j],
   controls:controls+row('固定肝木 · 选解读层次','source',['书中转述','休王比较'],i,2)+sourceButtons(c),
   plot:matrix(s,texts,['法时','休王'])+compare('表 310 · '+seasons[j]+' · '+'木火土金水'[j],heavens[j]+' / '+hours[j],'表 448 · '+tie[j],comments[i][j]),
   caption:j===2?'表 310 土栏还列辰、戌、丑、未月。此页不从节气换算长夏。':'点上方季节列。每一列是比较条件，横读不表示病程。',
   bodyText:'对读夏与冬。'+(i?'休王以生我之相在我生之休前。':'作者归纳法时以我生之愈在生我之持前。')+'合看两套用词，保留分歧。',
   contrast:'表里讨论肝木与时令的关系。「死」是休王中的气势用词。这里不能用日期预测个人病程。',
   refs:i?'AK3G4PCC、AKZTVHJ2、AKUZWWKD · 表 448 续表与休王　AK3VNDFC · 表 310':'AK3VNDFC、AKQERAJA、AKZTVHJ2 · 表 310、表 448 上行',
   teachers:[original('R13',i),original('R12',0)],
   ...across([reading('保留'+seasons[j]+' · 换前提',27,{tab:1,season:j}),reading('肝木 · 疏泄取象',26,{tab:2}),reading('作者怎样保留意见',27,{tab:3,season:j})]),
   quiz:['长夏这一列应怎样抄读？',['两行都填囚','法时缺项，休王囚'],1,'上行为本书所列的法时例，下行采用另一种分类。']}
}
export function trials(s,c,controls){
 const {season:j,caseNo:i}=s
 const [name,result,notes]=examples[i],r=c.bookLessons.get('R12')
 const labels=['大体相合','方向相反','部分相合']
 const branches=labels.map((x,k)=>{
  const y=47+k*55,color=i===k?gold:ink
  return path('M50 100 C95 100 73 '+y+' 113 '+y,color,i===k?3:1.2)+text(158,y,examples[k][0],i===k?gold:mint,13)+text(267,y,x,i===k?gold:mint,13)
 }).join('')
 return {title:name+' · '+seasons[j]+'的讨论',
   controls:controls+row('保留季节，改看作者设例','season',seasons,j,5)+row('按证分读','caseNo',examples.map(t=>t[0]),i,1),
   plot:figure('同一肝木题在三种前提下的全段比较',199,branches+circle(42,100,28,mint)+text(42,100,'肝木',gold)+text(267,14,'全段关系',blue,12))+
     compare('法时 · '+seasons[j],texts[0][j],'作者设例 · '+seasons[j],notes[j]||'原段未单列长夏')+evidence(r,i+1),
   caption:'右列概括全段。换季节只读该格，不把全段评价移到每一格。',
   bodyText:'三例仍在讨论肝。作者在「'+name+'」下与原有说法作比较，总体判断为'+result+'。'+(notes[j]?notes[j]+'。':'长夏在这里留空。'),
   contrast:'这里呈现作者的论证过程。未经个体观察，不能由一则例子推断病势，更不能把这三例套到其他四脏。',
   refs:i?'AKH6PW8Q · 设例　AK3VNDFC · 对照':'AKUZWWKD、AKH6PW8Q · 设例　AK3VNDFC · 对照',teachers:[original('R12',i+1),original('R13',2)],
   ...across([reading('回到'+seasons[j]+'列',27,{season:j}),reading('看条件检验',26,{tab:3,limit:1})]),
   quiz:['为何保留同一季节还要换三例？',['比较前提','预测个人'],0,'季节相同，所取的证与解释方向仍会变化。']}
}
function others(s,c,controls){
 const i=s.other,j=s.season,name=names[i+1],a=excerpts[i]
 return {title:name+' · '+seasons[j]+' · '+(a[j]==='—'?'未列':a[j]),
  controls:controls+row('只查本书转引','other',names.slice(1),i,4),
  plot:matrix({...s,source:i},excerpts,names.slice(1))+compare(['ARZZ7WUK','ARPXAS64','ARED96FW','ARC444CE'][i],name+' · '+seasons[j]+' · '+a[j],'对照原段','横线表示本段未列'),
  caption:'按季节重排转引中的字。此处不附加休王推演或肝的三例。',
  bodyText:'分别查看四脏的时令说法。选中一个季节，可以把这一列的判断逐项比较。',contrast:'这些用字是文献索引。空位没有补词，不代表其他材料也没有讨论。',
  refs:'AKQERAJA · 四段转引，编者重排',teachers:[original('R13',2)],
  ...across([reading('换题 · 查'+name+'的主职',13,{organ:i+1,role:0})]),
  quiz:['图上的横线怎样读？',['这段未列','其他书也没有'],0,'先限定所读段落。']}
}
function critique(s,c,controls){
 const r=c.bookLessons.get('R13')
 return {title:'提问、推论与保留意见',controls,plot:figure('同一问题允许两套不同的回答',190,
   line(160,47,77,94)+line(160,47,243,94)+line(77,106,160,148)+line(243,106,160,148)+text(160,27,'脏气如何与时令同读',gold,17)+
   text(77,100,'法时 · 我生优先',mint)+text(243,100,'休王 · 生我优先',blue)+text(160,167,'问前提，保留分歧',gold))+
   evidence(r,2),caption:'同一个问题可以保留两条论证。作者对两种排序另有取舍。',
   bodyText:'作者认为休王的排序更合其生克逻辑，同时保留了经典提出时令问题的价值。再举三例，说明仅以脏名推演的限制。',
   contrast:'作者取舍、转引原文、编者重排分开标记。这里没有把二者换算成个人风险。',
   refs:'AKGAD9SR、AK3G4PCC、AKZTVHJ2、AKUZWWKD、AKH6PW8Q、AK8E7Y95、AKW93FEL · 两点质疑、变通与讨论',teachers:[original('R13',2),original('R32',3)],
   ...across([reading('读表 448',27,{season:s.season}),reading('换材料 · 取象的边界',26,{tab:3})]),
   quiz:['肯定经典提出的问题，是否须同意每一个推论？',['必须','可分别讨论'],1,'回看材料，核对前提和论证范围。']}
}
export const seasonal={
 version:27,initial:{tab:0,season:1,source:0,caseNo:0,other:0},
 change(s,k,n,c){if(k==='useTime')s.season=moments(c)[n].seasonOrgan;else s[k]=n},
 render(s,c){return [alignment,trials,others,critique][s.tab](s,c,tabs(['法时与休王','肝的三例','另四脏原段','如何读异说'],s.tab))}
}
