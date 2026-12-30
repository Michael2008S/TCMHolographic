import {row,figure,text,line,compare} from './timeAtlasStudyKit.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {arrow,tag} from './timeAtlasSeminarInquiry.js'
import {maps} from './timeAtlasBookFigurePractice.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

const gloss={
 2:['旁说借重物往低处落来说明下行。','沿箭头可辨方向，图上没给重量。'],
 7:['另引一说，用补中说明中间一组的职分。','上下两向不代表每支说的是同一对象。']
}
const prompts=['图内','引说','再分一层']
const visibility=['收起','打开']
function explain(title,seed,answer,reason,wrong,miss){
 return ask(title,seed,[answer,reason],[wrong,miss],['已证实效果','当前只做图文核对，没有独立验证。'])
}
function diagramCase({chart:i,spot:j,layer:k,notes:r},c){
 const [name]=c.layouts[i],m=maps[i],pins=m.pins,pin=pins[j][2]
 const parts=gloss[i]
 const lines=[m.view,r?parts?.[0]||m.note.join(''):'',parts?.[1]||'']
 const has=!!lines[k]
 const role=['图里可见',i===7?'转述方论':'旁注说法','观络归纳'][k]
 const one=explain('所选说明属于哪一层？',i+k+Number(has),
   has?role:'这一层空缺',has?['核对图中格位和连线即可。',i===7?'引说签转述了对中间一组的解释。':i>=5?'旁注在转述一种方论。图中的连线没有交代这种解释。':i>=3?'这层旁注借用了另一种说法。要和图上的格位分开。':'这一层是图旁的说明，图形本身没有这句话。','这条限制来自本课的比较。'][k]:
      k===1?'引说签已收起。':'本图没有另编这一条，不从别图挪来。',
   has&&k>0?'图里可见':has?'移自旁注':role,has?'格位和方论有各自的根据。':'名目还在，但没有这一层内容。')
 const nearby=m.wires.filter(w=>w[4]===j||w[5]===j)
 const n=nearby.length
 const ends=nearby.map(w=>w[4]===w[5]?(w[3]<w[1]?'朝上的箭头':'朝下的箭头'):
   '与'+pins[w[4]===j?w[5]:w[4]][2].split(' ')[0]+'的连线')
 const count=x=>[x+' 条',x===n?'选中格接有'+ends.join('、')+'。不计说明签的虚线。':'沿高亮那一格检查每个端点。']
 const two=ask('只数「'+pin+'」接到几条图内线？',i+j,count(n),count(n+1),count(n-1))
 const refs=parts&&i===2?[m.refs[2],['PBR3VJDVW','BRPP46CM']]:[m.refs[2]]
 const witnesses=['R32.3 核对图与旁注']
 if(i===2)witnesses.push('R32.0 记录与解释')
 return {focus:name+' · '+pin,questions:[one,two],witnesses,sources:refs,
   controls:row('指定说明','layer',prompts,k,3)+row('引说签','notes',visibility,r,2),
   diagram:()=>{
     let art=m.wires.map(([x,y,a,b,from,to,dir])=>{
       const tone=from===j||to===j?gold:mint
       return dir?arrow(x,y,a,b,tone):line(x,y,a,b,tone,2)
     }).join('')
     const buttons=pins.map(([x,y,word],index)=>[x,y,'spot',index,word,index===j,80,gold])
     art+=line(10,210,310,210,ink)
     prompts.forEach((title,h)=>{
       const x=54+h*106
       if(lines[h])art+=line(x,212,x,233,h===k?gold:blue,2,'stroke-dasharray="4 3"')
       art+=tag(x,251,lines[h]?title:'未列',k===h?gold:ink,96)
     })
     return figure(name+'。'+m.view+'本题只数'+pin+'。',277,art,buttons)+
      compare('所选说明',lines[k]||'本格无内容。','点选位置',pin+'。虚线只连到可读的说明签。')
   },
   before:'点图中一格，只数与它直接相连的线。再选一张说明签，判断谁说了什么。',
   after:'收起引说签，只撤相应的虚线。图内位置仍在，另作的归纳也不能充当原有方论。',
   links:[reading('回到同一格',150,{chart:i,spot:j,phrase:k,reveal:r}),reading('原有八图',42,{tab:2,chart:i,spot:j}),
    reading('另核祖方与外证',174,{chart:8})]}
}
function history({layer:i,notes:n,study:h}){
 const labels=['沿革','经验说法','研究问题']
 const statements=['沿革讨论里出现祖方这个称呼。',n?'另有经验说法借祖方比较后来的思路。':'',h?'只列一个指标，能回答有关整组证的提问吗？':'']
 const shown=!!statements[i]
 const what=['历史称谓','经验转述','仍待研究'][i]
 const first=explain('当前签能说明什么？',i+Number(shown),shown?what:'这一层空缺',shown?
    ['这是对沿革关系的称呼。','转述保留原先的性质，不等于证实。','指标和证的描述范围不同。'][i]:'本栏已经收起。',
    shown?'足以互证':what,shown?'不同问题应当核对相应的依据。':'只有签名，不能代替材料。')
 const second=ask('单项指标和证的概括如何对看？',h,
    h?['对象不齐','即使指标有记录，也不能代替对整组材料的解释。']:['问题已收','此时仍可读历史称谓。'],
    h?['问题已收','研究栏仍在。']:['材料已全','缺研究问题。'],
    ['称谓能验证','称谓只能说明沿革。实际数据须另查。'])
 return {focus:'祖方 · '+labels[i],questions:[first,second],witnesses:['R32.1 假说','R33.2 再问外证'],
   sources:['PBRX3AVJD',['PBRX3AVJD','BRER2JEF']],controls:row('分读三签','layer',labels,i,3)+row('经验栏','notes',visibility,n,2)+row('研究栏','study',visibility,h,2),
   diagram:()=>figure('祖方一例。'+statements.map(x=>x||'空').join('。'),146,
     labels.map((title,j)=>tag(61,26+j*47,title,i===j?gold:blue,104)+
       (statements[j]?line(114,26+j*47,166,26+j*47,mint):'')+
       tag(239,26+j*47,statements[j]?['称谓在','经验在','提问在'][j]:'空',statements[j]?mint:ink,134)).join(''))+
     compare('当前材料',statements[i]||'未列。','另查','一个称谓不告诉我们研究采用什么指标。'),
   before:'这一例只辨沿革、经验和研究所问。开关分别管理后两张签。',
   after:'历史称谓保持原位。单项指标和整组解释要分别核对，不能越过材料给出评价。',
   links:[reading('沿革与祖方',95,{tab:1,source:2,chronicle:1}),reading('假说与验证',120,{tab:2}),reading('回到重坠举例',174,{chart:2,layer:1})]}
}
function problem(s,c){
 const p=s.chart===8?history(s):diagramCase(s,c)
 return {...p,subject:'方图与说明',controls:row('选一幅图或另看沿革','chart',[...c.layouts.map(t=>t[0]),'祖方问题'],s.chart,2)+p.controls,
    instruction:'图、引说和课堂解释分别查证。所有说明只用于阅读方义，不推断个人疗效。',
    quiz:['材料只留名称，能否补写整篇方义？',['可以','不能','照搬相邻图'],1,'缺少的说明须有自己的材料。']}
}
export const figureSources=evidenceLesson(174,{chart:2,spot:0,layer:0,notes:1,study:1},problem,(s,k,n)=>{
 if(k==='nextPair'||k==='chart'){
   s.chart=k==='chart'?n:(s.chart+1)%9;s.spot=0;s.layer=0;s.notes=s.study=1;return
 }
 if(!['spot','layer','notes','study'].includes(k))return false
 s[k]=n
 if(k==='spot')return 'second'
 if(k==='notes'&&s.layer!==1)return false
 if(k==='study')return s.layer===2?undefined:'second'
 return 'first'
},'药方寻义',[
 '八图沿用观络既有图位，额外说明分清引说和课堂归纳。',
 '图内线看端点，解释线看说明签。沿革与研究各查一栏。',
 '要问实际研究需另核对象、材料和方法。',
 '没有相应引说就撤下解释线。缺项不由别图补写。'
])
