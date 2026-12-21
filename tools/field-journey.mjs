// Keep attempts and attendance denominators separate. Missing outcomes
// are unknown, including a return without a matching observation.
export function journeyStats({people}){
 const independent=(key,rows=people)=>[rows.filter(p=>p[key]===1).length,rows.filter(p=>p[key]>0).length]
 const run=key=>people.filter(p=>p[key]===1||p[key]===2)
 const helps=people.filter(p=>Number.isInteger(p.helps)&&p.helps>=0&&p.helps<=999)
 const paired=people.filter(p=>p.pair===1||p.pair===2)
 const wrong=people.filter(p=>p.side>1)
 const measured=people.filter(p=>p.side>0)
 const next=run('return'),week=run('week')
 const source=week.filter(p=>paired.includes(p))
 const pending=people.filter(p=>(!p.return&&(p.resume||p.original||p.recall))||(!p.week&&(p.reopen||p.restore))||
   ((p.reopen||p.restore)&&!paired.includes(p))).map(p=>people.indexOf(p)+1)
 const blockers=new Map()
 for(const p of people)if(p.barrier>1)blockers.set(p.barrier,(blockers.get(p.barrier)||0)+1)
 return {
   helps:[helps.reduce((n,p)=>n+p.helps,0),helps.length],
   wrong:[wrong.length,measured.length],unresolved:wrong.filter(p=>p.side===4).length,
   paired:paired.length,verse:independent('verse'),peer:independent('peer'),
   original:independent('original',next),recall:independent('recall',next),
   week:independent('week'),reopen:independent('reopen',source),restore:independent('restore',source),
   pending,blockers:[...blockers].sort((a,b)=>b[1]-a[1]||a[0]-b[0])
 }
}
export const fieldPhase=key=>['return','resume','original','recall'].includes(key)?'next':
 ['week','reopen','restore'].includes(key)?'week':['motion','model','course'].includes(key)?'feedback':'first'
export function journeyText(data,tasks){
 const s=journeyStats(data)
 const show=([n,base])=>base?n+' / '+base:'未观察'
 const barrier=tasks.find(([key])=>key==='barrier')[2]
 const issues=s.blockers.map(([key,n])=>barrier[key]+' '+n+' 人').join('、')
 const help=s.helps[1]?s.helps[1]+' 人共 '+s.helps[0]+' 次':'未观察'
 return [
  '首日求助 '+help+'。同伴独立打开 '+show(s.peer)+'。出现错侧 '+show(s.wrong)+(s.wrong[0]?'，未纠正 '+s.unresolved+' 人':'')+'。独立区分原文和白话 '+show(s.verse)+'。',
  '次日独立找回原画面 '+show(s.original)+'，独立指认两线 '+show(s.recall)+'。',
  '第七天主动回访 '+show(s.week)+'。首日已另存对照 '+s.paired+' 人，独立重开 '+show(s.reopen)+'，独立恢复 '+show(s.restore)+'。',
  issues?'首次卡点按人数排列　'+issues+'。':'',
  s.pending.length?'试用 '+s.pending.join('、')+' 的回访或首日另存记录待核对，相关任务未纳入对应统计。':''
 ].filter(Boolean)
}
