import {options,caseLesson} from './timeAtlasSeminarCase.js'
import {decide,rails,detail} from './timeAtlasBookSteps.js'
import {reading} from './timeAtlasSeminarKit.js'
import {uses} from './timeAtlasReadingUses.js'

const rel=['甲记 · 这株的芽','乙记 · 另一株','借扇面比较形状','纸签 · 未写对象']
const reasons=[
 '对象和问题都对得上，本次记录只回答这一条。',
 '另一株的记录在另一问可用，本问没有增加材料。',
 '扇面只提供形状的比方，不能替代观察。',
 '没有说明对象，先标缺口，不能猜它指向哪株。'
]
const counts=['一份','两份','三份'].map((x,i)=>[x,['重复显示同一人的观察，原来的来路只有一条。','多一位独立观察者，才增加一份。','原先的一份加两份独立记录，转述不用再加。'][i]])
function problem(s){
 const {edge:e,copies:r,added:n}=s
 const list=uses.map((x,i)=>[x,reasons[i]]).filter((_,i)=>i!==(e===3?1:3))
 return {focus:'一条连线，一项判断',subject:'同一株幼苗的叶芽形状',
  controls:options(s,['copies','同一记录另抄几次',['一次','两次','三次']],['added','另有几组独立观察',['没有','一组','两组']]),
  diagram:done=>rails('点选当前核对的材料',rel.map((from,i)=>[from,e===i&&done?uses[i]:'能说明',i===1?'另一问':'本题',i<2,['edge',i,e===i]]))+
    detail('将所选纸条展示一次，再转述 '+(r+1)+' 次。另加 '+n+' 份独立记录。共显示 '+(2+r+n)+' 条。'+(done?'　'+counts[n][0]+'独立来路。':'')),
  questions:[decide('count'+n,'这一组条目来自几份独立记录？',n,counts,1),
    decide('edge'+e,'单看所选纸条，对本题有什么用？',list.findIndex(x=>x[0]===uses[e]),list,2)],
  before:'每次只选一张纸条做试算。其他行不参与计数。独立记录的份数与它能支持哪个问题分开看。',
  instruction:'先点一行，想一想可以把它连到哪一问。再试着只改变转述次数。',
  after:'多次抄写未增加独立的观察。来路独立，也要逐一核对问题和对象。',
  sources:[['PBRRQVZHK','BRG2ZFET'],['PAR4ARGDB','ARLQR6ML']],witnesses:['methods.4 观察与解释','methods.6 同序与同构'],
  links:[reading('同件材料换提问',185),reading('回看用途',223,{slip:e===1?2:e})],
  quiz:['同一记录在两个教师行出现，这时怎样计数？',['按行相加','按页相加','同件计一'],2,'先按独立来路归并，再看各行在问哪件事。']}
}
export const evidenceUse=caseLesson(224,{edge:0,copies:2,added:0},problem,
 s=>({edge:(s.edge+1)%4,added:(s.added+1)%3,copies:(s.copies+1)%3}),'查读与基本关系',[
 '一组虚拟观察用来练习核对。','卡片对应提问方式和同件材料的复用，纸条供练习。',
 '只有独立的记录才增加来路数，能否使用另问。','四类用途各自成立，缺一项不能从另一项借来。'
])
