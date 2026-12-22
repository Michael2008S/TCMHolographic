import {progressGroups} from '../src/reviewProgress.js'
import {readFile,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {reviewCatalog} from './review-catalog.mjs'

export async function contentDigest(){
  const hash=createHash('sha256')
  for(const dir of ['src','data','examples/hand-tour']){
   for(const name of (await readdir(dir)).sort()){
     hash.update(dir+'/'+name+'\0').update(await readFile(dir+'/'+name))
   }
  }
  // Group review also names the rights scope and the dependencies of
  // each group. A change there must expire any earlier formal signature.
  for(const path of ['THIRD_PARTY_NOTICES.md','tools/group-catalog.mjs','tools/group-dependencies.mjs']){
    hash.update(path+'\0').update(await readFile(path))
  }
  return hash.digest('hex')
}

export async function reviewSnapshot(){
 const record=JSON.parse(await readFile('docs/approvals.json','utf8'))
 return reviewCatalog(record,await contentDigest())
}
function areaGroup(area){
 if(['graph','shot','language','signoff'].includes(area))return area
 if(['organ','parts','motion','passage','symbol','route','lung'].includes(area))return 'model'
 if(area==='group')return 'reading'
 if(['slide','reading','question','glossary','card','formula','pathway'].includes(area))return 'reading'
 if(['theme','term','season','life','hour','clock','sleep','land','art','flight','story','simple','case','observation','check','rings'].includes(area))return 'theme'
 return 'other'
}
export function reviewCounts(report){
 const byId=new Map(progressGroups.map(([id])=>[id,{id,total:0,pending:0}]))
 const gates=new Set()
 for(const row of report.rows){
   const group=byId.get(areaGroup(row.area))
   group.total++
   if(!row.ready)group.pending++
   if(row.area==='signoff'&&row.ready)gates.add(row.key)
 }
 const matching=gates.has('signoff/digest')
 const signed=matching?['medical','rights','spatial'].filter(k=>gates.has('signoff/'+k)).length:0
 return {matching,signed,digest:report.digest,total:report.rows.length,pending:report.missing.length,groups:[...byId.values()]}
}
// Never ship names, credentials, notes or private signoff references.
// Each status belongs to the digest of this exact set of built-in assets.
export function publicIndex(report){
 const signoff=report.rows.filter(row=>row.area==='signoff')
 const signed=signoff.length===4&&signoff.every(row=>row.ready)
 const status=Object.create(null)
 for(const row of report.rows)status[row.key]=row.ready&&signed?1:0
 return {...reviewCounts(report),status}
}
