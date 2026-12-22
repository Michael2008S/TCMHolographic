import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createGroups,groupRows} from './group-catalog.mjs'
import {bonePairs} from '../src/boneFit.js'
import {fieldAreas,fieldLayers} from '../src/fieldCatalog.js'
import fieldInfo from '../data/za-field.json' with {type:'json'}
import {namePairs} from '../src/atlasNames.js'
import {studyTerms,studyText,studyControls} from '../src/studyLanguages.js'
import {edgeReading,readingLanguages} from '../src/relationLanguage.js'
import {pointLessons} from '../src/pointLessons.js'
import {pairingFor} from '../src/versePairs.js'
import {culturePrompt,cultureReply} from '../src/cultureQuestions.js'
import {inquiry} from '../src/cultureLinks.js'
import {partnerOf} from '../src/pairedPaths.js'
import {channelLessons,channelFor} from '../src/channelLessons.js'
import {domains as names,reviewers} from './review-work.mjs'
import {traditional,easyTraditional,guidedWalk,guideLabels} from '../src/guideLanguages.js'
import {translationBase,easyEnglish} from '../src/phrases.js'
import {validatePack} from '../src/extensionPacks.js'
import samples from '../data/addon-samples.json' with {type:'json'}
import {glossary,dictionary} from '../src/dictionary.js'
import {easySteps} from '../src/easyView.js'
import {topics} from '../src/observationTopics.js'
import {lessons as ringLessons,ringLimit} from '../src/ringLessons.js'
import {topicShots} from '../src/topicShots.js'
import {frameShots,soloFrames} from '../src/frameShots.js'
import {detailShots} from '../src/detailShots.js'
import {relationShots,relationFor} from '../src/relationShots.js'
import {shotEvidence,shotReviewKey} from '../src/shotEvidence.js'
import {title as shotTitle,cues,displayShot} from '../src/storyboard.js'
import {formulas,pathways} from '../src/study.js'
import {edges,nodes,sources} from '../src/graph.js'
import {course,book} from '../src/knowledge.js'
import {lectures} from '../src/lectures.js'
import {bank} from '../src/quiz.js'
import {channels,references} from '../src/routes.js'
import {themes} from '../src/themes.js'
import {readings,edition,readingLink} from '../src/readings.js'
import {production} from '../src/sceneryNotes.js'
import {stops} from '../src/inscriptions.js'
import {hours,hourReading} from '../src/hours.js'
import {sleepShots} from '../src/sleepCourse.js'
import {hourWords,readingWords,scienceWords,hourSource} from '../src/timeWords.js'
import {circadian} from '../src/circadian.js'
import {terms,calendarSource,positionSource} from '../src/solarTerms.js'
import {shapeReading,seasonSource,seasonWords,seasonReading,termWords} from '../src/seasonCulture.js'
import {tours} from '../src/seasonTours.js'
import {stages} from '../src/lifeStages.js'
import {lessons} from '../src/cases.js'
import {conditions} from '../src/variations.js'
import {passages} from '../src/passages.js'
import {valveSpecs,valveSource,heartSource,valveNote,valveHint} from '../src/valveCycle.js'
import {breathingSource,breathingNote} from '../src/studyMotion.js'
import {lobeReview} from './lobe-alignment.mjs'
import {lungSource} from '../src/lungLobes.js'
import {zaRef,zaTerms,zaStudy} from '../src/zaParts.js'
import {studies,studyPieces,studySide,fingerSource,partHint} from '../src/detailAtlas.js'
import {segments,sourceGroups} from '../src/segments.js'
import {distinction,traditionalQi,observeBreath} from '../src/qiComparison.js'
import {qiSource,qiNote,directions} from '../src/qiDirections.js'
import {symbols} from '../src/theory.js'
import {walkGuide} from '../src/firstWalk.js'
import {stories} from '../src/explore.js'

const unique=a=>[...new Set(a)]

const byId=new Map(edges.map(e=>[e.id,e]))
const nodeName=id=>nodes.get(id)?.name||book.concepts[id]?.[1]||id
const title=e=>[nodeName(e.from),e.relation,nodeName(e.to)].join(' → ')
const sourceFor=refs=>unique(refs.map(id=>byId.get(id)?.source).filter(Boolean))
const ref=(locator,url)=>({locator,url})
const bp=ref('BodyParts3D · 原始网格及编号','https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html')
const link=s=>typeof s?.locator==='string'&&s.locator.trim().length&&s.url?.startsWith('https://')
function signed(entry){
  const date=entry?.date
  return typeof entry?.reviewer==='string'&&!!entry.reviewer.trim()&&typeof entry.reference==='string'&&!!entry.reference.trim()&&
    typeof date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().startsWith(date)
}
function fieldParts(){
 const raw=gunzipSync(readFileSync(new URL('../data/za-field.bin',import.meta.url)))
 return JSON.parse(raw.subarray(4,4+raw.readUInt32LE()).toString())
}
const field=fieldParts()
export const contentGroups=createGroups(field)
// Review what the reader actually sees, including the qualification and
// source captions. These are generated from the catalogue, never user chats.
function questionDetails(scene,keys,lang,place=''){
 return keys.map(key=>{
   const reply=cultureReply(scene,key,lang)
   return [lang+' · 本机追问'+place+' · '+culturePrompt(key,lang),
     [reply.text,reply.source,...reply.references.map(r=>r.type+' · '+r.label)].join(' ｜ ')]
 })
}
function readingSources(s){
 const pair=pairingFor(s.key,'zh-CN')
 return [s,pair.lines.find(l=>l.reading.key!==s.key).reading].map(line=>
   ref(edition.book+' · '+edition.chapter+' · '+edition.version+' · '+line.heading+' '+line.start,readingLink(line)))
}
export function reviewCatalog(record,digest){
 const rows=[],approved=new Set(),same=record.digest===digest
 let extended=false
 function add(key,name,description,valid,refs=[],links=[],scope='',details=[],fields=[],contentReady=valid){
   const ids=unique(refs)
   const evidence=sourceFor(ids).map(id=>sources[id])
   for(const item of links)if(item&&!evidence.some(s=>s?.url===item.url))evidence.push(item)
   rows.push({key,area:key.split('/')[0],name,description,details,ready:!!valid,extended,scope,contentReady:!!contentReady,roles:reviewers(key,fields),refs:ids,sources:evidence.filter(link),uses:[]})
 }
 for(const [field,name] of Object.entries(names)){
   add('signoff/'+field,name,'登记有权复核人员、实际日期和凭据。凭据由维护者保管。',signed(record[field]))
 }
 add('signoff/digest','版本摘要','核对本次复核所对应的内容摘要。',same)
 for(const e of edges){
   const ok=e.review==='approved'&&link(sources[e.source])
   if(ok)approved.add(e.id)
   const details=readingLanguages.flatMap(([lang])=>{
     const r=edgeReading(e,lang)
     return r?[[lang+' · '+r.a+' '+r.verb+' → '+r.b,r.text+' '+r.limit]]:[]
   })
   add('graph/'+e.id,title(e),e.context||'核对方向、限定语和出处。',ok,[],[sources[e.source]],'',details)
 }
 for(const e of book.relations)add('lung/'+e.id,title(e),e.context||'核对课程与图谱的一致性。',e.review==='approved'&&link(sources[e.source]),byId.has(e.id)?[e.id]:[],[sources[e.source]])
 for(const [id,c] of Object.entries(course.cards))add('card/'+id,c.tab+' · '+c.title,c.text,c.review==='approved',c.edges||[])
 const routeLinks=references.map(([name,url])=>ref(name,url))
 for(const [id,c] of Object.entries(channels))add('route/'+id,c.name,c.summary,c.review==='approved',[],routeLinks,'',[
   ['标记顺序',c.points.map(p=>p.id+' '+p.name).join(' → ')],
   ['空间核对',c.midline?'正中线 · 逐点核对示意位置及连线。':'左右两侧需分别核对。左右以人体自身为准。']
 ])
 const validRefs=ids=>ids.length&&ids.every(k=>approved.has(k))
 for(const [id,l] of Object.entries(lectures))l.slides.forEach((s,i)=>add('slide/'+id+'/'+i,l.title+' · '+s.title,s.text,validRefs(s.refs),s.refs))
 for(const [id,q] of bank)add('question/'+id,q.prompt,q.explain,validRefs(q.refs),q.refs,[],'',[
   ['参考答案',q.answer],...q.others.map((answer,i)=>['干扰项 '+(i+1),answer])
 ])
 // Detailed checklists for the existing signoffs. No new identity or signoff
 // files are required. Aggregate approval is bound to this exact content hash.
 extended=true
 const extra=(key,name,text,scope,refs=[],links=[],ok=true,details=[])=>{
   const fields=scope.split(' ')
   const complete=same&&fields.every(k=>signed(record[k]))&&(!refs.length||validRefs(refs))&&ok
   add(key,name,text,complete,refs,links,fields.map(k=>names[k]).join('、'),details,fields,ok)
 }
 for(const t of themes)extra('theme/'+t.id,t.title,t.intro+' '+t.credit+' · '+t.license,'rights medical spatial',t.scenes.flatMap(s=>s.refs),[],t.review==='approved',
   t.scenes.map((s,i)=>['镜头 '+(i+1)+' · '+s.seconds+' 秒',s.key+'　'+s.refs.join('、')]))
 for(const s of readings)extra('reading/'+s.key,s.line,s.plain+' '+s.hint+' '+s.heading+'第 '+s.start+' 字 · '+edition.status,
   s.kind==='deep'?'rights medical':'rights medical spatial',[],readingSources(s),s.review==='approved',
   readingLanguages.flatMap(([lang])=>{
     const pair=pairingFor(s.key,lang),answer=pair.lines[pair.answer]
     return [[lang+' · 首页对读题',pair.title+'　'+pair.question+'　'+answer.reading.line+' · '+answer.mark],
       [lang+' · 对读两句',pair.lines.map(l=>l.reading.line+'　'+l.plain).join(' / ')],
       ...questionDetails({kind:'reading',reading:{key:s.key}},['plain','picture','source','compare'],lang)]
   }))
 for(const r of Object.values(channels)){
   const pair=partnerOf(r.id)
   if(!pair)continue
   const {owner,edge,peer}=pair
   const links=r.points.map(p=>[...pointLessons.values()].find(m=>m.point===p.id).id)
   extra('story/pair-'+r.id,r.name+' · 由目录读表里','核对归属、属、表里和对经的属。两端没有直接关系，传统关联不作为解剖连接。','medical spatial',
     [owner.id,edge.id,peer.id,...links],inquiry(r.id,'zh-CN').lines.map(l=>ref(edition.book+' · '+l.line,l.source)),true,[
       ...readingLanguages.map(([lang])=>[lang+' · 原文观察题',inquiry(r.id,lang).ask]),
       ['目录和归属',r.points.map((p,i)=>p.id+' '+links[i]).join(' / ')],
       ['保留资料方向',[owner,edge,peer].map(e=>e.from+' '+e.relation+' → '+e.to).join(' / ')],
       ['空间与侧别','核查两种次序、左右位置、大肠经交叉和无独立心包三焦模型时的范围说明。']
     ])
 }
 for(const h of hours)extra('hour/'+h.id,h.label+' · '+h.name,h.span+' '+h.guide,'medical',[],[ref('北京中医药大学 · 时辰配属',hourSource)])
 hours.forEach((h,i)=>{
   const text=hourReading(h.id),card=circadian[i]
   extra('clock/'+h.id,h.label+' · '+card.title,card.text,'medical rights',[],
     [ref(edition.book+' · '+text.heading,readingLink(text)),ref(card.source.name,card.source.url),ref('北京中医药大学 · 时辰配属',hourSource)],true,
     [['原句',text.line],['白话',text.plain],['分栏说明','摘句写循行，时辰配属与现代节律各有不同的来源。'],
       ...['zh-Hant','en'].map(lang=>{
         const row=hourWords(h,lang),r=readingWords(text,lang),s=scienceWords(card,i,lang)
         return [lang+' · '+row.label,[row.name,row.guide,r.plain,r.hint,s.title,s.text].join(' / ')]
       }),
       ...readingLanguages.flatMap(([lang])=>questionDetails({kind:'clock',minute:h.start},['hour'],lang))])
 })
 for(const [id,s] of Object.entries(sleepShots)){
   const refs=s.source?[ref(s.source.name,s.source.url),bp]:[bp]
   extra('sleep/'+id,s.title,s.lines.join(''),'rights medical spatial',[],refs,true,
     [['资料类型',s.kind],['人体参照',s.ids.join('、')],['可插问',s.questions.join(' / ')]])
 }
 for(const t of terms)extra('term/'+t.longitude,t.name+' · '+t.title,t.prompt,'medical spatial rights',[],
   [ref('香港天文台 · 二十四节气',calendarSource),ref('美国海军天文台 · 近似太阳位置',positionSource),bp,ref('《素问》卷一 · 四气调神大论',seasonSource)],true,
   [['黄经',t.longitude+'°'],['景物',t.poem],['观察图层',t.ids.join('、')],...['zh-Hant','en'].map(lang=>{const row=termWords(t.index,lang);return [lang+' · '+row.name,row.title+' · '+row.prompt]}),
     ...readingLanguages.flatMap(([lang])=>questionDetails({kind:'anatomy',topic:{kind:'term',index:t.index}},['season','term','picture','source','peer'],lang))])
 for(const t of tours)extra('season/'+t.season,t.label+' · '+t.poem,t.lead,'medical spatial rights',[],[bp,ref('《素问》卷一 · 四气调神大论',seasonSource)],true,
   [...t.stops.map(s=>[s.label,s.prompt+'　'+s.ids.join('、')]),...['zh-CN','zh-Hant','en'].flatMap(lang=>{
     const row=seasonWords(t.season,lang)
     const scene=step=>({kind:'anatomy',topic:{kind:'season',index:t.season,step}})
     const pair=seasonReading(t.season,lang)
     const context=pair.entries.find(e=>e.index===t.season)
     return [...shapeReading(lang).map(e=>[e.ref,e.quote+' · '+e.note+' · '+e.url]),...(context?[[context.ref,context.quote],[lang+' · 读词',context.gloss],[lang+' · 说明',pair.note]]:[]),
       [lang+' · '+row.line,row.plain+' '+row.question],...row.stops.map(stop=>[lang+' · '+stop.label,stop.prompt]),
       ...questionDetails(scene(0),['season','source','peer'],lang),
       ...row.stops.flatMap((_,i)=>questionDetails(scene(i),['picture'],lang,' '+(i+1)))]
   })])
 stages.forEach((s,i)=>extra('life/'+i,s.stage+' · '+s.topic,s.text,'rights medical spatial',[],
   [ref(...s.source),bp],true,[['问题',s.question],['成人参照',s.prompt],['图层',[...s.ids,...s.other.ids].join('、')],
     ['小测',s.check],['选项',s.choices.join(' / ')],['参考答案',s.choices[s.answer]],['解释',s.reason]]))
 extra('art/ink','东方水墨','核对描边、设色、图例和导出画面在解剖参照中的可辨识度。','rights spatial',[],[bp])
 stops.forEach(([name,verse,meaning,reading],i)=>extra('land/'+(i+1),name,meaning+' '+production[i],'rights medical',[],[ref('北京中医药大学博物馆 · 《内经图》读图资料','https://bowuguan.bucm.edu.cn/kpzl/ysmt/33957.htm')],true,[['图中文字',verse],['展开解读',reading]]))
 for(const [id,d] of Object.entries(passages))extra('passage/'+id,d.title,d.ids.join('、')+' · 沿切面插值的观察路径，核对左右、转向、表面缺口和示意声明。','spatial',[],[bp])
 for(const id of Object.keys(sourceGroups)){
   const parts=segments(id)
   if(parts.length)extra('parts/'+id,parts[0].label+'等 '+parts.length+' 个部件',parts.map(p=>p.label+' '+p.items.map(i=>i.source).join('、')).join(' ｜ '),'spatial',[],id==='lungs'?[]:[bp])
 }
 for(const [key,[area]] of Object.entries(fieldAreas)){
   const list=field.filter(p=>p.region===key)
   const group=key==='hand'?'hands':key==='foot'?'feet':null
   const alignment=group?['L','R'].flatMap(side=>bonePairs(field,group,side).map(({field:p,course:c})=>[
     '同侧配准 · '+side+' · '+p.zh,'ZA-'+p.id+' '+p.name+' ↔ '+c.source+' '+c.fma+' '+c.name
   ])):[]
   extra('parts/field-'+key,'全身分层 · '+area,
     '复核同源模型的左右、命名和七组原位对照。中文分区仅作导航，跨区分支和单侧标记应查源文件。未与经脉或课程人体叠置。'+
       (group?'单独复查手足骨对照图。分别检查排除和纳入目标中心的局部拟合、方向、投影误差和两套来源的许可。':''),
     'medical spatial rights',[],[ref(fieldInfo.credit,fieldInfo.source),ref(zaTerms.label,zaTerms.url),...(group?[bp]:[])],true,
     [['全身分层网格摘要',fieldInfo.sha256],...alignment,...list.map(p=>['ZA-'+p.id+' · '+fieldLayers[p.type][0]+' · '+p.zh,p.name+' · '+p.sourceFaces+' → '+p.indices/3+' 面'])])
 }
 extra('parts/lobe-fit','肺叶与分支 · 跨模型对照','分别核对两套模型的来源和侧别。列出各轴最大越界量，包围盒内不等于落在叶内。肺门和血管走向需专业复核，未强制把分支放进外形。','spatial medical rights',[],[bp,ref(zaRef.label,zaRef.url),ref(zaTerms.label,zaTerms.url),ref(lungSource.label,lungSource.url)],true,lobeReview())
 extra('parts/registration','手腕和肺部 · 配准例外','请核对源坐标、侧别和相邻结构。','spatial',[],[bp],true,[
   ['FJ1469 / FJ1469M','来源的左右拇短屈肌与同侧其余肌肉横坐标异号，拟合前按原标识做镜像并反转顶点绕序。'],
   ['FJ2041 / FJ2044','源坐标与同属 FMA8620 的分支明显分离，暂不绘制这两段。']
 ])
 for(const [id,study] of Object.entries(studies))for(const side of study.bilateral?['L','R']:['L']){
   const label=studySide(id,side)+study.title
   const pieces=studyPieces(id,side)
   const sources=[bp]
   if(id==='wrist')sources.push(ref(fingerSource.label,fingerSource.url))
   const includesZa=zaStudy(id)||id==='pulmonary'
   if(includesZa)sources.push(ref(zaRef.label,zaRef.url),ref(zaTerms.label,zaTerms.url))
   for(const {source:s} of pieces)if(s&&!sources.some(r=>r.url===s.url))sources.push(ref(s.label,s.url))
   extra('parts/study-'+id+(study.bilateral?'-'+side:''),label+' · 精细观察',study.hint,includesZa||id==='ankle'?'spatial medical rights':'spatial medical',[],sources,true,
     pieces.map(p=>[p.group+' · '+p.label,[p.parent,p.lobe,p.family,(p.finger||p.hint)&&partHint(id,p),...p.items.map(i=>i.source+' '+i.fma)].filter(Boolean).join('、')]))
 }
 for(const [id,c] of Object.entries(conditions)){
   const l=lessons[id]
   extra('case/'+id,l.title,c.join(' ｜ ')+'。核对两图差异与常态解释。','medical spatial',[],l.sources.map(k=>sources[k]),true,[
     ['常态对照',l.normal.join(' · ')],...l.steps.map((step,i)=>['阶段 '+(i+1),step.join(' · ')])
   ])
 }
 extra('symbol/qi',symbols.qi,qiNote,'medical spatial',[],[ref(qiSource.label,qiSource.url)],true,directions.map(d=>[d.name,d.text+' '+d.glyph]))
 for(const [id,name] of Object.entries(symbols))if(id!=='off'&&id!=='qi')extra('symbol/'+id,name,'意象属于传统理论及动画设计，核对文字、箭头与图例。','medical',[],/generate|restrain|combined/.test(id)?[sources.FIVE]:[])
 extra('motion/qi-compare','气机与呼吸 · 两种读图方法',distinction,'medical spatial',[],[ref(qiSource.label,qiSource.url),ref(breathingSource.label,breathingSource.url)],true,[
   ['传统意象',traditionalQi],['现代解剖',breathingNote],['定格对照',observeBreath]
 ])
 extra('motion/rhythm','呼吸与心跳','检查胸廓、肺轮廓、膈肌和心脏运动的示意范围与可独立暂停。','spatial medical')
 extra('motion/valves','四组瓣膜 · 开合演示',valveNote+' 核对共用缩放、转动与单看瓣叶时的固定参照。','medical spatial rights',[],[bp,ref(heartSource.label,heartSource.url),ref(valveSource.label,valveSource.url)],true,[
   ...Object.entries(valveSpecs).map(([name,s])=>[name+' · '+s.ids.join('、'),valveHint(name)+' 局部方向 '+s.axis.join(' / ')]),
   ['复核要求','核对原形、充盈、射血、等容和减速连续播放。附着带与自由缘均为工程近似，不表示实际闭合、反流或压力。']
 ])
 extra('motion/study-breath','精细观察 · 呼吸联动',breathingNote+' 核对膈顶形变、固定低位带与原形三向投影。','medical spatial',[],[bp,ref(zaRef.label,zaRef.url),ref(breathingSource.label,breathingSource.url)],true,[
   ['胸廓','胸椎作固定参照。比较吸气末与呼气末，检查肋骨、胸骨和膈肌的相对运动。'],
   ['肺叶','五叶共用同一个变换。检查吸气时的分界与两侧位置，不以模型估算肺容积。'],
   ['分支','气道和血管分支与整肺估算轮廓一同变化，分开核对心脏和膈肌。']
 ])
 extra('motion/wrist','腕后双线特写','核对拇指、食指与手部曲线。教学示意不得标为操作定位。','spatial medical',['R03','R04','R05'])
 extra('language/model','模型导读模板','按图谱关系核对三种表述、限定语、讲解语序与回顾题。','medical')
 // The public prompts must be reviewable verbatim. Asset links identify
 // the model source, not independent evidence for a medical interpretation.
 const storyRefs={lu:['R02','R03'],qi:['R06']}
 for(const [id,name,text,target] of stories){
   const route=['LU','all','central','SI'].includes(target)
   const links=route?routeLinks:target==='spread'?[]:[bp]
   extra('story/'+id,name,text,'medical spatial',storyRefs[id]||[],links,true,[
     ['打开的画面',Array.isArray(target)?target.join('、'):target],
     ['复核提示','核对大众用语与实际画面。素材链接不能单独证明图解或文字准确。']
   ])
 }
 if(walkGuide.length)extra('story/first-walk','跟我漫游','检查四步操作、腕后两句的读图练习、手骨叠加、示意声明和次日对照。','medical spatial',['G72','R02','R03','R04','R05'],[bp],true,
   walkGuide.map(([name,text,action],i)=>['第 '+(i+1)+' 步 · '+name,text+'　【'+action+'】']))
 glossary.forEach(([term,text],i)=>extra('glossary/'+i,term,text,'medical'))
 for(const row of dictionary().filter(item=>item.group==='人体'))extra(row.key,row.name,row.note,'medical spatial',[],[bp])
 easySteps.forEach((s,i)=>extra('simple/'+i,s.title,s.text,'medical spatial',[],
   Array.isArray(s.subject)?[bp]:routeLinks,true,[['词条',s.term],['视图',[s.subject].flat().join(' · ')]]))
 const shots=[{kind:'fork',id:'LU'},{kind:'fork',id:'LU',hands:true},...detailShots,...topicShots,...frameShots,...soloFrames]
 for(const id of pointLessons.keys())shots.push({kind:'belongs',id})
 for(const id of channelLessons.keys())shots.push({kind:'chain',id})
 for(const id of relationShots.keys())for(const kind of ['relation','recap'])shots.push({kind,id})
 for(const route of Object.values(channels)){
   shots.push({kind:'route',id:route.id})
   for(const p of route.points)shots.push({kind:'point',id:p.id})
 }
 for(const id of new Set(['chest',...Object.values(channels).map(r=>r.organ).filter(Boolean)])){
   shots.push({kind:'organ',id})
 }
 for(const id of new Set(['chest',...topicShots.filter(s=>s.kind==='part').map(s=>s.id)])){
   for(const axis of ['x','y','z'])shots.push({kind:'slice',id,axis})
 }
 for(const s of shots){
   const refs=shotEvidence(s)
   const translations=['en','zh-Hant'].map(lang=>{
     const copy=displayShot(s,lang)
     return [lang+' · '+copy.title,copy.cues.map(([at,line])=>Math.round(at*100)+'% '+line).join(' ')+ ' · '+copy.note]
   })
   extra(shotReviewKey(s),shotTitle(s),cues(s).map(c=>c[1]).join(' '),'medical spatial rights',channelFor(s)?channelFor(s).edges.map(e=>e.id):relationFor(s)?[s.id]:s.kind==='fork'?['R03','R04','R05']:[],
     refs.filter(r=>r.url).map(r=>ref(r.label,r.url)),true,[...refs.map(r=>[r.type,r.label]),...translations])
 }
 for(const [id,f] of Object.entries(formulas))extra('formula/'+id,nodeName(id),f.edition,'medical rights',
   edges.filter(e=>e.from===id&&e.relation==='组成含').map(e=>e.id),[f.source,...f.notes].map(k=>sources[k]),true,
   f.groups.map(g=>['分组',g.ids.map(nodeName).join('、')]))
 for(const [id,p] of Object.entries(pathways))extra('pathway/'+id,p.name,p.scope,'medical',
   p.branches.flatMap(b=>b.refs),p.branches.map(b=>sources[b.source]),true,p.branches.map(b=>[b.cue,b.explain]))
 for(const t of topics){
   const refs=t.sources.map(s=>ref(s.name,s.url)),key='observation/'+t.id
   extra(key,t.name+' · '+t.question,t.text+' '+t.detail,'medical spatial rights',[],refs,true,[
     ['公开场景',t.scene],...t.steps.map(([scene,title,text])=>[title,text+' · '+scene]),['七天观察',t.task+' · '+t.options.join(' / ')],...t.sources.map(s=>[s.label,s.text])])
   const q=t.quiz
   if(q)extra('check/'+t.id,t.name+' · 理解题',q.prompt,'medical rights',[],refs,true,[
     ...q.choices.map(([id,label])=>[id===q.answer?'答案':'干扰项',label]),['答对提示',q.right],['再想一想',q.hint]])
 }
 for(const l of ringLessons)extra('rings/'+l.shape,'身体年轮 · '+l.area+' · '+l.name,l.guide,'medical spatial rights',[],[bp,...routeLinks],true,[
   ['解剖说明',ringLimit(l,false)],[l.route.name,l.route.summary],['经脉说明',ringLimit(l,true)],['观察边界','教学内容独立展示，不根据自述推断病因。']])
 extra('public/map','探索地图与兴趣','只根据自选兴趣轮换目录，不推断健康状态。核对位置去重、日历与备份。','medical spatial',[],[bp])
 extra('public/position','画面空间理解','核对三维采样、颜色、镜头方向与剖面候选的限定说明。','medical spatial',[],[bp])
 extra('public/share','分享与导出','核对直达场景、知识卡和视频的片尾依据、素材分发与待审说明。','rights medical spatial')
 for(const id of ['left','right',...Object.keys(channels)]){
   const r=channels[id]
   extra('flight/'+id,'沉浸漫游 · '+(r?.name||passages[id].title),r?'核对体表机位、标记顺序和分支切换。':'核对沿截面插值路线的往返镜头和呼吸方向提示。','medical spatial rights',[],r?routeLinks:[bp])
 }
 for(const raw of samples){
   const p=validatePack(raw)
   extra('addon/'+p.id,p.title,p.source,'rights medical spatial',[],[],true,[['许可',p.license],['内容',JSON.stringify(p.data)]])
 }
 extra('language/index','搜索 · 部件与经脉','核对英文目录译名、侧别和界面提示。','medical spatial rights',[],[bp],true,namePairs)
 extra('language/navigation','英译 · 导航与操作','逐项核对英文界面与实际操作。','medical rights',[],[],true,Object.values(translationBase))
 easyEnglish.forEach(([name,text],i)=>extra('language/plain-'+i,name,text,'medical rights',[],[],true,[['对应导览',easySteps[i].title],['中文',easySteps[i].text]]))
 extra('language/traditional','繁体 · 导航与操作','核对繁体中文常用操作与导航。','medical rights',[],[],true,Object.entries(translationBase).map(([k,[s]])=>[s,traditional[k]]))
 for(const lang of ['en','zh-Hant']){
   for(const [id,study] of Object.entries(studies)){
     const rows=studyTerms.filter(p=>p.id===id)
     const destinations=new Set(rows.map(r=>'parts/study-'+id+(r.side==='左'?'-L':r.side==='右'?'-R':'')))
     const labels=rows.map(p=>[p.name+' · '+p.group,studyText(p.name,lang)+' · '+studyText(p.group,lang)])
     const hints=[...new Set(rows.map(p=>p.hint))].map(hint=>[hint,studyText(hint,lang)])
     extra('language/study-'+id+'-'+lang,study.title+' · '+lang,'对照源模型名称、左右侧、分组和演示范围。参照 '+[...destinations].join('、'),'medical spatial rights',[],[bp],true,[...labels,...hints])
   }
   extra('language/controls-'+lang,'精细观察操作 · '+lang,'检查动作、范围和辅助说明与画面一致。','medical spatial rights',[],[],true,studyControls.map(([s])=>[s,studyText(s,lang)]))
   extra('language/guide-'+lang,'引导与分享 · '+lang,'核对观察问题、提示语和导出范围。','medical rights',[],[],true,guideLabels.map(([s,en,hant])=>[s,lang==='en'?en:hant]))
   extra('language/walk-'+lang,'四步漫游 · '+lang,'对照中文核对讲解、限定语与操作。','medical rights spatial',[],[],true,guidedWalk[lang].map((v,i)=>[walkGuide[i].join(' '),v.join(' ')]))
 }
 easyTraditional.forEach(([name,text],i)=>extra('language/traditional-'+i,name,text,'medical rights',[],[],true,[['对应导览',easySteps[i].title],['中文',easySteps[i].text]]))
 extra('public/creator','科普创作与插件','核对补充字幕的标记、讲义的内置出处、作者许可和插件边界。第三方内容不继承内置签核。','medical rights spatial')
 groupRows(contentGroups,rows,extra)
 const lookup=new Map(rows.map(r=>[r.key,r]))
 if(lookup.size!==rows.length)throw Error('重复复核编号')
 for(const row of rows)for(const id of row.refs)lookup.get('graph/'+id)?.uses.push(row.key)
 for(const row of rows)if(row.refs.some(k=>!byId.has(k)))throw Error('索引缺少图谱关系 '+row.key)
 const missing=rows.filter(r=>!r.ready).map(r=>r.key)
 return {digest,rows,missing,approved:approved.size,edges:edges.length,baseline:rows.filter(r=>!r.ready&&!r.extended).length,additional:rows.filter(r=>!r.ready&&r.extended).length}
}
