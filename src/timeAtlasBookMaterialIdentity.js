import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {numberedTerm,group,pick,compare} from './timeAtlasStudyKit.js'
import {reading} from './timeAtlasSeminarKit.js'
import {ledger,on,sources} from './timeAtlasSeminarInquiry.js'
import {decide,detail,rails} from './timeAtlasBookSteps.js'

const keys=['origin','part','season','region','stage','reading']
const fields=['来源','部位','时段','地域','状态','味的来路']
const cells=[['同批记录','另一批'],['原取部位','另记部位'],['同一时段','另一时段'],['甲地','乙地'],['处理后','处理前'],['感知记述','由作用赋味']]
const reasons=[
 '同名可能对应不同批次。','只对照明确写出的部位。','称呼中的时令不能补出实际记录的时间。','地点不同，尚不能说哪边更好。','没写状态时，处理前后都不能假定。','实际感知与据作用解释味名是两条来路。'
]
const explanation=['按当时的记述归入味名。另有从作用反推味名的说法，两路须分开。','传统四气还可从所述反应来归类。它不等于样片当时的温度。']
const step=(k,n)=>n===2?'未记':cells[k][n]
function problem(s,c){
 const {sample:r,field:f,marked:m,angle:q}=s
 const key=keys[f],v=s[key],name=c.sweet[r][0]
 const states=keys.map(k=>s[k]),present=states.map((n,i)=>!n?fields[i]:'').filter(Boolean)
 const result=states.includes(1)?1:states.includes(2)?2:0
 const wrong=fields.filter((_,i)=>on(m,i)!==!states[i])
 const edits=keys.map((k,i)=>[k,'乙 · '+fields[i],[...cells[i],'未记']])
 const note=wrong.length?'重看 '+wrong.join('、')+'。':'每一项都与乙签自己的说明相合。'
 return {focus:name+' · 两份同名签',subject:'材料身份和描述来路',
  controls:group('换一组签名 · 条件为虚构',c.sweet.map(([word],i)=>pick('sample',i,numberedTerm(word,i),r===i)).join(''))+
   options(s,edits[f],['angle','另看术语',['五味','四气']]),
  diagram:done=>detail('点一行，再改乙签。左栏是所问，中间是甲，右边是乙。')+
   rails('选定一个条件，逐条比较',fields.map((title,i)=>[title,step(i,0),step(i,states[i]),states[i]!==2,['field',i,f===i]]))+
   sources('试选两签均明记且相同的栏',m,fields,'marked',['未选 · 勾选','已选 · 取消'])+
   compare('核对所选项目',done?note:'可选多栏，暂不评判。',q?'四气另读':'五味另读',explanation[q])+
   (done?ledger([['两签同记',present.join('、')||'没有相同项','只允许并列核对，不能代填另一张。']]):''),
  questions:[decide('single'+r+key+v,'单看「'+fields[f]+'」，这项怎样记？',v,[
    ['两签同记','两边都有相同的明文标记，可以对读。'],['分开登记','两份记录的这一项不同。'],['暂留空白','未写明的项目不能靠另一签填入。']],f),
   decide('group'+r+states.join(''),'合看六项，先找明确差异，再找缺项。结果如何？',result,[
    ['六项相合','只说本表条件相合，不能据此认定实物相同。'],['有已知差别','一项明确不同就要保留差别，其余空格仍留空。'],['仅有缺项','已有记录不冲突，空栏仍未核实。']],r+1)],
  before:'这里借用七例的名称制作虚构样签。只查资料能否并读，不判断真伪和优劣。',
  instruction:'试选相同栏。让乙签少写一种状态，再改变地点。说清哪些可以并读，哪些仍须另问。',
  after:reasons[f]+'同名不保证味、作用或品质相同。虚构的两签只用来练习核对条件。',
  sources:['PBR88RSW4','PBRC537E2','PBRL7XLHK','PBR4BQQ66','PBRXKZQ2X',...(q?['PBRECH98D']:[]),...(f===2?['PBRENYP7V']:[]),...(f===3?['PBRYQGMET']:[])],
  witnesses:['Q12.0 药象','Q12.2 味的说明','R18.2 形态另据',...(q?['Q12.1 四气']:[]),...(s.stage===2?['R32.3 材料的范围']:[])],
  links:[reading('地候和处理状态',93,{tab:0,stateNo:[2,1,0][s.stage]}),
    f===5?reading('反查获知次序',61,{tab:2}):reading('回看时间与地候',63,{tab:2,dimension:Number(f===4)})],
  quiz:['乙签的处理状态未写，能代写为处理前吗？',['可以','不能','按名称推断'],1,'未写只表示记录缺失。']}
}
export const materialIdentity=caseLesson(248,{sample:1,field:4,origin:0,part:0,season:0,region:0,stage:0,reading:0,marked:0,angle:0},problem,
 s=>({sample:(s.sample+1)%7,field:(s.field+1)%6,[keys[s.field]]:(s[keys[s.field]]+1)%3,marked:0}),
 '药象与方意',['以传统取象讨论几种条件。','同名卡片供练习，未作实物鉴定。','所有共同项都需有两边各自的记录。','状态空白不代表未处理，不给加工方法。'])
