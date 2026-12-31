import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {preparationGroups,chapters,stages} from './timeAtlasReadBefore.js'
import {decide,rails} from './timeAtlasBookSteps.js'
import {sources,on,ledger} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'

function problem(s){
 const {unit:i,sheet:j,phase:k,mask:m,sample:h}=s
 const set=chapters[i],r=set[j],other=set[(j+1)%set.length],topic=h?other:r
 const place='recall'+i+'-'+j+'-'+h,visible=on(m,k)
 const first=h?2:visible?0:1,second=h?2:m===7?0:1
 const slot=h?'对象不符，不打开旁例。':visible?r.lines[k]:'这一步收起了。'
 return {focus:r.title,subject:'回放所见和条件',
  controls:options(s,['unit','选择一组',preparationGroups,4],['sheet','要回看的关系',set.map(t=>t.title),2],
   ['sample','试着换一张签',['本题签','邻题签']]),
  diagram:done=>ledger([['要查',r.title],['收到',topic.title]])+
   (h?'':sources('收起或补回',m,stages))+
   rails('逐项回看',stages.map((title,n)=>[title,'→',h?'不匹配':on(m,n)?'有记录':'待补',!h&&on(m,n),['phase',n,k===n]]))+
   ledger([[stages[k],slot],done&&['核对',h?'两张签不是同一个问题。':m===7?'三步都在。还须核对新例是否满足条件。':'缺 '+stages.filter((_,n)=>!on(m,n)).join('、')]]),
  questions:[decide(place+k+Number(visible),'当前选中的一步能怎样读？',first,
   [['能回看','本题与签相符，且这一步尚在。'],['本项暂缺','先补回被收起的一项。'],['不属本题','先换回原对象，不能依照相邻关系接续。']],i+k),
   decide(place+'-'+m,'现在能把这一组准备带到新例吗？',second,
   [['可逐项比','只把三步带去对照，结论另核。'],['先补缺项','缺了任一步，都不能把整组当作已复核。'],['须换回原签','邻题即使写得齐全，所问仍不同。']],j)],
  before:'先核对对象，再选一步回看。',instruction:'点击一行，听清它问什么。只补回缺项，或者换用旁边一张签试试。',
  after:'三步分别记录观察、取用的特征和另换例子时要核对的条件。准备齐全也不表示两例结论相同。',
  sources:[r.source],witnesses:[r.row+' 回到本题'],
  links:[reading('回到这则题的图',r.version,r.selection)],
  quiz:['这一行与下一行只差几个字，可以直接合并吗？',['先核对象与依据','直接并入','按距离选'],0,'关系是否相同要回到具体问题。']}
}

export const readerPrelude=caseLesson(254,{unit:0,sheet:0,phase:1,mask:5,sample:0},problem,
 s=>({sheet:(s.sheet+1)%chapters[s.unit].length,mask:7^(1<<((s.phase+1)%3)),phase:(s.phase+1)%3,sample:0}),'重讲与迁移',
 ['准备区是课堂复述。','模板与原有练习按同一个对象匹配。','新的情境仍需独立理由。','不匹配的材料不进入回放。'],
 (s,k,n)=>k==='unit'?{unit:n,sheet:0}:undefined)
