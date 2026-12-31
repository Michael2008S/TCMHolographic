import {figure,text,line,pick,group} from './timeAtlasStudyKit.js'
import {stroke,relations} from './timeAtlasBookLines.js'
import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {ledger} from './timeAtlasSeminarInquiry.js'
import {mint,gold,blue,reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'

const forms=[42,21,56,7,55,19,28,13,57,6]
const verbs=['换两组','连断互换','倒读','取中','改单画','原样']
const bits=n=>n.toString(2).padStart(6,'0')
const inputs=Array.from({length:64},(_,i)=>bits(i))
const move=(seq,op,i,c)=>op===5?seq:op<4?c.lab.operations[op][2](seq):
 seq.slice(0,i)+(seq[i]==='1'?'0':'1')+seq.slice(i+1)
// 反查只取甲路允许保留的字段，不把起图或乙路的提示偷带进来。
export function possibleInputs(result,a,b,i,clue,c){
 // In the count-only task the one surviving note was written BEFORE
 // either operation. A stroke change need not preserve that count.
 if(clue===2)return inputs.filter(x=>c.yi.count(x)===c.yi.count(result))
 // 未知步骤可含原样和逐位换性，不能假定取中可逆。
 if(clue===1){
   const prior=new Set([result])
   for(let j=0;j<2;j++){
     const targets=new Set(prior)
     for(const x of inputs)if(verbs.some((_,k)=>targets.has(move(x,k,i,c))))prior.add(x)
   }
   return inputs.filter(x=>prior.has(x))
 }
 return inputs.filter(x=>move(move(x,a,i,c),b,i,c)===result)
}
function draw(path,s,c){
 const {at:i,scope:h}=s
 const labels=['起图','甲中途','甲终','乙终'],colors=[blue,mint,gold,mint]
 let svg='',pins=[]
 for(let k=0;k<6;k++){
   const y=314-49*k
   pins.push([29,y,'at',k,c.lab.levels[k],i===k,45,gold])
   if(k&&k%(h?3:2)===0)svg+=line(54,y+24,313,y+24,blue,1,'stroke-dasharray="4 4"')
   for(const [j,seq]of path.entries()){
     const x=61+j*66
     svg+=stroke(x,y,51,seq[k],k===i?gold:colors[j])
     if(k===0)svg+=text(x+25,18,labels[j],colors[j])+text(x+25,42,c.lab.describe(seq).name,colors[j],13)
   }
 }
 const spoken=path.map((seq,j)=>labels[j]+[...seq].map(b=>b==='1'?'连':'断').join('')).join('，')
 return figure('从下向上。'+spoken,341,svg,pins)
}
const rows=['R02.2 整组','R02.0 逐画','R02.1 倒读','R02.3 取中','R02.4 单画']
const cards=['PARKJVUAA',['PAR6KHSPR','ARKNCN4U'],['PAR3EH9U4','ARE2UZUE'],'PARJHSCA3','PARHYZDFC']
function problem(s,c){
 const {pattern:n,firstOp:a,lastOp:b,peerOp:d,at:i,scope:h,clue:q,stride:k}=s
 const src=bits(n),mid=move(src,a,i,c),end=move(mid,b,i,c),other=move(src,d,i,c)
 const start=relations(n,i,h,c),stop=relations(parseInt(end,2),i,h,c)
 const possible=possibleInputs(q===2?src:end,a,b,i,q,c),len=possible.length
 const titles=possible.map(t=>c.lab.describe(t).name)
 const diff=end===other?0:c.yi.count(end)===c.yi.count(other)?1:2
 const names=x=>x===4?verbs[x]+' · '+c.lab.levels[i]:verbs[x]
 const seen=[...new Set([a,b,d])].filter(j=>j!==5)
 const ring=c.yi.cycle,shift=k?6:1
 const history=q===2?'仅记起图有 '+c.yi.count(src)+' 条连画，不保留位置和操作':q?'只留甲终图和可改的位次，允许任意两步':'已知甲终图、两步及可改的位次'
 const point=c.lab.levels[i]+'位 · '+start.group[i]+'层'
 const stats=r=>c.yi.count(r.seq)+'连 · '+r.far+' · '+(r.correct?'当位':'不当位')
 return {focus:'两路操作 · '+point,subject:'逐位对照和倒查',
  controls:group('先选起图',forms.map(v=>pick('pattern',v,c.lab.describe(bits(v)).name,n===v)).join(''))+
   options(s,['firstOp','甲路第一步',verbs],['lastOp','甲路第二步',verbs],['peerOp','乙路单做一步',verbs],
     ['clue','倒查仅许使用',['图和记录','只给终图','起图连数']],['scope','六位怎样分层',['两两一层','上下各三层']],['stride','另从环上取样',['相邻','相隔六位']]),
  diagram:done=>draw([src,mid,end,other],s,c)+
   ledger([['甲路',names(a)+' → '+names(b)],['乙路',names(d)],['原位',point+'。从下往上编号不变。','改分组只改层名，金色行仍在同一位置。'],
     ['起 → 甲终',stats(start)+' → '+stats(stop),'相应看对面，当位逐位核。邻位有自己的条件。'],
     ['另看环上',ring[i]+' → '+ring[i+shift],k?'按对面取':'按相邻取'],
     ['倒查范围',history,done?'找到 '+len+' 种起图。'+titles.join('、')+'。':'倒查时不使用左边起图和乙路。']])+
   detail(n===6?'换了整体，邻位的解说要另核。不能只靠一画推回整图。':'两组三画交换后，原来同位的两画仍要配对检查。图形本身不规定过程方向。'),
  questions:[decide('comparison'+src+mid+end+other,'把甲终与乙终按原编号逐位比，结果怎样？',diff,[
    ['逐位相同','相同的结果可以由不同操作得到。'],['仅连数相同','连画总数相同，所在位置还有差别。'],['连数已不同','先数连画，再核各自的位置。']],1),
   decide('possible'+q+(q===2?c.yi.count(src):end+i)+(q?'':a+''+b),'只用倒查范围里留下的条件，有几种可能起图？',len===1?0:len===4?1:2,[
     ['只有一种','已知的每步都可逆，或只有一个起图合乎记录。'],['正好四种','逐图走一遍，保留终点相符的四项。'],['其他多种','多个起图都可能符合。少了位置或步骤，需逐一检验。']],q)],
  before:'从同一图走两路，编号从下向上。点左边的位置，所有列共同换行。单画操作只改金色行。',
  instruction:'先看两路同形的例子。将甲第一步改为取中，看看最外两画还在不在。再仅凭连画数倒查。',
  after:'取中只用中间四位。倒查时检验所有六画组合。相同画数不能决定起点、方向或整组意义。',
  sources:['PARTPJV92','PARBD8FDT',...seen.map(j=>cards[j]),...([56,7].includes(n)?['PARC4HF44']:[]),
    ...([42,21].includes(n)?['PARWBYMYH','PAR2TWJV2','PARMNJGAB']:[]),...(n===6?['PARS558XW']:[])],
  witnesses:[h?'R03.1 分两组':'R03.0 全图分层','R04.1 画数与位置',...seen.map(j=>rows[j]),
    ...({56:['R01.0 泰'],7:['R01.1 否'],42:['R05.0 既济'],21:['R05.1 未济']}[n]||[])],
  links:[reading('按同一位核分层',217,{pattern:n,at:i,lens:4}),reading('回看单步',184,{pattern:n,op:a===4?4+i:a===5?0:a})],
  quiz:['只是把每两画一层改成每三画一层，六位的编号怎样变？',['重新编号','编号不变','全部倒读'],1,'分组不是移动线条的操作。']}
}
export const shapeLog=caseLesson(244,{pattern:42,firstOp:0,lastOp:5,peerOp:2,at:1,scope:0,clue:0,stride:0},problem,
 s=>({pattern:forms[(forms.indexOf(s.pattern)+1)%forms.length],firstOp:(s.firstOp+1)%6,at:(s.at+1)%6}),
 '读图与比较',['图形实验只记录位置和连断。','操作沿用六画实验的四种变换，加上单画和原样。','位置编号固定，取样与分组另选。','多解逐个保留，不由图形下个人结论。'])
