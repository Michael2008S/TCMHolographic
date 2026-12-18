import {edges,nodes,sources} from './graph.js'
import {readings} from './readings.js'
import {checkedPlan} from './shotOptions.js'
import {title,conceptId} from './storyboard.js'
import {graphEvidence} from './graphPanel.js'
import manifest from '../data/themes.json' with {type:'json'}

const index=new Map(edges.map(e=>[e.id,e]))
const validString=(text,max)=>typeof text==='string'&&text.length<=max&&text.trim().length&&!/[<>&\u0000-\u001f]/.test(text)
const fields=(item,names)=>!!item&&Object.keys(item).every(k=>names.includes(k))
const relations=['归属','体表始于','主线止于','支脉分出于','支脉到达','属','表里']
function supports(step,edge){
 if(!edge||edge.review==='rejected'||!relations.includes(edge.relation))return false
 const source=sources[edge.source]
 if(!source?.locator||!source.url?.startsWith('https://'))return false
 const {kind,id}=step
 if(kind==='point')return edge.from===id&&edge.relation==='归属'&&nodes.get(id).action[1]===edge.to
 if(kind==='fork')return edge.from==='LU'&&['支脉分出于','支脉到达'].includes(edge.relation)
 const node=conceptId(step)
 return node&&(edge.from===node||edge.to===node)
}
export function compileThemes(list){
 if(!Array.isArray(list))throw Error('主题目录须为数组')
 const ids=new Set()
 return list.map((item,i)=>{
   const check=(ok,why)=>{if(!ok)throw Error('专题 '+(i+1)+' · '+why)}
   check(fields(item,['id','title','intro','credit','license','review','reading','scenes']),'存在未知字段')
   const {id,scenes}=item
   check(typeof id==='string'&&/^[a-z][a-z0-9-]{1,47}$/.test(id)&&!ids.has(id),'重复或无效编号')
   ids.add(id)
   for(const [k,limit] of Object.entries({title:36,intro:160,credit:100}))check(validString(item[k],limit),'请核对 '+k)
   check(['Apache-2.0','CC-BY-4.0','CC0-1.0'].includes(item.license),'请标明支持的编排授权')
   check(['pending','approved'].includes(item.review),'请注明复核状态')
   check(Array.isArray(scenes)&&scenes.length>=1&&scenes.length<=6,'限定 1 至 6 镜')
   let steps
   try{
     const keys=scenes.map(s=>s.key)
     const shots=scenes.map(({seconds,view,axis},index)=>({index,seconds,view,axis}))
     steps=checkedPlan(keys,shots)
   }catch{check(false,'镜头未登记或时长、方向有误')}
   const refs=scenes.map((s,j)=>{
     const step=steps[j]
     check(fields(s,['key','seconds','view','axis','refs']),'存在未知镜头属性')
     check((s.view===undefined||step.kind==='organ')&&(s.axis===undefined||step.kind==='slice'),'视角只用于器官，切面方向只用于剖面')
     check(Array.isArray(s.refs)&&s.refs.length>0&&s.refs.length<=6&&new Set(s.refs).size===s.refs.length,'请核对第 '+(j+1)+' 镜的出处')
     const evidence=s.refs.map(k=>index.get(k))
     check(evidence.every(e=>supports(step,e)),'第 '+(j+1)+' 镜不匹配或没有可查的出处')
     if(step.kind==='fork')check(evidence.some(e=>e.relation==='支脉分出于')&&evidence.some(e=>e.relation==='支脉到达'),'分支需同时标明分出和到达')
     return evidence
   })
   const note=readings.find(r=>r.key===item.reading)
   if(item.reading!=null)check(note&&note.kind!=='deep'&&steps.some(s=>s.id===note.id&&s.kind===(note.kind==='fork'?'fork':'route')),'摘句与镜头类型不匹配')
   return {...item,steps,refs,note,seconds:steps.reduce((n,s)=>n+s.seconds,0)}
 })
}
export const themes=compileThemes(manifest)
export function themePage(){
 return `<h3>分镜专题</h3><p>选一个小问题，逐镜观察，或展开资料查看各镜头的依据。循行、配准和光效均为待复核示意。</p>`+themes.map(t=>`
 <article class="themeEntry">
   <small>${t.steps.length} 镜 · ${t.seconds} 秒 · ${t.review==='pending'?'待复核':'预览版'}</small>
   <h3>${t.title}</h3><p>${t.intro}</p>
   <div class="links"><button data-theme="${t.id}">播放分镜</button><button data-theme="${t.id}" data-audio>语音导览</button>
   ${t.note?`<button data-note-index="${t.note.index}">对读原文</button>`:''}</div>
   <details><summary>逐镜出处与编排署名</summary>
   <p>${t.credit} · 编排许可 ${t.license}。图谱与素材另依各自来源。</p>
   ${t.steps.map((s,i)=>`<details><summary>${i+1}　${title(s)} · ${s.seconds} 秒</summary>${graphEvidence(t.refs[i])}</details>`).join('')}
   </details>
 </article>`).join('')
}
