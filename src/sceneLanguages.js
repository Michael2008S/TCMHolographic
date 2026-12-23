import {readingWordsForCommand} from './lessonPhrases.js'
import {simplifiedCommand,traditionalText} from './chineseScript.js'
import {activeLanguage,studyText,studyTerms} from './studyLanguages.js'
import {motionTerms} from './motionTerms.js'
import {englishRelation} from './relationCommands.js'
import {structureNames,channelName} from './atlasNames.js'
import {catalog} from './structures.js'
import {channels} from './routes.js'
import {frameReading} from './frameDialogue.js'
import {valveSpecs} from './valveCycle.js'
import {frameGroups} from './teachingFrames.js'
import {detailFor} from './detailShots.js'

// This is a closed vocabulary. A request is matched as a whole, then goes
// back through the same guards and scene resolver as the original controls.
const names=new Map(catalog.map(([id,cn])=>[structureNames[id].toLowerCase(),cn]))
export const commandNames=studyTerms.map(({id,i,english,name})=>{
 const place=name==='膈肌'||name==='心脏'
 const group=id==='cage'?['胸廓','thorax']:['心肺','lungs']
 return {id,i,english:english+(place?' ('+group[1]+')':''),name:(place?group[0]:'')+name}
})
for(const {name,english} of commandNames)names.set(english.toLowerCase(),name)
for(const [en,cn] of Object.entries({lungs:'肺部',lung:'肺部',diaphragm:'胸廓膈肌','qi diagram':'气机图例',qi:'气机图例',wrist:'手腕',ankle:'足踝','right wrist':'右腕','left wrist':'左腕','right ankle':'右足踝','left ankle':'左足踝'}))names.set(en,cn)
const actions=new Map([
 ['camera view','镜头状态'],['what is this','当前画面是什么'],['what am i looking at','当前画面是什么'],['what phase is this','现在是什么阶段'],['which phase is this','现在是什么阶段'],['current phase','现在是什么阶段'],
 ['what direction is the arrow pointing','图例指向哪个方向'],['which direction','现在是哪个方向'],['which way is the arrow pointing','图例指向哪个方向'],
 ['is it open','它开着吗'],['is it closed','它关着吗'],['is it open or closed','它开着还是关着'],['next frame','下一帧'],['previous frame','上一帧'],
 ['compare frames','比较上一帧'],['compare with the previous frame','比较上一帧'],['go back','回到刚才'],['swap sides','看看另一侧'],['show the other side','看看另一侧'],
 ['pause animation','暂停当前演示'],['resume animation','继续当前演示'],['pause','暂停当前演示'],['resume','继续当前演示']
])
const phases=new Map([
 ['end inhale','吸气末'],['end of inhalation','吸气末'],['end exhale','呼气末'],['end of exhalation','呼气末'],
 ['filling','充盈'],['ejection','射血'],['isovolumic','等容'],['isovolumic phase','等容'],
 ['upward','升'],['downward','降'],['outward','出'],['inward','入'],['rise','升'],['fall','降']
])
const phaseName={吸气:'Inhalation',呼气:'Exhalation',吸气末:'End inhale',呼气末:'End exhale',充盈:'Filling',射血:'Ejection',等容:'Isovolumic',升:'Upward',降:'Downward',出:'Outward',入:'Inward'}
const lectures=new Map([['this frame','这一帧'],['the current frame','这一帧'],['current frame','这一帧'],['this structure','这个结构'],['current structure','这个结构'],['two paths','腕后两条线'],['two lines at the wrist','腕后两条线'],['this','当前画面'],['this view','当前画面'],['breathing','呼吸'],['the current view','当前画面']])
for(const id of Object.keys(channels))lectures.set(channelName(id,'en').toLowerCase(),channels[id].name)
function englishCommand(q){
 if(actions.has(q))return actions.get(q)
 const fork=/^(?:show (?:me )?(?:the )?)?(?:(left|right) )?(?:two paths|two lines at the wrist|wrist branch)$/.exec(q)
 if(fork)return '用半分钟讲解'+(fork[1]?fork[1]==='right'?'右':'左':'')+'腕后两条线'
 const gate=q.match(/^is (?:the )?(.+?) (?:open|closed|open or closed)$/)
 if(gate&&Object.hasOwn(valveSpecs,names.get(gate[1])))return names.get(gate[1])+'开着还是关着'
 const compare=q.match(/^compare (.+) (?:with|and) (.+)$/)
 if(compare&&phases.has(compare[1])&&phases.has(compare[2]))return '比较'+phases.get(compare[1])+'和'+phases.get(compare[2])
 const hold=q.match(/^(?:hold at|freeze at|show|switch to) (?:the )?(.+)$/)
 if(hold&&phases.has(hold[1]))return '定格到'+phases.get(hold[1])
 const show=q.match(/^(?:show|show me|open|focus on|find) (?:the )?(.+)$/)
 if(show&&names.has(show[1]))return '看看'+names.get(show[1])
 const membership=q.match(/^which channel does (.+?) belong to$/)
 if(membership){
   const name=englishRelation('which channel '+membership[1]+' belongs to')
   if(name)return '用一分钟讲解'+name
 }
 const plan=q.match(/^explain (?:the )?(.+?)(?: in (one minute|1 minute|\d{2,3} seconds))?$/)
 if(plan){
   const subject=plan[1]
   let name=lectures.get(subject)||names.get(subject)||englishRelation(subject)||motionTerms(subject)[0]?.label
   const cycle=subject.match(/^(.+) (motion|movement|opening and closing)$/)
   if(cycle){
     const part=names.get(cycle[1])
     if(Object.hasOwn(valveSpecs,part))name=part+'的开合'
     if(/^[左右]肺[上中下]叶$/.test(part))name=part+'的呼吸变化'
   }
   if(name)return '用'+(plan[2]?.endsWith('seconds')?parseInt(plan[2])+'秒':'一分钟')+'讲解'+name
 }
}
export function sceneWords(text){
 if(typeof text!=='string'||!text.trim()||text.length>120||/[<>\x00-\x1f]/.test(text))return
 const reading=readingWordsForCommand(text)
 if(reading!==text)return {cn:reading,language:/[a-z]/i.test(text)?'en':text!==simplifiedCommand(text)?'zh-Hant':'zh-CN'}
 if(/\p{Script=Han}/u.test(text)){
   const cn=simplifiedCommand(text)
   if(cn!==text)return {cn,language:'zh-Hant'}
   return
 }
 const q=text.trim().toLowerCase().replace(/[?.!]$/,'').replace(/ +/g,' ').replace(/^please /,'')
 const cn=englishCommand(q)
 if(cn)return {cn,language:'en'}
}
export const commandHint='Try “Show the left upper lobe”, “Hold at end inhale”, “Next frame”, “Compare frames” or “Go back”. Try “Which channel does LU7 belong to?” or use the atlas search for other names. Only supported teaching commands are handled here.'
export function unsupportedCommand(text){
 return typeof text==='string'&&/^(?:please +)?(?:show|open|focus on|find|explain|hold at|freeze at|switch to|compare|swap sides|go back|next frame|previous frame|is it|what phase|which phase|pause|resume)\b/i.test(text.trim())
}

const pick=['Show the left upper lobe','Show the mitral valve','Show the Qi diagram']
const byGroup={air:pick[0],heart:pick[1],qi:pick[2]}
const read=['What phase is this?','Next frame','Compare frames','Go back']
const english=s=>studyText(s,'en')
function label(r){return r.group==='qi'?'Qi diagram':english(r.name)}
function phase(r,which=r.label){
 const v=valveSpecs[r.name]
 const open=v&&which===(v.side==='inlet'?'充盈':'射血')
 return phaseName[which]+(v?(open?' · open':' · closed'):'')
}
function describe(r){
 const lead=label(r)+' · '
 if(r.disabled)return lead+'Animation off.'
 const text=lead+phase(r)+'. '+(r.paused?'Paused.':'Playing. Read at the time of the question.')
 return text+(r.group==='qi'?' Arrows illustrate traditional concepts only.':r.group==='heart'?' Illustrative valve motion only.':' Compare the rib cage and diaphragm.')
}
function sceneName(s){
 const a=s?.anatomy,p=a?.plate
 if(p?.study)return english(detailFor({kind:'detail',id:p.study+'.'+p.focus,side:a.closeSide}).label)
 if(a?.selected?.length&&!p&&!s.layers?.xray)return a.selected.map(id=>structureNames[id]).join(', ')
 const path=s?.path
 if(path&&!s.layers?.xray){
   const route=channels[path.id],point=route?.points[path.point]
   return channelName(path.id,'en')+(point?' · '+point.id:'')+(path.side==='L'?' · Left':path.side==='R'?' · Right':'')
 }
}
export function localReply(reply,intent,current,previous){
 const lang=intent.language||activeLanguage()
 if(lang==='zh-Hant')return {...reply,language:lang,text:traditionalText(reply.text),source:reply.source&&traditionalText(reply.source),prompts:reply.prompts?.map(traditionalText)}
 if(lang!=='en'||!intent.language)return reply
 const r=frameReading(current),name=sceneName(current)
 const say=(text,prompts=pick,source='')=>({...reply,language:'en',text,source,prompts})
 const source='Local atlas · Teaching illustration pending review.'
 const missing=()=>say('Select a matching model or diagram first.',intent.group?[byGroup[intent.group]]:pick)
 if(intent.op==='back'){
   if(!reply.restored)return say(reply.retry?'View unavailable. Try again.':'No earlier view in this conversation.',reply.retry?['Go back']:pick)
   return say('Restored the previous view.'+(r?' '+describe(r):name?' '+name+'.':''),r?read:['What is this?'],source)
 }
 if(intent.op==='motionDirection'&&r?.group==='qi')return say('Do you mean the arrow or the camera?',['Which way is the arrow pointing?','Camera view'])
 if(reply.camera){
   const {face,pitch,zoom}=reply.camera
   const name={正面:'Front',左前:'Left front',左侧:'Left',左后:'Left rear',背面:'Rear',右后:'Right rear',右侧:'Right',右前:'Right front'}[face]
   return say(name+(pitch>.26?' from above':pitch<-.26?' from below':'')+' · Zoom '+Math.round(zoom*100)+'%.'+(r?' '+describe(r):''),r?read:pick,'Read from this camera and playback controls.')
 }
 if(['motion','motionPlay','hold','frameCompare'].includes(intent.op)){
   if(!r)return missing()
   if(intent.op==='frameCompare'){
     const before=frameReading(previous)
     const labels=intent.labels||[before?.label,r.label]
     const holds=frameGroups[r.group].map(f=>'Hold at '+phaseName[f.label].toLowerCase())
     if(reply.comparison)return say(label(r)+'\n'+(intent.labels?'':'Previous · ')+phase(r,labels[0])+'\n'+(intent.labels?'':'Current · ')+phase(r,labels[1]),holds.concat('Go back'),'Teaching frames only. View unchanged. Pending review.')
     if(reply.reference)return say('Both readings match. '+label(r)+' · '+phase(r,labels[0])+'.',holds,source)
     return say('Choose two frames of the same model or diagram before comparing.',holds)
   }
   if(!reply.reference){
     if(intent.gate&&intent.valve)return say('Select the '+english(intent.valve).toLowerCase()+' first.',['Show the '+english(intent.valve).toLowerCase()])
     return missing()
   }
   return say(describe(r),read,source)
 }
 if(['local','describe','swap','select'].includes(intent.op)){
   if(intent.op==='swap'&&!reply.action)return say('Select a paired wrist or foot before changing sides.',pick)
   if(!name&&!r)return say('Choose a part or diagram to inspect.',pick)
   const paired=['wrist','ankle'].includes(current?.anatomy?.plate?.study)
   return say(r?describe(r):name+'.',r?read:['Explain this',...(paired?['Swap sides']:[]),'Go back'],source)
 }
 return reply
}
