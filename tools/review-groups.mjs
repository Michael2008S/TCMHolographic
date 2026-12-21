import {contentGroups} from './review-catalog.mjs'
import {stampFacets} from './group-catalog.mjs'
import pkg from '../package.json' with {type:'json'}

// Review-only metadata. Never admit a reviewer, reference, note or user
// result to the built-in catalogue. Version-specific readiness is computed
// anew from reviewSnapshot, never from a worksheet.
export function groupManifest(report,build,version=pkg.version){
 if(!/^[a-f0-9]{10}$/.test(build)||!/^[a-f0-9]{64}$/.test(report.digest))throw Error('缺少分组复核构建信息')
 const index=new Map(report.rows.map(r=>[r.key,r]))
 const gates=['digest','medical','rights','spatial'].map(k=>'signoff/'+k)
 const groups=contentGroups.map(({reviews,facets,...g})=>{
   const stamps=stampFacets({...g,facets})
   const keys=['group/'+g.id,...reviews,...gates]
   const pending=keys.filter(k=>{
     if(!index.has(k))throw Error('复核索引缺项 '+k)
     return !index.get(k).ready
   })
   return {...g,from:g.kind==='verse'?'4.13':'4.14',keys,pending,
     facets:facets.map(f=>({...f,stamp:stamps[f.key]}))}
 })
 return {format:'guanluo-group-catalog/1',version,build,digest:report.digest,groups}
}
export const groupJSON=(report,build)=>JSON.stringify(groupManifest(report,build),null,2)+'\n'
