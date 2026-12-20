import {catalogHint} from './packCatalog.js'
import {usesZa,zaNotice} from './zaParts.js'
import {storySteps,validatePack} from './extensionPacks.js'
import {title,cues} from './storyboard.js'
import {shotEvidence,shotReviewKey} from './shotEvidence.js'
import {describeShare} from './shareLink.js'
import {shareTarget} from './shareTarget.js'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function storySheet(p){
 validatePack(p)
 if(p.kind!=='story')throw Error('不是分镜包')
 const steps=storySteps(p)
 const content=steps.map((s,i)=>{
   const scene=p.data.scenes[i]
   const link=describeShare({kind:'projection',plan:{steps,index:i,t:0,extra:[]}})
   const target=link&&shareTarget(link.hash)
   const refs=shotEvidence(s).map(r=>`<li>${escape(r.type)} · ${escape(r.label)}${r.url?` <a href="${escape(r.url)}" rel="noreferrer">资料 ↗</a>`:''}</li>`).join('')
   return `<article><small>第 ${i+1} 镜 · ${s.seconds} 秒 · ${escape(shotReviewKey(s))}</small><h2>${escape(title(s))}</h2>
     <p>${escape(cues(s).map(c=>c[1]).join(' '))}</p>
     ${scene.note?`<aside>作者补充 · ${escape(scene.note)}</aside>`:''}
     <ul>${refs}</ul>${link?`<a rel="noreferrer" href="${escape(target.url)}">${escape(target.caption)} ↗</a><p>同版图谱可粘贴镜头编号　<code>${escape(link.hash)}</code></p>`:''}</article>`
 }).join('')
 return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
 <title>${escape(p.title)} · 观络讲义</title>
 <style>body{background:#f9f7ef;color:#1b3837;font:17px/1.8 system-ui;margin:auto;padding:5vw;max-width:760px;overflow-wrap:anywhere}h1,h2{font-family:serif;line-height:1.4}article{margin:2em 0;padding-top:1em;border-top:1px solid #9ebcb6;break-inside:avoid}a{color:#00605a}ul{padding-left:1.4em;font-size:.86em;color:#405c57}aside{background:#ecead8;padding:1em}small{color:#87482e}@media print{body{font-size:11pt;background:white}a{color:inherit}}</style>
 <header><small>观络　/　作者编排 · 待专业复核</small><h1>${escape(p.title)}</h1>
 <p>${escape(p.author)} · 编排许可 ${escape(p.license)} · ${escape(p.version)}<br>${escape(p.source)}</p>
 <p>${escape(catalogHint(p))}</p>
 <p>仅供科普，模型位置和动画为示意。作者补充独立于内置讲稿，不能用于诊疗或操作。</p></header>
 ${content}<footer>内置资料与作者编排分别遵循原许可。模型采用 BodyParts3D © The Database Center for Life Science · CC BY 4.0。${steps.some(s=>usesZa({refs:shotEvidence(s)}))?zaNotice:''}外链需联网，讲义本身可离线阅读。</footer></html>`
}
export function downloadText(name,text,type='application/json'){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([text],{type:type+';charset=utf-8'}))
 link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
