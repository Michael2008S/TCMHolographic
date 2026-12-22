// Assemble the actual bilingual glosses, original graphs, scenes and
// credits used by the reader. No observation or approval file is read here.
import {facetValues} from './group-dependencies.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {pairIds,versePair} from '../src/verseCatalog.js'
import {digitRows} from '../src/verseDigits.js'
import {courseSpace} from '../src/courseSpace.js'
import {courseLook} from '../src/courseLook.js'
import {wristLayers} from '../src/fieldWrist.js'
import {wristAnswers} from '../src/wristQuestion.js'
import {wristGlosses} from '../src/wristGuide.js'
import {verseGuide} from '../src/verseGuide.js'
import {verseHash} from '../src/verseLink.js'
import {readingLink,edition} from '../src/readings.js'
import {word,readingWords} from '../src/timeWords.js'
import {channels} from '../src/routes.js'
import {motionKeys,motionLesson} from '../src/motionLesson.js'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {localPair} from '../src/fieldDepth.js'
import {depthGuide} from '../src/fieldDepthPanel.js'
import {describeField} from '../src/fieldDialogue.js'
import {fieldName} from '../src/fieldSearch.js'
import {zaTerms} from '../src/zaParts.js'
import fieldInfo from '../data/za-field.json' with {type:'json'}
import {cases} from './functional-cases.mjs'

export const facetNames={quote:'原句',source:'出处',script:'简体讲稿与限定语','zh-Hant':'繁体导读',en:'英语导读',model:'模型与定位',rights:'授权范围'}
const langs=['zh-CN','zh-Hant','en']
const unique=rows=>[...new Set(rows)]
const dedup=entries=>[...new Map(entries.map(a=>[JSON.stringify(a),a])).values()]
const file=path=>readFileSync(new URL('../'+path,import.meta.url))
const notices=file('THIRD_PARTY_NOTICES.md').toString().split('\n')
const digest=data=>createHash('sha256').update(data).digest('hex')
const content=value=>digest(JSON.stringify(value))
const assetIds=new Map()
function assets(paths){
 return unique(paths).map(path=>{
   if(!assetIds.has(path))assetIds.set(path,digest(file(path)))
   return [path,assetIds.get(path)]
 })
}
function credit(label){
 const row=notices.find(s=>s.startsWith('| '+label))
 if(!row)throw Error('未找到第三方材料 '+label)
 const text=row.split('|')[2].trim().replace(/\[([^\]]+)\]\([^)]+\)/g,'$1')
 const url=row.match(/\]\((https:\/\/[^)]+)\)/)?.[1]
 return url?[label,text,url]:[label,text]
}
const surface=['data/atlas.bin','data/atlas.json','data/paths.json','src/routes.js','src/traces.js','src/scene.js']
const lung=['data/lung-meridian.glb','data/lung-knowledge.json','src/wristBranch.js']
const anatomy=['data/anatomy.bin','data/anatomy.json','src/segments.js','src/scene.js']
const fieldFiles=['data/za-field.bin','data/za-field.json','data/space-rays.json','src/fieldModel.js','src/fieldDepth.js','src/fieldDepthPanel.js']
const none='本组没有古籍原句。按模型或阶段资料复查。'
function make({id,title,kind,entry,hash='',keys,quote=[],source,script,model,paths,licenses}){
 const task=cases.find(row=>row[0]===id)
 if(!task)throw Error('缺少验收条目 '+id)
 const [cn,hant,en]=langs.map(script)
 const rights=[
   ['核查范围','逐项确认文字、翻译、图示、截图与改编资料的使用和分发范围。代码许可不替代内容授权。'],
   ...licenses.map(credit),credit('课程与图谱')
 ]
 const items={quote,source:dedup(source),script:cn,'zh-Hant':hant,en,model:dedup(model),rights}
 const reviews=unique(keys)
 const files=assets(paths)
 const facets=Object.entries(items).map(([key,rows])=>({key,label:facetNames[key],rows,
   ...(key==='model'?{files}:{}),...(key==='quote'&&!rows.length?{absent:none}:{})}))
 return {id,title,kind,entry,hash,task,reviews,facets}
}
// Bind each check to the material it actually depends on. A corrected
// translation need not expire a source check. The permission scope, however,
// includes the particular adaptation, translations and media.
export function stampFacets(group){
 return facetValues(group,content)
}
const tasks={
 'LU-surface_LU-fork':'fingers','LI-surface_TE-surface':'between','SP-surface_SI-surface':'toes',
 'BL-surface_GB-surface':'eyes','HT-surface_PC-surface':'in-out','KI-surface_LR-surface':'foot','ST-surface_LU-deep':'limits'
}
function excerpts(pair){
 const texts=pair.lines.map(l=>l.reading)
 return {
   quote:texts.map(r=>[r.key,r.line]),
   source:texts.map(r=>[r.key,[edition.book,edition.volume,edition.chapter,edition.version,r.heading+' 第 '+r.start+' 字起',edition.status,'记录日期 '+edition.checked].join(' · '),readingLink(r)])
 }
}
function readingGroup(pairId,i){
 const pair=versePair(i,'zh-CN'),lines=pair.lines.map(l=>l.reading)
 const keys=lines.flatMap(r=>['reading/'+r.key,...(r.kind==='deep'?[]:['route/'+r.id])])
 const gloss=i===0?wristGlosses('zh-CN'):[]
 const citations=excerpts(pair)
 if(i===2){
   const extra=excerpts({lines:digitRows('zh-CN').slice(2)})
   citations.quote.push(...extra.quote)
   citations.source.push(...extra.source)
   keys.push('reading/LU-surface')
 }
 if(gloss.length){
   keys.push('reading/LU-deep','graph/G78','graph/G31')
   const deep=gloss.find(g=>g.reading?.kind==='deep')
   const extra=excerpts({lines:[deep]})
   citations.quote.push(...extra.quote)
   citations.source.push(...extra.source)
   for(const {term,source} of gloss)citations.source.push([term,source.label,source.url])
 }
 const model=lines.map(r=>[r.key,r.kind==='fork'?'腕后两指分支示意':r.kind==='deep'?'纯文字。没有模型坐标。':
   channels[r.id].name+' · '+(r.span||[r.point]).map(n=>channels[r.id].points[n].id).join(' → ')])
 for(const g of gloss)model.push([g.term,g.reading?.kind==='deep'?'纯文字。没有模型坐标。':g.reading?.key||'试读 · 第 '+(g.step+1)+' 幅'])
 return make({id:'413-'+tasks[pairId],kind:'verse',title:pair.title,entry:'读原文 → '+pair.title,hash:verseHash(i),
   keys,...citations,model,paths:surface.concat(i===2?lung.filter(p=>p!=='src/wristBranch.js'):lines.some(r=>r.id==='LU'&&r.kind!=='deep')?lung:[]),licenses:['体表网格'],
   script:lang=>{
     const v=versePair(i,lang),info=verseGuide(i,lang)
     return [['题目',v.title+' · '+v.question],...v.lines.flatMap(({reading:r,name,plain,mark})=>[
       [name+' · '+mark,plain],[r.key,readingWords(r,lang).hint]
     ]),['对读提示',info.words],['图解说明',info.drawing],['题目指向',v.lines[v.answer].reading.key],
        ...digitRows(lang,i).map(g=>[g.id,[g.reading.heading,g.question,g.note].join(' ｜ ')]),
        ...(gloss.length?wristGlosses(lang).map(g=>[g.term,[g.question,g.note,g.view].join(' ｜ ')]):[])]
   }})
}
function fieldGroup(field,region){
 const pairs=['L','R'].map(side=>localPair(field,region,side))
 const parts=region==='wrist'?['L','R'].flatMap(side=>wristLayers(field,side).map(row=>row.part)):pairs.flatMap(({current,pin})=>[current,pin])
 const place=region==='wrist'?'腕部':'腰髋'
 return make({id:'414-'+region,kind:'field',title:place+' · '+pairs[0].current.zh+'和'+pairs[0].pin.zh,entry:'全身分层 → 谁在前面 → '+place+'近看',
   keys:parts.map(p=>'parts/field-'+p.region),paths:region==='wrist'?[...fieldFiles,'src/fieldWrist.js']:fieldFiles,licenses:['全身分层参照'],
   model:parts.map(p=>['ZA-'+p.id,p.side+' · '+p.zh+' · '+p.name+' · '+p.sourceFaces+' → '+p.indices/3+' 面']),
   source:[['源模型',fieldInfo.credit,fieldInfo.source],['改编许可',zaTerms.label,zaTerms.url]],
   script:lang=>{
     const say=(a,b)=>word(a,b,lang)
     return [['投影说明',depthGuide(say)],...(region==='wrist'?['L','R'].flatMap(side=>wristLayers(field,side,lang).map(r=>[r.label,side+' · ZA-'+r.part.id])):[]),...pairs.map(pair=>['正面 · '+pair.current.side,
       describeField({...pair,solo:true},{direction:[0,0,1]},null,null,'source',say,p=>fieldName(p,lang)).join(' ｜ ')])]
   }})
}

function lessonGroup(id){
 const bridge=id==='bridge'
 const course=(lang,side='L',reverse=false)=>bridge?bridgeLesson(side,lang,reverse):motionLesson(id,lang)
 const lesson=course('zh-CN'),both=bridge?[lesson,course('zh-CN','R')]:[lesson]
 const {quote=[],source=[]}=bridge?excerpts(versePair(0,'zh-CN')):{}
 const paths=bridge?[...surface,...lung,'src/organSurface.js','src/organs.js']:['src/detailAtlas.js','src/studyMotion.js','src/rhythm.js','src/motionLesson.js']
 if(id==='cardiac')paths.push('src/valveCycle.js')
 if(id==='pulmonary')paths.push('data/za-lobes.bin','data/za-lobes.json','src/lungLobes.js','data/pulmonary.json')
 const entry=bridge?'两根手指 → 试读，或从列缺与大肠经的知识网络反读':
   ({cage:'胸廓',cardiac:'心脏',pulmonary:'心肺'}[id])+' → 精细观察 → 试读'
 const model=both.flatMap(l=>l.steps.map((s,i)=>[
   '第 '+(i+1)+' 幅 · '+s.label,[s.hash,...s.models,s.overlay?'叠加 '+s.overlay:'',s.phase?'演示时钟 '+s.phase.time:''].filter(Boolean).join(' ｜ ')
 ]))
 if(bridge)model.push(['肺轮廓','sketch 为估算示意。图谱箭头不对应解剖连线。'])
 return make({id:'414-'+id,kind:bridge?'bridge':'motion',title:lesson.title,entry,
   hash:bridge?verseHash(0):lesson.steps[0].hash,
   keys:lesson.steps.flatMap(s=>s.reviews.map(([,k])=>k)),quote,
   source:source.concat(lesson.steps.flatMap(s=>s.sources.map(({label,url})=>[s.label,label,url]))),
   model,paths:[...anatomy,...paths],licenses:['体表网格','解剖',...(id==='pulmonary'?['腕周局部结构']:[])],
   script:lang=>{
     const l=course(lang)
     return [['题目',l.title],['边界',l.limit],...(bridge?[['反向题目',course(lang,'R',true).title],['右侧标注',course(lang,'R').steps.map(s=>s.part).join(' ｜ ')]]:[]),
       ...(bridge?[l,course(lang,'R')]:[l]).flatMap(value=>{
         const space=courseSpace(value,value.steps[0])
         return space?[[space.title,space.intro],...space.groups.map(([why,ids])=>[ids.join(' / '),why])]:[]
       }),
       ...(bridge?[l,course(lang,'R',true)].flatMap(v=>v.steps.flatMap((s,i)=>wristAnswers(v,i).map(q=>[(v.reverse?'反读':'正读')+' · '+q.label,q.answer]))):[]),
       ...l.steps.map((s,i)=>{
         const q=courseLook(l,i)
         return ['编者提问 · '+s.label,[q.question,...q.choices,'✓ '+q.choices[q.answer],q.hint,'对照 '+l.steps[q.to].hash].join(' ｜ ')]
       }),
       ...l.steps.map((s,i)=>[(i+1)+' · '+s.label+' · '+s.part,
         [s.text,s.cue,s.transition,...(s.arrows||[])].filter(Boolean).join(' ｜ ')])]
   }})
}
export function createGroups(field){
 const groups=[...pairIds.map(readingGroup),...['wrist','hip'].map(k=>fieldGroup(field,k)),...motionKeys.map(lessonGroup),lessonGroup('bridge')]
 if(new Set(groups.map(g=>g.id)).size!==groups.length)throw Error('内容组编号重复')
 return groups
}
export function groupRows(groups,rows,extra){
 const index=new Map(rows.map(r=>[r.key,r]))
 for(const g of groups){
   const links=g.facets.flatMap(f=>f.rows.filter(r=>r[2]).map(([,locator,url])=>({locator,url})))
   const refs=g.reviews.filter(k=>k.startsWith('graph/')).map(k=>k.slice(6))
   const details=g.facets.flatMap(f=>f.absent?[[f.label,f.absent]]:f.rows.map(([id,value])=>[f.label+' · '+id,value]))
   const related=g.reviews.map(key=>{
     if(!index.has(key))throw Error('缺少关联复核项 '+key)
     return index.get(key)
   })
   extra('group/'+g.id,g.title,g.entry+'。逐项核对实际文字、图示与许可。人工验收编号 '+g.id,
     'medical spatial rights',refs,links,related.every(r=>r.ready),[...details,['逐项依据',g.reviews.join(' · ')]])
 }
}
