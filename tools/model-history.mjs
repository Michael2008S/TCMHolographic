import {readFileSync,writeFileSync,mkdirSync,renameSync,readdirSync,existsSync,unlinkSync,mkdtempSync,rmSync,lstatSync} from 'node:fs'
import {join,dirname,resolve} from 'node:path'
import {sha,modelId,files,collect} from './atlas-anchors.mjs'
import {pointTasks} from './atlas-tasks.mjs'
import {base,attachDraft} from './center-draft.mjs'
import {applyRecords} from './atlas-records.mjs'
import {packageModel} from './center-export.mjs'
import {execFileSync} from 'node:child_process'

const assets=['lung-meridian.glb','paths.json']
const json=value=>JSON.stringify(value,null,2)
const hash=value=>sha(JSON.stringify(value))
const source=()=>Object.fromEntries(assets.map(name=>[name,readFileSync('data/'+name)]))
const fingerprints=contents=>Object.fromEntries(Object.entries(contents).map(([k,v])=>[k,sha(v)]))
const file=p=>{
 if(!lstatSync(p).isFile())throw Error('版本文件必须为常规文件')
 return readFileSync(p)
}
const geometryId=hash([files,...['src/routes.js','src/surface.js','src/oral-model.js','tools/center-export.mjs'].map(p=>sha(readFileSync(p)))])
function evaluate(draft,records){
 const anchors=collect(),tasks=pointTasks(anchors)
 const report={modelId,base,anchors,tasks}
 attachDraft(report,draft)
 const changes=tasks.filter(t=>t.category==='修改复审')
 if(!changes.length)throw Error('草案没有模型修改')
 if(records!==undefined){
   if(!Array.isArray(records?.events))throw Error('缺少复核历史')
   // Only revision decisions are relevant to an archived model.
   applyRecords(tasks,{...records,events:records.events.filter(e=>e.key?.startsWith('revision/'))})
   if(changes.some(t=>t.status!=='通过'))throw Error('整批草案尚未通过复审')
 }
 return report
}
export function history(root='.work/model-history'){
 root=resolve(root)
 const log=join(root,'history.json')
 const read=()=>existsSync(log)?JSON.parse(file(log)):{version:1,active:null,entries:{},events:[]}
 function commit(action){
   mkdirSync(root,{recursive:true,mode:0o700})
   const lock=join(root,'.lock')
   writeFileSync(lock,String(process.pid),{flag:'wx'})
   try{
     const state=read(),value=action(state)
     const tmp=join(root,'.history-'+process.pid)
     writeFileSync(tmp,json(state),{flag:'wx',mode:0o600})
     renameSync(tmp,log)
     return value
   }finally{unlinkSync(lock)}
 }
 function load(state,id){
   if(!/^[a-f0-9]{64}$/.test(id)||!Object.hasOwn(state.entries,id))throw Error('未知版本')
   const entry=state.entries[id]
   if(hash(entry)!==id)throw Error('版本元数据校验失败')
   const dir=join(root,id)
   if(!lstatSync(dir).isDirectory())throw Error('版本目录异常')
   const data={}
   for(const [k,digest] of Object.entries(entry.digests)){
     if(![...assets,'draft.json','records.json','review-manifest.json'].includes(k))throw Error('无效文件名')
     data[k]=file(join(dir,k))
     if(sha(data[k])!==digest)throw Error('文件校验失败 '+k)
   }
   return {entry,data,dir}
 }
 function put(state,kind,parent,data){
   const entry={kind,modelId,geometryId,parent,digests:fingerprints(data)}
   const id=hash(entry)
   if(state.entries[id]){load(state,id);return id}
   const tmp=mkdtempSync(join(root,'.save-'))
   try{
     for(const [name,bytes] of Object.entries(data))writeFileSync(join(tmp,name),bytes,{flag:'wx',mode:0o600})
     renameSync(tmp,join(root,id))
   }catch(e){rmSync(tmp,{recursive:true,force:true});throw e}
   state.entries[id]=entry
   state.events.push({action:'archive',id,at:new Date().toISOString()})
   if(!state.active&&kind==='original')state.active=id
   return id
 }
 function verify(state,id){
   const result=load(state,id),{entry,data}=result
   if(entry.geometryId!==geometryId)throw Error('当前底图或渲染版本已变化，请先恢复对应源码和资源')
   if(entry.kind==='original'){
     if(assets.some(k=>entry.digests[k]!==files[k]))throw Error('原始版本不符')
   }else{
     const parent=load(state,entry.parent)
     if(parent.entry.geometryId!==geometryId)throw Error('父版本不符')
     const draft=JSON.parse(data['draft.json'])
     if(entry.kind==='candidate'){
       if(parent.entry.kind!=='original')throw Error('候选来源异常')
       evaluate(draft)
     }else{
       if(entry.kind!=='reviewed'||parent.entry.kind!=='candidate'||entry.digests['draft.json']!==parent.entry.digests['draft.json'])throw Error('复审来源异常')
       const pack=packageModel(evaluate(draft,JSON.parse(data['records.json'])))
       for(const k of Object.keys(pack))if(sha(pack[k])!==entry.digests[k])throw Error('复审模型不匹配')
     }
   }
   return result
 }
 function activate(state,id,action){
   const {entry}=verify(state,id)
   if(entry.kind==='candidate')throw Error('未复审候选不可启用')
   if(state.active===id)return id
   state.events.push({action,from:state.active,id,at:new Date().toISOString()})
   state.active=id
   return id
 }
 return {
   list:read,
   original:()=>commit(s=>put(s,'original',null,source())),
   candidate:draft=>commit(s=>{
     evaluate(draft)
     const parent=put(s,'original',null,source())
     return put(s,'candidate',parent,{'draft.json':json(draft)})
   }),
   review:(id,records)=>commit(s=>{
     const {entry,data}=verify(s,id)
     if(entry.kind!=='candidate')throw Error('请选择已归档候选')
     const pack=packageModel(evaluate(JSON.parse(data['draft.json']),records))
     return put(s,'reviewed',id,{...data,'records.json':json(records),...pack})
   }),
   activate:id=>commit(s=>activate(s,id,'activate')),
   rollback:()=>commit(s=>{
     const stack=[]
     for(const event of s.events){
       if(event.action==='activate')stack.push(event.from)
       if(event.action==='rollback')stack.pop()
     }
     if(!stack.length)throw Error('没有可回滚的选用记录')
     return activate(s,stack.at(-1),'rollback')
   }),
   verify:id=>{const s=read();return verify(s,id||s.active).entry},
   render:id=>{
     const s=read(),{entry,dir}=verify(s,id||s.active),args=['tools/review-center.mjs']
     if(entry.kind!=='original')args.push('--draft',join(dir,'draft.json'))
     if(entry.kind==='reviewed')args.push('--records',join(dir,'records.json'))
     return execFileSync(process.execPath,args,{maxBuffer:48*1024*1024})
   },
   materialize:dest=>{
     const s=read(),{entry,data}=verify(s,s.active)
     if(entry.kind==='candidate'||!dest||existsSync(dest))throw Error('请选择新的空目标路径并确认版本')
     const tmp=mkdtempSync(join(dirname(resolve(dest)),'.restore-'))
     try{
       for(const name of [...assets,'review-manifest.json'])if(data[name])writeFileSync(join(tmp,name),data[name],{flag:'wx'})
       renameSync(tmp,dest)
     }catch(e){rmSync(tmp,{recursive:true,force:true});throw e}
     return s.active
   }
 }
}
