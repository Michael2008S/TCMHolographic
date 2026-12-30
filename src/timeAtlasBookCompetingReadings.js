import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {decide,rails,detail} from './timeAtlasBookSteps.js'
import {ledger} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'
import {records} from './timeAtlasBookSharedSigns.js'

const sizes=['单项 · 症机','阶段 · 证机','全程 · 病机']
const tests=[
 ['甲问遇风是否更冷','乙问午后是否减轻'],
 ['甲问此段是否同时记有倦感','乙问这段是否兼有口渴'],
 ['甲问开头和末尾是否都记有冷感','乙问途中是否另有变化']]
const slips=[records,
 [['这段同时记有倦感','倦感未问','明记此段不倦'],['同一阶段还记有口渴','未问口渴与否','这段明确说不渴']],
 [['起初和末尾都记有冷感','只有开头一笔','末尾明记冷感已消失'],['中途另有一段变化','中间没有记录','中段注明没有这项变化']]]
const judgments=[['支持这一项','明确记有相应条件，只支持题给的这一层。'],['未问待补','没问到时不能替它填写肯定或否定。'],['明确冲突','卡上明说没有，不能算成没问。']]
const short=['合','缺','抵']
const tools=['逐条核记录','并排列两栏','用分工作比方']
function problem(s){
 const {scope:k,copy:d,lead:r,method:m,aim:g}=s
 const pair=i=>[s['a'+i],s['b'+i]]
 const here=pair(k)
 const ask=h=>decide('slot'+k+h+here[h],tests[k][h]+'，所给记录怎样回应？',here[h],judgments,k+h)
 const target=g?'为研究分组先写明同一套入组条件。':'向同学讲清题签漏掉了哪些差异。'
 const drawing=done=>rails('选一层，把同名题签下的记录连到两种解释',sizes.map((name,i)=>{
   const labels=pair(i).map((v,j)=>'甲乙'[j]+(done&&i===k?' · '+short[v]:' · 记录'))
   return [labels[r],name,labels[1-r],true,['scope',i,i===k]]
 }))
 const both=here[0]===0&&here[1]===0,any=here.some(v=>v===0)
 const result=both?'两项可并列。顺序不决定哪条更可靠。':any?'只保留有支持的一项，另一项按缺记或相抵单列。':'当前两项都不能确认。把明确否定和未问分开。'
 return {focus:'同名甲案 · '+sizes[k],subject:'记录和解释的跨度',
  controls:options(s,['a'+k,tests[k][0],['写明确有','未问','写明没有']],['b'+k,tests[k][1],['写明确有','未问','写明没有']],
   ['lead','讲解顺序',['先甲后乙','先乙后甲']],['copy','乙的转述',['只列一次','抄成三份']],['aim','这次目的',['课堂讲解','研究分组']],['method','采用的办法',tools]),
  diagram:done=>detail('三个范围共用一个虚构证名。点任意一行，再查左右两份说明。')+drawing(done)+
   ledger([r,1-r].map(h=>['甲乙'[h]+'说',slips[k][h][here[h]],h&&d?'同一份转述有三张抄件，来源仍为一。':'依据只算本项。']))+
   ledger([['目标',target],['方法',tools[m],m===2?'借职官分说职责，不能用比方证明假说。':'换整理办法不改变目标。'],done&&['可留',result],done&&k===2&&['时段','只用首尾两次记录，无法说明中间从未变化。']]),
  questions:[ask(0),ask(1)],
  before:'把问题分为一条表现如何解释、一段组合怎样理解和前后经过怎样相联。这里仅练习检验假说所需的条件。',
  instruction:'让两种解释各有一项支持，再把甲改成明确否定。交换讲解主次，检查乙的记录有没有变。',
  after:'甲乙只是两种待查解释。同名并不保证构成相同。能复述条件不等于证明原因，也不能直接给出处理办法。',
  sources:['PARQL94X6','PAR85GDKJ',...[['PARR3T3ME'],['PARE2LNHD','PBRSDZZLF'],['PARSEVC4L']][k],...(g?['PARLV7WSX']:[]),...(m===2?['PBRKKT37W']:[])],
  witnesses:['Q11.3 询问范围','Q11.5 信息合参',k===1&&'R15.1 阶段材料',m===2&&'R22.0 比拟另读'].filter(Boolean),
  links:[reading('同层查解释范围',203,{scope:k,reason:k,asked:1}),reading('转述计几次',205,{copy:d})],
  quiz:['把乙排到前面再抄一遍，独立支持增加多少？',['两项','一项','没有增加'],2,'主次和抄件都不产生新观察。']}
}
export const competingReadings=caseLesson(240,{scope:1,a0:0,b0:2,a1:0,b1:1,a2:1,b2:1,copy:0,lead:0,aim:0,method:0},problem,
 s=>({scope:(s.scope+1)%3,aim:1-s.aim,lead:1-s.lead}),'经络与辨察',[
 '这是课堂假说，分别检验单项、阶段和全程。','两说只依据各自的材料，抄件单算版面份数。','说明相符的范围只到当前这一层。','无从判定时保留问题，不补诊断或处置。'])
