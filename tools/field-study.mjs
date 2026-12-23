// Anonymous formative study. A blank observation is different from a failed task.
import {selections as candidates} from './field-candidates.mjs'
export const attempts=['未观察','独立完成','提示后完成','未完成']
const priorTasks=[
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
const revisit=['未观察','主动回来','邀请后回来','未回来']
const journeyTasks=[
 ...priorTasks,
 ['helps','首日求助次数',null,999,0],
 ['side','同伴核对人体侧别',['未观察','始终正确','自行纠正','提示后纠正','未纠正']],
 ['verse','说出原文与白话的区别',attempts],
 ['pair','另存一组虚构对照',attempts],
 ['original','次日找回原画面与侧别',attempts],
 ['recall','次日读原句指认两线',attempts],
 ['week','第七天回访',revisit],
 ['reopen','第七天重开原对照',attempts],
 ['restore','在空档案恢复并核对顺序',attempts]
]
const readingTasks=[
 ...journeyTasks,
 ['findPair','从简体词句找到原典对读',attempts],
 ['drawing','区分古文与编者画法',attempts],
 ['readPeer','同伴打开同一组并找到出处',attempts],
 ['bookmark','保存一组对读书签',attempts],
 ['continuePair','次日回到同一组和阅读方式',attempts],
 ['restorePair','第七天在空档案找回对读书签',attempts]
]
export const tasks=[...readingTasks,
 ['sameWord','首日区分两处大指并保存',attempts],
 ['samePeer','同伴找回当前词位和出处',attempts],
 ['sameNext','次日回到原来的两幅和顺序',attempts],
 ['sameWeek','第七天合并收藏并辨认词位',attempts]]
const results=['未测','通过','遇阻','无法测量']
const priorPhones=[
 ['cold','弱网首次进入可操作',results],['qr','扫码打开同一幕和侧别',results],
 ['rotate','横竖屏与双指缩放',results],['resume','切后台后继续',results],
 ['offline','断网关闭后重开',results],['cache','恢复网络后修复缓存',results],
 ['memory','连续 10 分钟无丢失或崩溃',results],['fallback','中断后的恢复或文字入口',results],
 ['ms','冷启动毫秒',null,600000],['eco','节能 FPS',null,240],['smooth','流畅 FPS',null,240],
 ['high','高清 FPS',null,240],['ultra','极致 FPS',null,240]
]
const journeyPhones=[
 ...priorPhones,
 ['groupQr','实扫整组并核对顺序',results],
 ['paste','离线粘贴完整编号换侧',results],
 ['legacy','旧版逐幅与简化说明',results],
 ['video','导出视频并在相册回放',results],
 ['sheet','离线打开图文页',results],
 ['layers','分层换侧与退出重开',results],
 ['archive','分类备份及恢复',results],
 ['wristMs','腕后首镜可看毫秒',null,600000],
 ['readyMs','离线就绪毫秒',null,600000]
]
const readingPhones=[
 ...journeyPhones,
 ['pairLink','接收原典编号并核对两段原文',results],
 ['pairSheet','离线读本、单句二维码与返回',results]
]
export const phoneTasks=[...readingPhones,
 ['pageCode','实扫整份后打开另一页的精确编号',results],
 ['systemShare','经系统分享转发并核对接收内容',results],
 ['coldPair','离线重启后重开原对照与依据',results],
 ['pinMerge','换机逐条合并并撤回',results]]
const blank=list=>Object.fromEntries(list.map(([key,,values])=>[key,values?0:null]))
export function sheet(version,build){
 return {format:'guanluo-study/6',version,build,people:Array.from({length:5},()=>blank(tasks)),phones:{ios:blank(phoneTasks),android:blank(phoneTasks)}}
}
function check(ok){if(!ok)throw Error('格式、字段或构建编号不匹配，当前记录未改变。')}
export const exact=(a,b)=>a!==null&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>Object.hasOwn(a,k))
function validate(row,list){
 check(exact(row,blank(list)))
 for(const [key,,values,max,min=1] of list){
   const n=row[key]
   check(values?Number.isInteger(n)&&n>=0&&n<values.length:n===null||Number.isInteger(n)&&n>=min&&n<=max)
 }
}
export function checked(data,version,build){
 const base=sheet(version,build)
 check(exact(data,base)&&data.version===version&&data.build===build)
 check(Array.isArray(data.people)&&data.people.length===5&&exact(data.phones,base.phones))
 if(['guanluo-study/1','guanluo-study/2','guanluo-study/3','guanluo-study/4','guanluo-study/5'].includes(data.format)){
   const journey=data.format==='guanluo-study/4'
   const reading=data.format==='guanluo-study/5'
   const previous=reading?readingTasks:journey?journeyTasks:priorTasks.filter(([k])=>data.format==='guanluo-study/1'?!Object.hasOwn(candidates,k):data.format==='guanluo-study/2'?k!=='course':true)
   for(const row of data.people)validate(row,previous)
   for(const row of Object.values(data.phones))validate(row,reading?readingPhones:journey?journeyPhones:priorPhones)
   // A same-build older form can supply only fields it actually measured.
   for(const [i,row] of data.people.entries())Object.assign(base.people[i],row)
   for(const key of Object.keys(base.phones))Object.assign(base.phones[key],data.phones[key])
   check(!conflict(base))
   return base
 }
 check(data.format===base.format)
 for(const row of data.people)validate(row,tasks)
 for(const row of Object.values(data.phones))validate(row,phoneTasks)
 check(!conflict(data))
 return data
}
export function conflict({people}){
 for(const [i,row] of people.entries()){
   const who='试用 '+(i+1)+' · '
   if(row.return===3&&(row.resume||row.original||row.recall||row.continuePair||row.sameNext))return who+'选择了次日未回来，请核对次日任务。'
   if(row.week===3&&(row.reopen||row.restore||row.restorePair||row.sameWeek))return who+'选择了第七天未回来，请核对第七天任务。'
 }
 return ''
}
export function countPeople({people}){
 const total=predicate=>people.filter(predicate).length
 const done=(row,min)=>['wrist','explain','link','peer'].every(k=>min?row[k]===1:row[k]!==0)
 return {observed:total(r=>done(r,false)),independent:total(r=>done(r,true)),
  nextKnown:total(r=>r.return!==0),voluntary:total(r=>r.return===1),
  resumeKnown:total(r=>[1,2].includes(r.return)&&r.resume!==0),resume:total(r=>[1,2].includes(r.return)&&r.resume===1)}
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
