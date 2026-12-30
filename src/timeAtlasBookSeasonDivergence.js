import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {names,figure,line,text,circle} from './timeAtlasStudyKit.js'
import {seasonalEvidence} from './timeAtlasBookSeasons.js'
import {ledger,tag} from './timeAtlasSeminarInquiry.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'

const {seasons,texts,excerpts,examples}=seasonalEvidence
const frames=['休王一栏','换一脏','土与季末','加入设例']
const places=['前一分钟','交节时','后一分钟']
const terms=['同位','我生','我克','克我','生我']
const side=(o,i)=>terms[(i+5-o)%5]
const at=(s,c)=>s.special?2:c.calendar.atTerm(2026,s.solar,(s.edge-1)*60000).seasonOrgan
const label=(o,i,r)=>{
 const word=r?(o?'—':texts[1][i]):o?excerpts[o-1][i]:texts[0][i]
 return word==='—'||word==='缺项'?'未列':word
}
function move(s,patch,c){
 if(s.lock!==2)return patch
 const diff=at({...s,...patch},c)-at(s,c)
 return {...patch,organ:(s.organ+5+diff)%5}
}
function twoColumns(left,right,n,done){
 let svg=text(70,16,'甲栏',mint)+text(250,16,'乙栏',gold)
 for(let j=0;j<5;j++){
   const y=54+j*48
   svg+=tag(68,y,left[j],mint,124,14)+tag(252,y,right[j],gold,124,14)
   svg+=done&&n===j?circle(160,y,19,gold,'#513d27')+text(160,y,'先',gold):text(160,y,'一二三四五'[j],blue,13)
   if(j<4)svg+=line(68,y+18,68,y+30,mint)+line(252,y+18,252,y+30,gold)
 }
 const spoken=['分期','主体','相对关系','读法','所列用语'].map((field,i)=>
   field+'，甲为'+left[i]+'，乙为'+right[i]+(done&&n===i?'，从此处分开':'')).join('。')
 return figure('两栏从上到下。'+spoken+'。',273,svg)
}
function problem(s,c){
 const {mode:m,organ:o,trial:k,special:b,lock:h,solar:z,edge:e}=s
 const i=at(s,c),p=m===1?(o+1)%5:o,quarter=Math.floor(z/6),slot=z%6
 const a=label(o,i,0),d=label(p,i,m===0),pair=!o&&(i===1||i===4)
 const point=b?'长夏单列':c.calendar.terms[z].name+' · '+places[e]
 const examplesHere=m===3&&!o&&i!==2
 const note=examplesHere?examples[k][1]:'未列对应例'
 const left=[seasons[i],names[o],side(o,i),'法时',a]
 const right=m===2?['季末另问',names[o],'另查','法时','暂不换算']:
  [seasons[i],names[p],side(p,i),m===0?'休王':m===3?'另加条件':'法时',m===3?(examplesHere?examples[k][0]:'条件未列'):d]
 const start=[3,1,0,3][m]
 const ask=decide('change'+m,'两条读法从第几步起分开？',[2,1,0,2][m],[
   ['第一步','改看季末，先变的是季节怎样划分。'],['第二步','时点相同，先检查拿哪一脏作主体。'],['第四步','前面三步相同，再换比较次序或加入设例。']],1)
 const check=m===0?decide('ranking'+i+o,'两格都列出了吗？本季是否恰在两端换序之中？',a==='未列'||d==='未列'?2:pair?1:0,[
   ['齐备未换序','同一季的两套用词各有语境。'],['夏冬换序','肝木在夏为我生，在冬为生我。两种排法把不同一端放在前面。'],['有格未列','当前材料不足，别从别脏或相邻格借字。']]):
   m===3?decide('case'+i+o+(examplesHere?k:''),'设例能放在这里吗？',examplesHere?0:1,[
    ['另核条件','设例另加了前提，不改写法时原列。'],['此处缺例','三种设例只在有讨论的肝例季段使用。'],['改写历表','条件变化不改变交节时点。']],i):
   decide('cell'+i+o+m,'先检查分期，再看有无空格。怎样核对乙栏？',m===2?0:a==='未列'||d==='未列'?2:1,[
    ['须另定分期','另按季末谈土，缺少与原列逐日换算的条件。'],['按新主体查','相对关系要重算，用词要去新主体的法时栏找。'],['有格未列','分脏记录有缺项。不能从另一个主体补格。']],p)
 const q=options(s,['lock','甲栏锁定一项',['时点','主体','相对关系']])
 const dial=options({...s,quarter,slot},['special','共用指针',['四立分季','单列长夏']],...b?[]:[
  ['quarter','选择一段',[...'春夏秋冬'],4],['slot','节气位置',c.calendar.terms.slice(6*quarter,6*quarter+6).map(t=>t.name),3],['edge','交节边界',places]])
 return {focus:point,subject:'同季对读，定位分歧',
  controls:q+(h===0?options(s,['organ','在此时点换主体',names,5]):dial)+
   options(s,['mode','乙栏改用哪一项',frames,2],...(!o&&m===3&&i!==2?[['trial','只换设例',examples.map(x=>x[0])]]:[]),['weather','当次天气另记',['未记录','另记有雨']]),
  diagram:done=>detail(point+' · '+['时点固定，可换主体','主体固定，可移指针','关系固定，移指针会连带换主体'][h])+
   twoColumns(left,right,start,done)+ledger([
    ['两端',!o?'肝木 · 夏为我生，冬为生我。':'请在本脏的记录中查字。','法时看我生在先，休王看生我在先。'],
    m===2&&['配土','长夏单列和四季之末另读，不能直接互换日期。'],
    m===3&&['设例',examplesHere?examples[k][0]+' · '+seasons[i]:note,examplesHere&&done?'整例讨论为'+note+'，仅作另问，不能逐季套用。':'不把条件推到未列的格子。'],
    ['天气',s.weather?'课堂另记当时有雨':'未记录','两栏均不由天气改字。']]),
  questions:[ask,check],
  before:'从上到下对比分期、主体、相对关系、采用的读法和最后一格。日历只负责分期。',
  instruction:'固定肝，比较夏冬。再把乙栏换成季末读法，最后试着锁住关系，看看哪个主体跟着变。',
  after:'两套词不能折成同一个分数。休王的死是传统分类用字。肝例讨论附加条件，不能用于个人病程预测。',
  witnesses:['R13.2 讨论边界',...(!o?['R12.0 法时','R13.0 两端顺序','R13.1 五行休王']:[]),...(b?['Q24.0 长夏']:[]),
   ...(m===2?['Q24.2 季末']:[]),...(examplesHere?['R12.'+(k+1)+' 另设条件']:[])],
  sources:['PARZZ7WUK','PARFQHP8P',...(!o?['PAR7H3NWZ','PARKRGNB5','PARUZ99J9','PAR6NMQCF']:[]),...(b?[['PBR3H37FH','BRT2ERLR']]:[]),...(m===2?['PBRGXFZVR']:[]),
   ...(examplesHere?[[['PARX53QU8','ARU9S5M6'],['PARDN5JMW','ARQ4SGPT'],'PAR7L4XJU'][k]]:[])],
  links:[reading('按本脏查行',126,{organ:o,season:i,tab:examplesHere?2:1,caseNo:examplesHere?k:0}),
   b?reading('另看五季',27,{season:2}):reading('带时点回双轨',206,{solar:z,edge:e,organ:o,trial:examplesHere?k+1:0,lens:Number(m===0)})],
  quiz:['当次另记有雨，可改写法时的一格吗？',['可直接改','另列记录','只改休王'],1,'即时观察另列，分期和两种读法各有条件。']}
}
export const seasonDivergence=caseLesson(243,{solar:6,edge:1,organ:0,special:0,lock:1,mode:0,trial:0,weather:0},problem,
 (s,c)=>({mode:(s.mode+1)%4,...(s.lock===0?{organ:(s.organ+1)%5}:move(s,{special:0,solar:(s.solar+6)%24},c))}),
 '读图与比较',['两种传统读法平行核对。','时点用课堂历例，四季之外保留一格长夏。','先认主体与方向，再分排法和另设条件。','有缺项就留空。时点与当次天气分开。'],
 (s,k,n,c)=>{
   if(k==='quarter')return move(s,{solar:n*6+s.solar%6},c)
   if(k==='slot')return move(s,{solar:s.solar-s.solar%6+n},c)
   if(k==='edge'||k==='special')return move(s,{[k]:n},c)
 })
