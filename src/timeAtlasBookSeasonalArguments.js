import {names,row,figure,text,compare} from './timeAtlasStudyKit.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'
import {seasonalEvidence as data} from './timeAtlasBookSeasons.js'

const {seasons,texts,examples,excerpts}=data
const elements='木火土金水'
const rule=['法时','休王'],sides=['我生','生我']
const keep=(o,i)=>row('先固定主体','organ',names,o,5)+row('只换这一列','season',seasons,i,5)
const phrase=(o,i)=>['同位','我生','我克','克我','生我'][(i+5-o)%5]
const branch=(o,j)=>seasons[(o+(j?4:1))%5]
const order=(o,j)=>branch(o,j)+'先，'+branch(o,1-j)+'后'
const old=(o,i,r)=>o?reading('回到另四脏',27,{tab:2,other:o-1,season:i}):reading('肝木原课',27,{season:i,source:r})
const base=(o,i)=>o?excerpts[o-1][i]:texts[0][i]
function draw({organ:o,season:i,first:f}){
 const a=(o+4)%5,b=(o+1)%5
 const why=phrase(o,i),step=i===a?1:i===b?0:2
 return {title:names[o]+' · '+seasons[i]+' · '+why,controls:keep(o,i)+row('哪一向排在前','first',sides,f,2),
  plot:figure('箭头由生出的一端指向所生。中间是我。',152,
   tag(52,68,elements[a],mint,74)+arrow(95,68,116,68)+tag(160,68,names[o]+elements[o],gold,74)+arrow(203,68,224,68)+tag(268,68,elements[b],mint,74)+
   text(52,23,seasons[a],mint)+text(160,23,'主体',gold)+text(268,23,seasons[b],mint)+
   text(52,119,'生我',blue)+text(160,119,'本季看'+why,gold)+text(268,119,'我生',blue))+
   compare('试排两端',f===2?'把其中一向放在前面':order(o,f),'哪条规则',f===2?'先试排':rule[f]+'的先后读法'),
  caption:'只重排相生的两端，箭头方向仍按五行。换脏后重新排。',bodyText:'先说明谁是我，再问所选季节和我是哪一种关系。',contrast:'次序是解释之间的比较，不代表事情发生的先后。',
  bids:'ARAAG8HX ARZZ7WUK ARSLLYZY',quiz:['固定的这一季在两个箭头的哪一侧？',[...sides,'两侧都不是'],step,'本例属'+why+'。'],links:[old(o,i,0),reading('水木条件',83,{tab:2})]}
}
function tables({organ:o,season:i,source:r}){
 const term=base(o,i),gap=term==='—'||term==='缺项'
 const select=o?'':row('核哪种次序','source',rule,r,2)
 const word=gap?'未列':term
 return {title:names[o]+' · '+seasons[i]+' · '+(o?'分脏转述':rule[r]),controls:keep(o,i)+select,
  plot:ledger([['所在列',seasons[i]+' · '+phrase(o,i)],['法时',word,o?'分脏材料':'我生在前 · '+order(0,0),!gap],
    ['休王',o?'未另列':texts[1][i],o?'不从肝例补表':'生我在前 · '+order(0,1),!o]])+
   compare('此行可核',o?word:rule[r]+' · '+texts[r][i],'保留分歧',o?'其他脏逐项查所列材料':'夏和冬在两种次序中换位'),
  bodyText:'两行词各有语境，不能相加计分。休王的死是气势术语。',caption:'空格表示这份材料未列。',contrast:'不由某季推测个人病势。',bids:o?'ARZZ7WUK AR6EFHGG ARFQHP8P':'ARKRGNB5 ARSLLYZY ARAAG8HX AR9JTLZX',
  quiz:o?['本列有法时转述吗？',['有','未列'],gap?1:0,'这一格为'+word+'。']:['按'+rule[r]+'，哪一向排前？',sides,r,rule[r]+'的比较把'+sides[r]+'列在前。'],links:[old(o,i,r)]}
}
function trials({organ:o,season:i,caseNo:k}){
 const [name,result,notes]=examples[k],show=!o&&!!notes[i]
 const note=show?notes[i]:o?'没有对应的三例分支':'本例未论这一季'
 return {title:names[o]+' · '+seasons[i]+' · '+(o?'不移植':name),controls:keep(o,i)+(o?'':row('只换设例','caseNo',examples.map(x=>x[0]),k)),
  plot:ledger([['原列不改',base(o,i)],['设例',o?'此处不补':name],['仅看本季',note,'',show],['整例评价',o?'留空':result,'',!o]]),
  caption:'分歧只落在这一个设例。整例的评价不能逐季套用。',bodyText:note+'。',contrast:'一例所合不能折算命中率，也不能由脏名推断虚实。',
  bids:o?'ARFQHP8P AR9JTLZX':['ARX53QU8 ARFQHP8P AREX3MN5','ARDN5JMW ARFQHP8P ARZ9FAAS','AR7L4XJU ARFQHP8P ARZ9FAAS'][k],
  quiz:['能在当前一格展开条件例吗？',['能','此处留空'],show?0:1,note+'。'],
  links:o?[old(o,i,0)]:[reading('按本季复查',27,{tab:1,season:i,caseNo:k}),reading('另锁夏季',79,{tab:2,caseNo:k})]}
}
export const seasonalArguments=studio(126,{organ:0,season:1,first:2,source:0,caseNo:0},'PARAAG8HX PARKRGNB5 PARX53QU8 PAR6EFHGG PARZZ7WUK PARFQHP8P PARSLLYZY PARDN5JMW PAR7L4XJU PAR9JTLZX PAREX3MN5 PARZ9FAAS',
 'R13.0 R13.1 R13.2 R12.1 R12.2 R12.3 R14.2 R28.2',[
 ['重排两向',draw],['保留两套词',tables],['一季三例',trials]
],(s,k,n)=>{
 if(k==='organ'&&s.organ!==n){s.first=2;s.source=0;s.caseNo=0}
 s[k]=n
})
