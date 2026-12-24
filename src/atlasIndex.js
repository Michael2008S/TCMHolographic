import {catalogueStory} from './lessonOrigin.js'
import {cultureTalk} from './cultureTalk.js'
const shortCourse=(raw,lang)=>catalogueStory(raw,lang)||(/^为什么两句都写/.test(raw)?undefined:cultureTalk(raw,lang))
import {readingWordsForCommand} from './lessonPhrases.js'
import {anchorEntries} from './courseAnchor.js'
import {questionEntries} from './courseQuestions.js'
import {courseEntries,wristTerms,fingerTerms} from './courseSearch.js'
import {fieldEntries} from './fieldFinder.js'
import {regionalLayers,segments} from './segments.js'
import {bodyAlias} from './bodyAlias.js'
import {stillMatches} from './accessibleViews.js'
import {studyTerms,studyText} from './studyLanguages.js'
import {traditionalText,simplifiedCommand} from './chineseScript.js'
import {finderPair} from './finderPair.js'
import {pointCodeQuery} from './navigation.js'
import {motionMatches,wristAlias} from './motionTerms.js'
import {frameShot} from './frameShots.js'
import {detailTarget} from './detailShots.js'
import {structureNames,channelName,regionNames,searchText} from './atlasNames.js'
import {studyPieces} from './detailAtlas.js'
// The finder is a local index of existing destinations. User text is never a
// command, article, link or model prompt. Only a chosen catalog entry can run.
import {channels} from './routes.js'
import {catalog,systems} from './structures.js'
import {limbFor} from './limbs.js'
import {nodes,edges} from './graph.js'
import {normalize,parseQuery} from './knowledge.js'
import {regions,stories} from './explore.js'
import {destinations} from './help.js'
import {stops,chapter} from './inscriptions.js'
import {stages} from './lifeStages.js'
import {tours} from './seasonTours.js'
import {terms} from './solarTerms.js'
import {hours} from './hours.js'
import {readings} from './readings.js'
import {readingWords} from './timeWords.js'
import {seasonEntries,seasonWords} from './seasonCulture.js'
import {pairCount,versePair} from './versePairs.js'
import {themes} from './themes.js'

export const sections=['全部','人体','经脉','穴位','漫游','方药','知识']
const synonyms={
 face:'头 头部 脸 面部 眼睛',chest:'胸部 胸口 呼吸 呼吸起伏',abdomen:'肚子 肚子里 腹腔',
 hand:'手 双手 手指 手心 手掌 手背 手腕 腕部 手指头 手臂 拇指 大拇指 食指',
 foot:'脚 脚掌 脚底 脚趾 脚踝 脚后跟 足底 脚部',
 lungs:'肺 肺部 双肺 肺脏',heart:'心 心跳 心跳动画 心脏搏动 心搏 心脏跳动',gall:'胆',liver:'肝',spleen:'脾',
 kidneys:'肾 肾脏',airway:'气管 支气管',digestive:'胃 胃部 食管 食道',brain:'大脑 脑子',
 skull:'头骨 颅骨',eyes:'眼球',ribs:'肋骨',spine:'脊柱 脊椎',feet:'脚骨',hands:'手掌骨 腕骨 掌骨',
 inside:'内部漫游 血管漫游 气道漫游',land:'山水 内景图',illustrate:'阴阳 气血 五行 生克',trail:'收藏 足迹 进度',
 life:'成长 人生 人生阶段科普 年龄 一生',seasons:'春夏秋冬 四时 四季场景',terms:'节气 24节气 节气表 太阳黄经',classic:'灵枢 原文 白话 黄帝内经 古籍',clock:'子午流注 时辰表 昼夜节律 生物钟',lab:'病机 对比 病机模拟',collection:'专题片 分镜演示'
}
const chars={經:'经',脈:'脉',陰:'阴',陽:'阳',氣:'气',腎:'肾',膽:'胆',臟:'脏',絡:'络',圖:'图',魚:'鱼',際:'际',內:'内',黃:'黄',靈:'灵',樞:'枢',醫:'医',藥:'药',門:'门',頭:'头',風:'风',關:'关',時:'时',肅:'肃',藍:'蓝',劑:'剂',湯:'汤',髒:'脏',雙:'双',頸:'颈',腸:'肠',後:'后',兩:'两',間:'间',腳:'脚',側:'侧',虛:'虚',鬱:'郁',裏:'里',問:'问',請:'请',頂:'顶',會:'会'}
const clean=raw=>normalize(raw).replace(/./gu,c=>chars[c]||c)
// Match transcription, common punctuation and simplified input without
// changing a single displayed character in the excerpt.
const readingKey=raw=>clean(simplifiedCommand(raw)).replace(/[「」『』“”‘’《》"'；;]/g,'')
const aliases=id=>synonyms[id]?.split(' ')||[]
const items=[]
function add(section,title,detail,kind,key,terms=[],more={}){
 const entry={section,title,detail,kind,key,...more}
 const convert=more.culture?readingKey:clean
 const names=[title,...terms,traditionalText(title)].map(convert)
 items.push({entry,names,context:convert(detail)})
}

for(const [id,title,desc,sys] of regions){
 add('人体',title,desc,'region',id,[...aliases(id),regionNames[id]||title],{sys,limb:limbFor(systems[sys][1].split(' '))})
}
systems.forEach(([title,list],sys)=>{
 if(!regions.some(r=>r[3]===sys))add('人体',title,'解剖图层 · 分组观察','system',sys,[searchText(title,'en'),...list.split(' ').map(key=>catalog.find(([id])=>id===key)[1])])
})
for(const [id,name] of catalog)add('人体',name,'解剖参照 · 单独观察','organ',id,[...aliases(id),structureNames[id],...({lungs:['lungs','lung'],digestive:['stomach','esophagus'],kidneys:['kidney'],colon:['colon']}[id]||[])],{limb:limbFor([id])})
add('经脉','十二经脉','全身路线 · 传统示意','route','all',['经络','十二经络','全部经脉'])
add('经脉','任脉与督脉','对照身体前后正中线','route','central',['任督','十四经脉'])
for(const route of Object.values(channels)){
 const {name,id,points,midline}=route
 const short=midline?name:name.slice(3)
 add('经脉',name,id+' · '+points.length+' 个标记','route',id,[id,short,traditionalText(short),name.slice(0,-1),channelName(id,'en')])
 points.forEach((p,index)=>{
   add('穴位',p.name,p.id+' · '+name,'point',p.id,[p.id,p.name+'穴',p.id+'穴',short+p.name,name+p.name],{route:id,index,midline:!!midline})
 })
}
add('漫游','气机 · 升降出入','传统意象与方向图例','symbol','qi',['气机','气机图例','升降出入','气机升降','氣機'])
for(const [id,label,detail] of destinations)add('漫游',label,detail,'journey',id,aliases(id))
for(const theme of themes)add('漫游',theme.title,theme.seconds+' 秒 · 三维分镜','theme',theme.id,theme.id==='lung-two-fingers'?['肺经支脉','肺经分叉','腕后分支']:[])
add('漫游','一条肺经，为何画到两指？','30 秒 · 手部特写','hand','short',['肺经双线','肺经短片','双线短片'])
stops.forEach(([name,quote],i)=>add('漫游',name,'内经图 · '+chapter(i+1),'land',i+1,[quote]))
for(const r of readings){
 const words=readingWords(r,'en')
 add('漫游',r.line,'灵枢 · '+channels[r.id].name,'reading',r.index,
   [r.heading,r.plain,words.plain,r.hint,...(fingerTerms[r.key]||[]),'灵枢'+channels[r.id].name.slice(3),'灵枢'+r.line],
   {culture:true,english:r.line,enDetail:'Lingshu · '+channelName(r.id,'en')})
}
for(let i=0;i<pairCount;i++){
 const pair=versePair(i,'zh-CN'),en=versePair(i,'en')
 const marks=pair.lines.map(l=>l.mark)
 add('漫游',pair.title,'原典对读 · '+marks.join(' / '),'verse',i,
   ['原典对读','灵枢对读',pair.question,en.title,en.question,'Lingshu',...(i===0?wristTerms:[]),...pair.lines.map(l=>l.reading.line),marks.join('和')],
   {culture:true,english:en.title,enDetail:'Read together · '+marks.join(' / ')})
}
stages.forEach((s,i)=>add('漫游',s.stage,'人生阶段 · '+s.topic,'life',i,[s.question,s.topic,...s.aliases]))
for(const t of tours){
 const {line,plain,question}=seasonWords(t.season,'zh-CN'),en=seasonWords(t.season,'en')
 add('漫游',t.label+'季','四季 · '+line+' · '+t.name,'season',t.season,
   [t.label,t.label+'天',t.label+'景',t.name,t.poem,line,plain,question,'四气调神大论',en.label,en.plain,en.question],
   {culture:true,english:en.label,enDetail:'Seasons · '+line+' · '+en.name})
}
for(const t of terms)add('漫游',t.name,'节气 · '+t.poem+' · '+t.title,'term',t.index,['节气'+t.name,t.name+'是什么意思',traditionalText(t.name+'是什么意思')])
hours.forEach((h,i)=>add('漫游',h.label,'十二时辰 · '+h.span+' · '+h.name,'hour',i))
for(const [id,title] of stories)add('知识',title,'好奇一问 · 看图解读','story',id)
for(const n of nodes.values()){
 if(['经穴','经脉'].includes(n.type))continue
 const action=n.action?.[0]
 const desc=({herb:'归经示意',formula:'组方与配伍',pathways:'多路径对读',case:'病机演示',go:'看图解读'})[action]
 const type=['古方','中药材'].includes(n.type)?'方药':'知识'
 const terms=action==='herb'?[n.name+'归经']:action==='formula'?[n.name+'配伍',n.name+'组方']:[]
 add(type,n.name,n.type+' · '+(desc||'关系图谱'),desc?'concept':'graph',n.id,terms)
}
// The same named slot can occur in both thorax and lung studies. Retain
// both contexts. A numerical source identifier may also refer to a group.
const details=new Map()
for(const {id,i,side,name,english,group} of studyTerms){
 const chosen=side==='右'?'R':'L',key=id+chosen
 if(!details.has(key))details.set(key,studyPieces(id,chosen))
 const piece=details.get(key)[i]
 const terms=[name,traditionalText(name),english,piece.label,traditionalText(piece.label),studyText(piece.label,'en')]
 if(id==='ankle'&&i===27)terms.push('拇趾短伸肌','脚拇短伸肌','腳拇短伸肌')
 const qualifier=side==='左'?'left ':side==='右'?'right ':''
 if(id==='ankle'&&i===1)terms.push(qualifier+'heel',qualifier+'heel bone',side+'脚后跟',side+'腳後跟')
 const sources=[piece.lobe,piece.parent,...piece.items.flatMap(v=>[v.source,v.fma])].filter(v=>/^(?:ZA-|FJ|FMA)\d+$/i.test(v))
 add('人体',name,'精细观察 · '+group,'study',id,[...terms,...sources],{index:i,side:chosen,english,group})
}
details.clear()
// Prefer an exact teaching destination for the guide's own wording.
// Entries are suggestions until explicitly selected. Never execute input.
function guideEntries(sided,section){
 const word=simplifiedCommand(sided)
 const fork=wristAlias(word)
 if(fork&&(section==='全部'||section==='漫游')&&themes.some(t=>t.id==='lung-two-fingers')){
   const where=fork.side==='R'?'右侧 · ':fork.side==='L'?'左侧 · ':''
   return [{rank:-1,section:'漫游',kind:'fork',key:'lung-two-fingers',side:fork.side,
     title:'腕后两条线',detail:where+'肺经主线和支脉 · 叠加手骨'}]
 }
 if(section!=='全部'&&section!=='人体')return []
 const m=/^([左右]|left|right)?(足踝|脚踝|足踝细节|ankle|手腕细节|wrist)$/.exec(word)
 if(!m)return []
 const sides=m[1]?[/^(右|right)$/.test(m[1])?'R':'L']:['L','R']
 const wrist=/^(手腕细节|wrist)$/.test(m[2])
 const title=wrist?'手腕':'足踝'
 const {study,focus}=detailTarget(title)
 return sides.map(side=>{
   const p=studyTerms.find(t=>t.id===study&&t.i===focus&&t.side===(side==='L'?'左':'右'))
   return {rank:-1,section:'人体',kind:'study',key:study,index:focus,side,
     title:p.side+title+' · '+p.name,detail:'精细观察 · '+p.group,
     group:p.group,english:(side==='R'?'Right ':'Left ')+(wrist?'wrist':'ankle')+' · '+p.english}
 })
}
// One name can have a close study, an in-place view and a separate
// whole-body reference. Keep those entries distinct, even with shared IDs.
const regionalEntries=new Map()
for(const key of regionalLayers)for(const [index,part] of segments(key).entries()){
 const title=part.label,english=part.english
 const hit={rank:1,section:'人体',kind:'tissue',key,index,title,english,
   detail:'原位参照 · '+part.items.map(i=>i.source).join('、')}
 const names=[title,traditionalText(title)].flatMap(s=>[s,s.replace(/^[左右]/,'')])
 names.push(english,...part.items.flatMap(i=>[i.source,i.fma]))
 for(const term of new Set(names.filter(Boolean).map(clean))){
   if(!regionalEntries.has(term))regionalEntries.set(term,[])
   regionalEntries.get(term).push(hit)
 }
}
const suggestions=['手部','足三里','心脏','手太阴肺经','阴阳水车','古籍对读','人体内部','四君子汤']
export function findEntries(raw,section='全部'){
 raw=bodyAlias(readingWordsForCommand(raw),true)
 const input=clean(pointCodeQuery(String(raw).slice(0,96)))
 const blocked=['safety','distribution'].includes(parseQuery(input).key)
 const sided=input.replace(/^(?:请问|请|我想看|看一下|查看|看看|显示|找一找|搜索)+/,'').replace(/(?:在哪里|在哪儿|的位置|怎么走|经过哪里|的路线|是什么)$/,'').replace(/^([左右])(?:侧|边|邊)?的?/,'$1')
 const q=sided.replace(/^(?:左|右)/,'')
   .replace(/^sj(?=\d)/,'te').replace(/^du(?=\d)/,'gv').replace(/^ren(?=\d)/,'cv')
   .replace(/^([a-z]{2})0+(?=\d)/,'$1')
 const side=/^(左|右)/.exec(sided)?.[1]
 const matches=[]
 if(blocked||input&&!q)return {matches,blocked}
 if(input){
   const wrist=['全部','漫游'].includes(section)&&shortCourse(raw,'zh-CN')
   if(wrist)return {matches:[{kind:'shortDraft',section:'漫游',rank:-1,key:raw,
     title:wrist.title||'腕后两线 · 选择腕侧',english:shortCourse(raw,'en').title||'Choose a wrist',
     detail:'预览短课与两句出处',enDetail:'Preview the lesson and sources'}],blocked}
   const anchors=['全部','漫游','知识'].includes(section)?anchorEntries(String(raw)):[]
   const graph=/^(?:graph\/)?(G\d+)$/i.exec(raw.trim())
   if(graph&&['全部','知识'].includes(section)){
     const edge=edges.find(e=>e.id===graph[1].toUpperCase())
     if(edge){
       const match=finderPair(edge.from+'和'+edge.to,'知识')?.matches?.find(x=>x.via?.length===1&&x.via[0]===edge.id)
       if(match&&edge.relation==='表里')return {matches:[...anchors,{...match,reference:edge.id,
         title:edge.id+' · '+match.title+' · 两句导读',english:edge.id+' · '+match.english+' · Read both lines'}],blocked}
       if(match&&!anchors.length)return {matches:[{...match,reference:edge.id}],blocked}
     }
   }
   if(anchors.length)return {matches:anchors,blocked}
   const seasons=seasonEntries(String(raw),section)
   if(seasons.length)return {matches:seasons,blocked}
   const prompt=questionEntries(String(raw),section)
   if(prompt.length&&prompt[0].also)matches.push(...prompt)
   else if(prompt.length)return {matches:prompt,blocked}
   const courses=courseEntries(String(raw),section,finderPair,edges)
   if(courses.length)return {matches:[...matches,...courses],blocked}
 }
 const pair=input&&finderPair(String(raw),section)
 if(pair)return {matches,blocked,...pair}
 if(input)matches.push(...guideEntries(sided,section))
 if(input&&['全部','漫游','人体'].includes(section)){
   const report={}
   const frames=motionMatches(String(raw),report)
   const views=stillMatches(raw)
   if(!views.length&&report.issue)return {matches:[],blocked,...report}
   for(const {still,title,group,english,step} of views){
     if(step&&frames.some(m=>m.step.id===step.id))continue
     matches.push({rank:0,kind:'study',key:still.id,section:'人体',group,side:still.side,index:still.focus,
       title:group+' · '+title,english:studyText(group,'en')+' · '+english,detail:'打开原定格 · 查看对照与来源',still})
   }
   for(const {step,label,english,lesson,total} of frames){
     if(section==='人体'&&step.id.startsWith('qi.'))continue
     const f=frameShot(step)
     const still=f?.study?{kind:'study',id:f.study,focus:f.focus,side:'L',solo:!!f.solo,frame:f.frame.id}:undefined
     const distinguish=views.length>1&&f?.study==='cage'
     matches.push({rank:-1,section:section==='人体'?section:'漫游',kind:'frame',key:step.id,still,
       title:distinguish?'胸廓 · '+label:label,english:distinguish?'Thorax · '+english:english,...(lesson?{lesson:distinguish?'用'+total+'秒讲解胸廓 · '+label:lesson,total}:{}),detail:lesson?'选择后讲解 · '+total+' 秒':'动作定格 · 暂停打开'})
   }
   if(views.length)return {matches:matches.sort((a,b)=>a.rank-b.rank),blocked}
 }
 const cultureKey=readingKey(q)
 for(const {entry,names,context} of items){
   if(section!=='全部'&&entry.section!==section)continue
   if(matches[0]?.kind==='fork'&&entry.kind==='theme'&&entry.key===matches[0].key)continue
   if(entry.kind==='study'){
     if(!q&&section==='全部'||/^[a-z]$/.test(q)||/^(left|right)$/.test(q))continue
     const needle=side?sided:q
     if(/^(?:fj|fma|za)\d+$/.test(needle)&&!names.includes(needle))continue
     const rank=!q||names[0]===needle?0:names.includes(needle)?1:names.some(t=>t.startsWith(needle))?2:names.some(t=>t.includes(needle))?3:-1
     if(rank>=0)matches.push({rank,...entry})
     continue
   }
   if(side&&!entry.limb&&entry.kind!=='point')continue
   let rank=0
   if(q){
     const needle=entry.culture?cultureKey:q
     if(!needle)continue
     if(names[0]===needle)rank=entry.kind==='graph'?1:0
     else if(names.includes(needle))rank=1
     else if(names[0].startsWith(needle))rank=2
     else if(names[0].includes(needle))rank=3
     else if(names.slice(1).some(name=>name.includes(needle)))rank=4
     else if(context.includes(needle))rank=5
     else continue
   }else if(section==='全部'){
     rank=suggestions.indexOf(entry.title)
     if(rank<0)continue
   }
   const chosen=entry.midline?'M':side==='右'?'R':side==='左'?'L':entry.limb==='foot'?'R':'L'
   const label=entry.kind==='point'||entry.limb?({L:'左侧',R:'右侧',M:'正中线'})[chosen]+' · ':''
   matches.push({rank,...entry,detail:label+entry.detail,side:chosen})
 }
 if(input&&['全部','人体'].includes(section)){
   // Stable ranking preserves the original first hit for Enter. A full
   // name in any of the three catalogues still precedes a partial match.
   for(const hit of regionalEntries.get(sided)||[])matches.push({...hit})
   matches.push(...fieldEntries(String(raw)))
 }
 matches.sort((a,b)=>a.rank-b.rank)
 return {matches,blocked}
}
