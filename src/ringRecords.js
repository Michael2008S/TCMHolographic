// Local calendar days stay attached to the entry even after a time zone change.
export const ranges=[1,7,30,90,Infinity]
export const pad=n=>String(n).padStart(2,'0')
export const localDay=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
export const serial=day=>Date.parse(day+'T00:00:00Z')/86400000
export const shift=(day,days)=>new Date((serial(day)+days)*86400000).toISOString().slice(0,10)
export const validDay=day=>typeof day==='string'&&/^\d{4}-\d\d-\d\d$/.test(day)&&Number.isFinite(serial(day))&&shift(day,0)===day
export const periods=['时间不详','凌晨','早上','上午','中午','下午','晚上']
export const feelings=['紧绷','酸胀','不适','疲惫','刺痛','轻松','其他']
export const durations=['刚刚开始','间歇出现','持续存在','已经结束','不确定']
export const scenes=['电脑办公','久坐','饭后','运动后','休息时','通勤','其他','未填写']
export const sides=['左侧','右侧','中间']
// Representative rays for the list picker. Positive model X is anatomical left.
export const areas={
  额头:[0,.744,1],头面:[0,.678,1],后脑:[0,.71,-1],肩颈:[.128,.499,1],
  胸部:[.075,.404,1],背部:[.075,.39,-1],腹部:[.055,.217,1],腰部:[.07,.204,-1],
  上臂:[.275,.373,1],前臂:[.424,.223,1],手部:[.554,.084,1],
  髋部:[.1,.025,-1],大腿:[.11,-.198,1],膝部:[.14,-.372,1],小腿:[.16,-.53,1],足部:[.193,-.772,1]
}
export function locate([x,y,z]){
 const a=Math.abs(x),back=z<.018
 const area=y>.593?(back?'后脑':y>.703?'额头':'头面')
   :a>.505?'手部':a>.35?'前臂':a>.203&&y>.11?'上臂'
   :y>.463?'肩颈':y>.29?(back?'背部':'胸部'):y>.094?(back?'腰部':'腹部')
   :y>-.085?'髋部':y>-.305?'大腿':y>-.427?'膝部':y>-.695?'小腿':'足部'
 return {area,side:a<.029?'中间':x>0?'左侧':'右侧'}
}
export const bilateral=area=>['上臂','前臂','手部','大腿','膝部','小腿','足部'].includes(area)
export const label=r=>(r.side==='中间'?'':r.side)+r.area
export function inRange(rows,today,days){
 return rows.filter(r=>r.day<=today&&serial(today)-serial(r.day)<days)
  .sort((a,b)=>b.day.localeCompare(a.day)||b.created-a.created)
}
export function group(rows,key){
 const groups=new Map()
 for(const row of rows){
   const k=key(row)
   if(!groups.has(k))groups.set(k,[])
   groups.get(k).push(row)
 }
 return [...groups].sort((a,b)=>b[1].length-a[1].length)
}
export function summarize(rows,today,days){
 const dates=[...new Set(rows.map(r=>r.day))].sort()
 const weekday=rows.filter(r=>((serial(r.day)+3)%7+7)%7<5)
 const last=group(rows,r=>label(r)+' · '+r.feeling).map(([key,list])=>{
   const day=list.map(r=>r.day).sort().at(-1)
   return {key,day,gap:serial(today)-serial(day)}
 }).sort((a,b)=>b.gap-a.gap)[0]
 // Compare only full seven-day windows inside the selected period. Prefer the latest tie.
 let best=null
 if(days>=7){
   const window=new Set(dates)
   for(const d of dates){
     const end=d>shift(today,-6)?today:shift(d,6)
     const start=shift(end,-6)
     const count=Array.from({length:7},(_,i)=>window.has(shift(start,i))).filter(Boolean).length
     if(!best||count>=best.count)best={start,end,count}
   }
 }
 return {dates,weekday,places:group(rows,label),last,best}
}
export const archiveKey='guanluo.stage.rings.v1'
export function decode(raw){
 if(raw===null)return []
 const rows=JSON.parse(raw)
 if(!Array.isArray(rows)||new Set(rows.map(r=>r.id)).size!==rows.length||!rows.every(r=>
   r?.source==='self'&&typeof r.id==='string'&&Number.isSafeInteger(r.created)&&validDay(r.day)&&
   typeof r.area==='string'&&Object.hasOwn(areas,r.area)&&sides.includes(r.side)&&periods.includes(r.period)&&
   feelings.includes(r.feeling)&&scenes.includes(r.scene)&&durations.includes(r.duration)&&
   Number.isInteger(r.level)&&r.level>=0&&r.level<=10&&typeof r.note==='string'&&r.note.length<=300&&
   (r.anchor===null||(typeof r.anchor.model==='string'&&Number.isInteger(r.anchor.triangle)&&r.anchor.triangle>=0&&
     Array.isArray(r.anchor.weights)&&r.anchor.weights.length===3&&r.anchor.weights.every(v=>Number.isFinite(v)&&v>=-1e-6&&v<=1.000001)&&
     Math.abs(r.anchor.weights.reduce((a,b)=>a+b)-1)<1e-5))
 ))throw Error('档案格式不兼容')
 return rows
}
