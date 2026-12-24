import {sourceContext} from './sourceContext.js'
import {seasonCode} from './passageAnchor.js'
import {publicAtlas as atlasBase} from './shareLink.js'
import {editorialGuide,noteLabel,citationFor,timeEvidence} from './lessonSources.js'
import {catalogHint,shotMinimum} from './packCatalog.js'
import {shotKey} from './shotOptions.js'
import {usesZa,zaNotice} from './zaParts.js'
import {storySteps,validatePack} from './extensionPacks.js'
import {displayShot} from './storyboard.js'
import {shotEvidence,shotReviewKey,primaryRelation} from './shotEvidence.js'
import {describeShare} from './shareLink.js'
import {shareTarget,receiverPolicy} from './shareTarget.js'
import {traditionalText} from './chineseScript.js'

const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const lines=copy=>escape(copy.cues.map(c=>c[1]).join(' '))
const anchor=(url,text)=>`<a href="${escape(url)}" rel="noreferrer">${escape(text)} ↗</a>`
export function storySheet(value,language='zh-CN',reader=false){
 const parts=Array.isArray(value)?value:[value]
 const [p]=parts
 if(!p||parts.length>3||parts.some(v=>validatePack(v).kind!=='story'||['author','source','license','version'].some(k=>p[k]!==v[k])))throw Error('请核对分段作者、来源、许可和版本。')
 const lang=['en','zh-Hant'].includes(language)?language:'zh-CN'
 const say=(cn,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
 const sequence=parts.map(p=>storySteps(p))
 const steps=sequence.flat()
 const total=steps.reduce((n,s)=>n+s.seconds,0)
 const content=sequence.map((steps,j)=>{
 const p=parts[j]
 const heading=parts.length===1?'':'<h2>'+escape(p.title)+'</h2>'
 return heading+steps.map((s,i)=>{
   const scene=p.data.scenes[i]
   const link=s.kind!=='reading'&&describeShare({kind:'projection',plan:{steps,index:i,t:0,extra:[]}})
   const copy=displayShot(s,lang)
   const original=displayShot(s,'zh-CN')
   const evidence=shotEvidence(s),primary=primaryRelation(s,evidence)
   const refs=evidence.map(r=>{
     const url=r.url&&/^https:\/\//.test(r.url)?anchor(r.url,say('资料','Source')):''
     return `<li>${r===primary?'<strong>'+say('本镜依据','Primary record')+' · </strong>':''}<span lang="zh-CN">${escape(r.type)} · ${escape(r.label)}</span> ${url}</li>`
   }).join('')
   let links=''
   if(link){
     const target=shareTarget(link.hash)
     const alternate=shareTarget(link.hash,receiverPolicy('',target.hasV40?'v40':'v38'))
     let note
     if(s.kind==='belongs')note=say('4.0 兼容 · 仅定位经穴','4.0 fallback · point only')
     else if(s.kind==='chain'&&s.side)note=say('4.0 兼容 · 同侧关系图','4.0 fallback · graph only')
     else if(s.hands)note=s.side==='R'?say('4.0 兼容 · 右腕双线，省略手骨','4.0 fallback · right wrist without hand bones'):say('4.0 兼容 · 左腕漫游与手骨','4.0 fallback · left wrist tour with hand bones')
     else if(target.hasV40)note=say('4.0 兼容 · 单看定格','4.0 fallback · isolated frame')
     else if(alternate.withoutFrame)note=say('3.8 兼容 · 无定格','3.8 fallback · no held phase')
     else note=s.kind==='chain'?say('3.8 兼容 · 仅关系图','3.8 fallback · graph only'):say('3.8 兼容 · 仅部位','3.8 fallback · region only')
     const open=anchor(target.url,say(target.caption,'Open in atlas '+shotMinimum(shotKey(s))+' or later'))
     links=`<nav>${open}${alternate.reduced?' · '+anchor(alternate.url,note):''}</nav>
       <p>${say('同版图谱可粘贴镜头编号','Paste this ID into the matching atlas version')}<br><code>${escape(link.hash)}</code></p>`
   }
   const r=citationFor(scene,lang,p.data.scenes)
   const quote=r?`<blockquote lang="zh">「${escape(r.quote)}」 · ${anchor(r.url,r.ref)+' · '+escape([r.edition,r.revision,r.lang,r.id,sourceContext(r).locator,sourceContext(r).basis].join(' · '))}</blockquote><p>${escape(r.relation)}</p><p>${r.adapted?say('作者白话 · 待审','Author reading · unreviewed'):say('内置白话','Atlas reading')} · ${escape(r.plain)}</p>`:''
   const position=say('第 '+(i+1)+' 镜 · '+s.seconds+' 秒','Shot '+(i+1)+' · '+s.seconds+' s')
   const number=sequence.slice(0,j).flat().length+i+1
   const nav=reader?`<nav>${number>1?anchor('#shot-'+(number-1),say('上一镜','Previous')):''} · ${anchor('#contents',say('目录','Contents'))} · ${number<sequence.flat().length?anchor('#shot-'+(number+1),say('下一镜','Next')):''}</nav>`:''
   return `<article${reader?' id="shot-'+number+'"':''}>${nav}<small>${position} · ${escape(shotReviewKey(s))}</small><h2>${escape(copy.title)}</h2>
     <p>${lines(copy)}</p><p class="limit">${escape(copy.note)}</p>
     ${lang==='zh-CN'?'':`<blockquote lang="zh-CN"><b>原文 · ${escape(original.title)}</b><p>${lines(original)}</p>${escape(original.note)}</blockquote>`}
     ${timeEvidence(scene,lang).map(r=>`<aside><strong>${escape(r.label)}</strong><p>${escape(r.text)}</p>${r.url?anchor(r.url,r.source||r.label):''}</aside>`).join('')}
     ${quote}${scene.origin?anchor(atlasBase+seasonCode(scene.origin),say('所选段落与来路','Original passage and entry')):''}
     ${editorialGuide(scene,lang)?`<aside>${say('编者说明','Editorial guide')} · ${escape(editorialGuide(scene,lang))}</aside>`:''}
     ${scene.note?`<aside>${noteLabel(scene,lang)} · ${escape(scene.note)}</aside>`:''}
     <ul>${refs}</ul>${links}</article>`
 }).join('')
 }).join('')
 return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
 <title>${escape(p.title)} · ${reader?say('观络读本','Guanluo reader'):say('观络讲义','Guanluo handout')}</title>
 <style>body{background:#f9f7ef;color:#1b3837;font:17px/1.8 system-ui;margin:auto;padding:5vw;max-width:760px;overflow-wrap:anywhere}h1,h2{font-family:serif;line-height:1.4}article{margin:2em 0;padding-top:1em;border-top:1px solid #9ebcb6}a{color:#00605a}ul{padding-left:1.4em;font-size:.86em;color:#405c57}aside{background:#ecead8;padding:1em}small,.limit{color:#87482e}blockquote{border-left:3px solid #5d8f86;margin:1em 0;padding-left:1em;font-size:.92em}blockquote p{margin:.4em 0}code{font-size:.9em}nav,aside,blockquote,li{break-inside:avoid}@media print{body{font-size:11pt;background:white}a{color:inherit}h2,small{break-after:avoid}article{break-before:page}header+article{break-before:auto}}</style>
 <header><small>${say('观络　/　作者编排 · 待专业复核','Guanluo · Author sequence and translations pending professional review')}</small><h1>${parts.length===1?escape(p.title):say('完整讲解 · '+parts.length+' 段','Full tour · '+parts.length+' parts')}</h1>
 <p>${escape(p.author)} · ${say('编排许可','Sequence license')} ${escape(p.license)} · ${escape(p.version)}<br>${escape(p.source)}</p>
 <p>${say('计划总时长 '+total+' 秒','Planned duration '+total+' s')} · ${escape([...new Set(parts.map(item=>catalogHint(item,lang)))].join(' · '))}</p>
 <p>${say('仅供科普，模型位置和动画为示意。作者补充独立于内置讲稿，不能用于诊疗或操作。','For learning only. Model positions and motion are illustrative. Author notes are separate from the atlas transcript. Do not use this handout for diagnosis, treatment or procedures.')}</p></header>
 ${reader?`<nav id="contents">${anchor('#shot-'+(Math.max(0,parts.flatMap(v=>v.data.scenes).findIndex(s=>s.start))+1),say('从作者起点阅读','Read from author start'))}<ol>${steps.map((step,i)=>'<li>'+anchor('#shot-'+(i+1),displayShot(step,lang).title)+'</li>').join('')}</ol></nav>`:''}
 ${content}<footer>${steps.some(s=>s.kind!=='reading')?`${say('模型示意 · 编排及内容待核','Model illustration · Content pending review')} · ${say('内置资料与作者编排分别遵循原许可。模型采用','Built-in materials and the sequence retain their respective licenses. Models from')} BodyParts3D © The Database Center for Life Science · CC BY 4.0. ${steps.some(s=>usesZa({refs:shotEvidence(s)}))?zaNotice:''}`:''}
 ${say('外链需联网，讲义本身可离线阅读。','Read offline. External links require a connection.')}</footer></html>`
}
export function downloadText(name,text,type='application/json'){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}))
 link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
