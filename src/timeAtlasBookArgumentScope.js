import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {figure,text,pick,group} from './timeAtlasStudyKit.js'
import {on,sources,ledger,tag,arrow} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'
import {sharedFormulaNode} from './timeAtlasBookSharedIngredient.js'

const claims=['甲 · 分工','乙 · 图位','丙 · 接续']
const letters=['甲','乙','丙']
// 依赖是课堂自拟的。与同一时点、同一稿全部理由都在时比较。
function support(e,t,m){
 const a=on(m,0),b=on(m,1)&&!!t
 const pair=[a||e===1&&b,a||e===0&&b]
 return [...pair,pair[e]&&!!t&&on(m,2)]
}
const which=bits=>letters.filter((_,j)=>on(bits,j)).join('、')||'无'
function draw(e,t,m,r,f,lost,done){
 const explanation=['合看两栏','独立旁注','接续记号']
 const via=[0,1,2].map(i=>on(m,i)&&(!i||t))
 let svg=text(54,14,'理由',blue)+text(266,14,'解释',blue)
 for(const [i,j]of [[0,0],[0,1],[1,1-e],[2,2]]){
   if(via[i])svg+=arrow(102,48+66*i,212,48+66*j,i?mint:gold)
 }
 // 右侧还需一项前提，箭头从甲或乙指向丙。
 const y=48+66*e
 svg+=arrow(307,y+8,307,169,blue)
 for(let i=0;i<3;i++){
   const at=48+i*66
   svg+=tag(51,at,via[i]?explanation[i]:i&&!t?'尚未补记':'已撤',via[i]?i?mint:gold:blue,96)
   svg+=tag(258,at,claims[i],i===f?gold:mint,83,13)+text(257,at+27,(on(r,i)?'已框':'未框')+
     (done?(on(lost,i)?' · 新缺':' · 无新增'):''),on(r,i)?gold:blue,12)
 }
 const status=explanation.map((name,i)=>name+(via[i]?'在图中':i&&!t?'尚未补记':'已撤下')).join('，')
 const scope='。丙须有接续记号和'+letters[e]+'。已框 '+which(r)
 return figure(status+scope+(done?'。新失据 '+which(lost):''),220,svg)
}
function problem(s){
 const e=s.edition,m=s['m'+e],t=s['t'+e],r=s['r'+e],f=s['f'+e]
 const before=support(e,t,7),after=support(e,t,m)
 const lost=after.reduce((b,value,i)=>before[i]&&!value?b|(1<<i):b,0)
 const node=sharedFormulaNode(e,0),joint=sharedFormulaNode(2,0)
 const key='draft'+e+t+(t?m:m&1)
 const status=after[f]?0:before[f]?1:2
 const mismatch=lost^r
 const count=letters.filter((_,i)=>on(lost,i)).length
 return {focus:(e?'另稿':'初稿')+' · '+claims[f],subject:'异议从哪一条传到哪一条',
  controls:options(s,['edition','切换模拟讲稿',['初稿','另稿']],['t'+e,'回到同一时点',['初记','补记后']])+
   sources('提出异议，逐项撤下理由',m,t?['合看两栏','独立旁注','接续记号']:['合看两栏'],'m'+e)+
   options(s,['f'+e,'这次追查哪项解释',claims]),
  diagram:done=>ledger([['资料',node.label+' · '+node.link+'，合读时对应'+joint.link,'两处所见留在本栏。下面的讲稿只用来练推理。'],
    ['讲稿','合看两栏可支持甲和乙。'+(t?'补记另有独立理由可支持'+letters[1-e]+'。':'两项补记还没出现。')],
    ['依赖','丙需要接续记号，并且'+letters[e]+'仍能成立。蓝箭头标出这一项前提。']])+
   draw(e,t,m,r,f,lost,done)+group('框出新失据的最小范围，再点取消',claims.map((label,i)=>pick('r'+e,r^(1<<i),(on(r,i)?'✓ ':'')+label,on(r,i))).join(''))+
   (done?ledger([['框选',!mismatch?'范围恰好':'漏框 '+which(lost&~r)+'，多框 '+which(r&~lost),'每稿的两个时点分别保存。这个时点新失据 '+which(lost),!mismatch]]):
    detail('起点是这一稿在当时可用的全部说明。不把当时本来缺的也算进来。')),
  questions:[decide(key+f,'异议后，'+claims[f]+'的解释怎样处理？',status,
    [['仍有支持','只要还有一条完整理由，就先保留这项。'],['新转待核','同一时点原来有据，现在失去了最后一条理由。'],['原就缺项','尚无接续记号时，丙本来就缺条件。']],e+f),
   decide(key+'scope'+r,'与你框出的范围相比，新失据的解释有几处标得不合？',mismatch?(mismatch&(mismatch-1)?2:1):0,
    [['正好相符','漏框和多框都是零。'],['差一处','漏框和多框合计只有一项。'],['至少两处','把漏掉的和多框的逐一对齐。']],r)],
  before:'图位可以照录。解释要另有支持，异议只改变当前这份讲稿。',
  instruction:'先撤合看理由。点甲乙丙框出需要重核的范围，再换一稿观察蓝箭头。',
  after:'本次新失据 '+count+' 处。异议不会抹去图上的资料，也不等于已经驳倒这项说法。',
  sources:[e?'PBR2YM7EK':'PBREPREK9','PBR7V9R8Z','PBRSSXUG9','PBRCJ9ERB','PBR7H88UY','PBRULYDN9'],
  witnesses:['R32.0 先核资料',...(m!==7?['R32.3 理由边界']:[]),...(e?['R33.2 另稿的限制']:[]),...(!t?['R38.0 时点先后']:[])],
  links:[reading('回同名角色栏',106,{tab:0,formula:e,material:0,uncover:1}),
   reading('核对合读位置',106,{tab:0,formula:2,material:0,uncover:1}),reading('对照单条异议',215,{mode:e,material:0})],
  quiz:['异议出现，先保留哪项？',['原先所见的栏位','无据的解释','别稿的理由'],0,'资料与解释分开。只核对失去支持的部分。']}
}

// Each draft retains two independent diagrams. When changing time, swap
// the active evidence, frame and selected claim with the other time slot.
function switchTime(s,k,n){
 const e=s.edition
 if(k!=='t'+e||n===s[k])return
 const patch={[k]:n}
 for(const name of ['m','r','f']){
   const here=name+e,other=here+'Other'
   patch[here]=s[other]
   patch[other]=s[here]
 }
 return patch
}
export const argumentScope=caseLesson(252,{edition:0,t0:1,t1:1,m0:7,m1:7,r0:0,r1:0,f0:0,f1:0,
 m0Other:7,m1Other:7,r0Other:0,r1Other:0,f0Other:0,f1Other:0},problem,
 s=>({edition:1-s.edition}),'药象与方意',
 ['分工与位置取自已有课堂。依赖关系是本练习的假设。','蓝线指还需成立的一项解释，另有独立理由时不并撤。','对照仅限所选讲稿与时点。','暂时搁置失去支持的解释，无从据此决定如何用药。'],switchTime)
