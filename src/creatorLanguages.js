import {motionMatches,wristAlias} from './motionTerms.js'
import {traditionalText} from './chineseScript.js'
import {activeLanguage} from './studyLanguages.js'
import {displayShot,title} from './storyboard.js'
import {availableShots,shotKey} from './shotOptions.js'

// Only catalogue phrases are indexed. No prompts, author notes or drafts
// enter these reusable search entries.
let choices
const normalize=text=>text.normalize('NFKC').trim().toLowerCase()
export function creatorIndex(){
 return choices??=availableShots().map(step=>{
   const key=shotKey(step),cn=title(step),tw=traditionalText(cn),en=displayShot(step,'en').title
   const search=normalize([key,cn,tw,en].join(' '))
   return {key,step,search,caption:lang=>lang==='en'?en:lang==='zh-Hant'?tw:cn}
 })
}
export function creatorChoices(text){
 const motion=motionMatches(text)
 if(motion.length)return motion.flatMap(m=>m.pair||[m.step])
   .map(step=>creatorIndex().find(s=>s.step.kind==='frame'&&s.step.id===step.id)).filter(Boolean)
 const wrist=wristAlias(text)
 if(wrist)return creatorIndex().filter(s=>s.step.kind==='fork'&&(!wrist.side||wrist.side===s.step.side))
   .sort((a,b)=>Number(!!b.step.hands)-Number(!!a.step.hands))
 const words=normalize(text).split(/\s+/)
 return creatorIndex().filter(s=>words.every(w=>s.search.includes(w)))
}
export function workName(step,suffix='',lang=activeLanguage()){
 const title=displayShot(step,lang).title+suffix
 return title.length>50?title.slice(0,49).trimEnd()+'…':title
}
export const makerText=(cn,en,lang=activeLanguage())=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
const status={
 '未匹配内置镜头。试试「用一分钟讲解肺经」。':'No matching shots. Try “Explain the lung channel in one minute”.',
 '已替换当前分镜，导出前请核对镜头与出处。':'Replaced the sequence. Check the shots and sources before export.',
 '已保存一份本机草稿。':'Draft saved on this device.',
 '尚无本机草稿。':'No draft saved on this device.',
 '草稿类型不符。':'This file is not a tour draft.',
 '已打开本机草稿。':'Saved draft opened.',
 '已删除本机草稿。':'Saved draft deleted.',
 '请先确认编排的分发许可。':'Confirm distribution rights before exporting.',
 '已生成本机文件，没有上传或发布。':'File created locally. Nothing was uploaded or published.',
 '请注明名称、作者和资料来源，勿填写代码或控制字符':'Check title, byline and source. Avoid code and control characters.',
 '请检查镜头编号和作者说明':'Check the shot ID and author note.',
 '请检查镜头、时长（4 至 20 秒）和方向':'Check the shots, duration (4 to 20 seconds) and view.'
}
export function makerStatus(message){
 return makerText(message,Object.hasOwn(status,message)?status[message]:message)
}
