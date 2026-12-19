import {sleepShots,sleepIntent} from './sleepCourse.js'
import {circadian} from './circadian.js'
import {normalize} from './knowledge.js'

// Only curated sleep material is eligible. URLs, meshes and camera settings stay local.
const topics=[
 ['clock','周期 一天 节律 24小时'],
 ['light','阳光 眼睛 光信号 对时 晒太阳 晨光'],
 ['clock','清晨 皮质醇 早上 起床 睡醒'],
 ['clock','体温 温度'],
 ['drive','睡意 补觉 午睡 午觉 清醒 犯困 累了'],
 ['drive','腺苷 腺甘 积累 累积 越来越困'],
 ['clock','时差 时区 出国 飞机 跨国 倒时差'],
 ['clock','夜班 倒班 轮班 班次 通宵'],
 ['night','入夜 天黑 天暗 黑暗 褪黑素'],
 ['night','手机 屏幕 电视 电脑 夜灯 开灯 关灯 蓝光 亮光 人造光'],
 ['clock','很困 睡不着 入睡 困意 睡醒'],
 ['night','青少年 小朋友 儿童 孩子 学生 青春期 年龄 晚睡']
]
const aliases={
 relation:'心肾 心火 肾水 水火 涉及肾 提到肾',concept:'概念 区别 等同 一回事 一样 中医的肾',
 kidney:'双肾 后腰 肾脏 背面',heart:'心脏',tcm:'不寐 中医 传统',drive:'睡眠压力',
 clock:'生物钟 节律',light:'光线 光照 眼睛',night:'灯光 晚上 夜里 夜间'
}
const passages=[
 ...Object.entries(sleepShots).map(([id,s])=>({id,scene:id,title:s.title,text:s.lines.join(''),source:s.source,tags:aliases[id]||''})),
 ...circadian.map(({title,text,source},i)=>{
   const [scene,tags]=topics[i]
   return {id:'rhythm'+i,scene,title,text,source,tags}
 })
]
export const sleepLibrary=Object.fromEntries(passages.map(p=>[p.id,p]))
export function retrieveSleep({question,scene,history=[]}){
 const q=normalize(question),hint=sleepIntent(q,scene)
 const pairs=new Set(Array.from(q.slice(1),(_,i)=>q.slice(i,i+2)))
 const previous=history.at(-1)?.refs||[]
 const ranked=passages.map(p=>{
   const text=normalize(p.title+p.text)
   let score=p.id===hint?8:0
   for(const tag of p.tags.split(' '))if(tag&&q.includes(tag))score+=6
   for(const pair of pairs)if(text.includes(pair))score++
   if(previous.includes(p.id))score+=4
   if(p.id===scene)score+=3
   return {p,score}
 }).sort((a,b)=>b.score-a.score)
 // Reserve a slot for the visible scene even when a new topic matches many cards.
 const items=ranked.slice(0,6).map(r=>r.p)
 if(!items.some(p=>p.id===scene))items.push(sleepLibrary[scene])
 return items
}
const sensitive=/sk[-_][a-z0-9_-]{5,}|api[\s_-]*key|密码|密钥|身份证|手机号|电话是|住址|@|(?:\d[\s-]*){7}/i
export function sleepGuard(text,scene){
 if(typeof text!=='string'||!text.trim()||text.length>160||sensitive.test(text.normalize('NFKC')))return 'private'
 const op=sleepIntent(text,scene)
 if(['urgent','safety','concern'].includes(op))return op
 const q=normalize(text)
 if(/自杀|自残|想死|不想活|伤害自己|呼吸停止|呼吸不了|胸口疼|胸疼|意识不清|喘不过气/.test(q))return 'urgent'
 if(/肾虚|什么病|生病了|得了|治失眠|用法|疗程|几毫克|开个方|帮我看病|治愈|安眠|吃多少|怎么服|补肾/.test(q))return 'safety'
}
const unsafe=/处方|开方|用药|药物|安眠药|中药|针灸|穴位|按揉|艾灸|治疗|疗效|治愈|根治|治好|剂量|毫克|微克|服用|口服|吃[一二三两\d]|补充剂|肾虚|补肾|确诊|诊断|辨证|你(?:患|有|得|是|应|需要|属于|可以试)|不用就医|无需就医|保证|一定会|[a-z]{3,}|[<>\/{}@\\\x00-\x1f]/i
function validLine(line){
 return typeof line==='string'&&line.length<=70&&/[\u3400-\u9fff]/.test(line)&&
   /^[^。？！!?]+[。？！!?]$/.test(line)&&!unsafe.test(line.normalize('NFKC').replace(/\s/g,''))&&!sensitive.test(line)
}
// Recheck the same closed set on both sides of the loopback boundary.
export function checkSleepAnswer(data,candidates=passages){
 const {scene,lines,refs}=data
 if(!Array.isArray(lines)||!lines.length||lines.length>3||!lines.every(validLine)||
    !Array.isArray(refs)||refs.length!==lines.length||
    !refs.every(id=>candidates.some(p=>p.id===id))||
    !refs.some(id=>sleepLibrary[id].scene===scene))throw Error('sleep answer')
 return {scene,lines,refs}
}
