import {readSheets} from './timeAtlasBookEvidenceLens.js'
import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {reading} from './timeAtlasSeminarKit.js'
import {on,ledger,sources} from './timeAtlasSeminarInquiry.js'
import {decide,rails,detail} from './timeAtlasBookSteps.js'

const briefs=[
 ['肝藏','肺助','贮存与调配','留存并调节所需','肺与心协作','围绕贮调','收存和调配并看','也能说明肺的分工','只说肝藏这一职分','blood.1 贮调','blood.3 协助'],
 ['心肾','水火比方','图上心高肾低','心的标记在肾上方','取中画作比','上和下相对','只比较标记高低','能推出实际流量','只在这幅图里比位置','R23.0 位置','R23.1 取义'],
 ['证的跨度','合参','签上限定一段','只记录一个阶段','同时核对几种观察','只谈该阶段','围绕这段来问','可补全前后始末','限于有记录的这一段','Q11.0 观察','Q11.5 合参'],
 ['井到合','经内归类','表头从井读到合','井列在前、合列在后','一经内分五个位置','先后表示读序','只说明表头顺序','可推出循行方向','只解释表中先后','Q08.0 读表'],
 ['观察与推想','图与数','先认对象的特点','先记所见再解释','区分图形与计数','所见约束推想','取义先交代所见','能断定发生年代','只说明读图方法','R32.0 已有记录','R32.3 范围']
]
const names=['对象','看图所见','解释','限制']
const verdicts=[['可以保留','所指、记录和表述在这一处相符。'],['仍有缺项','这一步尚未补全，先说明少了什么。'],['错接或越界','材料彼此独立，不能借到错误的对象或超出范围。']]
function problem(s){
 const {topic:i,actor:a,seen:b,relation:r,scope:h,marked:k,edge:e,mask:m}=s
 const v=briefs[i],input={topic:i,edge:e,mask:m,copy:0,margin:0,show:0}
 const {direct,locator,art}=readSheets(input)
 const lines=[[v[0],v[1],'对象未选'],[v[2],v[3],v[4],'未列所见'],[v[5],v[6],v[7],'未说明关系'],[v[8],'把同类都算入','未注明范围']]
 const selected=[a,b,r,h],parts=lines.map((values,n)=>values[selected[n]])
 // A peer can flag a single clause. Withholding a source does not make
 // an independent, correctly limited clause incorrect.
 const marks=[a===2?1:a===1?2:0,b===3?1:b===2?2:on(m,0)?0:1,r===3?1:r===2?2:0,h===2?1:h===1?2:0]
 const current=marks[k],overall=marks.includes(2)?2:marks.includes(1)?1:0
 const keys=[i+'a'+a,i+'b'+b+(m&1),i+'r'+r,i+'h'+h]
 const notes=['甲签指定的对象是'+v[0]+'。',b===2?'这条说明属于乙签，移到甲签不能充作主据。':on(m,0)?'可用自己的话说出甲签记录。':'甲签收起，复述不能补上原件。','解释须止于“'+v[5]+'”的范围。','需要交代“'+v[8]+'”。']
 const evidence=['任务指定',b===3?'尚未填写':b===2?'乙 · 另问':'甲 · 本问','由甲推想','适用范围']
 const detailText='本次只讲'+v[0]+'。点图看甲乙来路，调整下面的四个短句，再点一句请同伴核。'
 return {focus:v[0]+' · 同伴标出'+names[k],subject:'把图说给同伴',
  controls:options(s,['topic','选一组图，重讲甲签',briefs.map(o=>o[0])])+
   sources('甲是本题，乙供另一问',m,['甲签','乙签'])+
   options(s,...['actor','seen','relation','scope'].map((key,n)=>[key,'改写 · '+names[n],lines[n],2])),
  diagram:done=>art(done)+detail('练习稿 · 只问'+v[0]+'。点一行框出要核的句子。')+
   rails('同伴标记',parts.map((line,n)=>[names[n],k===n?'已框':'点选',line,true,['marked',n,n===k]]))+
   ledger([['连起来说','我讲的是'+parts[0]+'。图上写的是“'+parts[1]+'”。我的理解是“'+parts[2]+'”。'+parts[3]+'。','这是课堂试稿。所见只指图签上的说法。'],
    ...(done?names.map((label,n)=>[label,evidence[n]+' · '+verdicts[marks[n]][0],notes[n],!marks[n]]):[])]),
  questions:[decide(keys[k],'同伴框出的“'+names[k]+'”这一句怎样改？',current,verdicts,i+k),
   decide(keys.join('.'),'先处理错接和外推，再补空白。整段目前怎样？',overall,[
    ['全段相合','对象是甲，记录有据，解释带有适用范围。'],['还要补项','空白和没给的原件需要明确指出。'],['先纠正错接','乙签不能代证甲签，局部也不能代替全部。']],i)],
  before:detailText,instruction:'先把乙当理由，再换回甲。补足范围后，换一种说法重讲一次。',
  after:'修改建议指向具体一句。合乎材料的不同措辞都可保留。请把旁读留给它自己的问题。',locator,
  sources:[...direct,'PBRPJLYKX',...(i===2&&on(m,1)?['PBRCXUXAP']:[])],
  witnesses:['thinking.3 整理所见',...v.slice(9)],
  links:[reading('回两签核对来路',220,input),reading('另看同源和复述',224)],
  quiz:['图签所见换一种合意的表述，是否要加一份原件？',['不增加','加一份','按字数计'],0,'改写改变说法，材料仍在原处。']}
}
export const peerBriefing=caseLesson(255,{topic:0,actor:0,seen:0,relation:0,scope:0,edge:0,marked:0,mask:3},problem,
 s=>({topic:(s.topic+1)%briefs.length,edge:0,actor:0,seen:2,relation:0,scope:2,mask:3,marked:1}),
 '重讲与迁移',['两签来自课堂图，试稿由学生选用的短语组成。','按句核对主语、所见、解释和范围。','允许合意的不同说法，不按观点打分。','不要求个人资料，缺项保留为缺项。'])
