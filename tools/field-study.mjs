// Anonymous formative study. A blank observation is different from a failed task.
import {selections as candidates} from './field-candidates.mjs'
export const attempts=['未观察','独立完成','提示后完成','未完成']
export const tasks=[
 ['wrist','找到手腕',attempts],['explain','复述两条线',attempts],
 ['link','生成分享',attempts],['peer','同伴打开同一幕',attempts],
 ['save','本机保存',attempts],['return','次日回访',['未观察','主动回来','邀请后回来','未回来']],
 ['resume','找到续看',attempts],
 ['barrier','首次卡点',['未观察','全程顺利','找入口','转动模型','区分两线','资料','分享','同伴接收','保存','续看','加载','其他']],
 ['seconds','总秒数',null,86400],
 ['motion','想补的定格讲解',['未记录',...candidates.motion.map(item=>item.name)]],
 ['model','需复查的模型位置',['未记录',...candidates.model.map(item=>item.name)]],
 ['course','想对读的两处位置',['未记录',...candidates.course.map(item=>item.name)]]
]
const results=['未测','通过','遇阻','无法测量']
export const phoneTasks=[
 ['cold','弱网首次进入可操作',results],['qr','扫码打开同一幕和侧别',results],
 ['rotate','横竖屏与双指缩放',results],['resume','切后台后继续',results],
 ['offline','断网关闭后重开',results],['cache','恢复网络后修复缓存',results],
 ['memory','连续 10 分钟无丢失或崩溃',results],['fallback','中断后的恢复或文字入口',results],
 ['ms','冷启动毫秒',null,600000],['eco','节能 FPS',null,240],['smooth','流畅 FPS',null,240],
 ['high','高清 FPS',null,240],['ultra','极致 FPS',null,240]
]
const blank=list=>Object.fromEntries(list.map(([key,,values])=>[key,values?0:null]))
export function sheet(version,build){
 return {format:'guanluo-study/3',version,build,people:Array.from({length:5},()=>blank(tasks)),phones:{ios:blank(phoneTasks),android:blank(phoneTasks)}}
}
function check(ok){if(!ok)throw Error('格式、字段或构建编号不匹配，当前记录未改变。')}
export const exact=(a,b)=>a!==null&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>Object.hasOwn(a,k))
function validate(row,list){
 check(exact(row,blank(list)))
 for(const [key,,values,max] of list){
   const n=row[key]
   check(values?Number.isInteger(n)&&n>=0&&n<values.length:n===null||Number.isInteger(n)&&n>=1&&n<=max)
 }
}
export function checked(data,version,build){
 const base=sheet(version,build)
 check(exact(data,base)&&data.version===version&&data.build===build)
 if(['guanluo-study/1','guanluo-study/2'].includes(data.format)&&Array.isArray(data.people)){
   const previous=tasks.filter(([k])=>data.format==='guanluo-study/1'?!Object.hasOwn(candidates,k):k!=='course')
   for(const row of data.people)validate(row,previous)
   data={...data,format:base.format,people:data.people.map(row=>({motion:0,model:0,...row,course:0}))}
 }
 check(data.format===base.format)
 check(Array.isArray(data.people)&&data.people.length===5&&exact(data.phones,base.phones))
 for(const row of data.people)validate(row,tasks)
 for(const row of Object.values(data.phones))validate(row,phoneTasks)
 return data
}
export function countPeople({people}){
 const total=predicate=>people.filter(predicate).length
 const done=(row,min)=>['wrist','explain','link','peer'].every(k=>min?row[k]===1:row[k]!==0)
 return {observed:total(r=>done(r,false)),independent:total(r=>done(r,true)),
  nextKnown:total(r=>r.return!==0),voluntary:total(r=>r.return===1),
  resumeKnown:total(r=>r.resume!==0),resume:total(r=>r.resume===1)}
}

export function reviewNeeds({people,phones}){
 const selected=new Map()
 for(const row of people)for(const [kind,list] of Object.entries(candidates)){
   const value=row[kind]
   if(!value)continue
   const key=kind+':'+value
   if(!selected.has(key))selected.set(key,{key,kind,count:0,...list[value-1]})
   selected.get(key).count++
 }
 const items=[...selected.values()].sort((a,b)=>b.count-a.count||a.hash.localeCompare(b.hash))
 const issues=[],unknown=[]
 const target={eco:24,smooth:30,high:60,ultra:60}
 for(const [key,title] of [['ios','iPhone'],['android','Android']]){
   const row=phones[key]
   for(const [name,label,values,max] of phoneTasks){
     const v=row[name]
     const field=title+' '+label
     if(!values&&(!Number.isInteger(v)||v<=0||v>max))unknown.push(field)
     else if(values?v===2:v<target[name])issues.push(field+(values?'':' '+v+'，参考 '+target[name]))
     else if(values&&v!==1)unknown.push(field)
   }
 }
 const advice=issues.length?'先处理设备问题，暂缓扩充镜头。'+issues.join('、'):
   unknown.length?'两类实机验收尚未完成，待补 '+unknown.length+' 项。':
   items[0]?.count>=2?'先核对重复反馈的来源和空间依据，再评估是否补充。':'尚无重复反馈，继续观察。'
 return {items,issues,unknown,advice}
}
