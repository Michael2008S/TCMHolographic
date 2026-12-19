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
  return hash.digest('hex')
}

export async function reviewSnapshot(){
 const record=JSON.parse(await readFile('docs/approvals.json','utf8'))
 return reviewCatalog(record,await contentDigest())
}
// Never ship names, credentials, notes or private signoff references.
// Each status belongs to the digest of this exact set of built-in assets.
export function publicIndex(report){
 const signoff=report.rows.filter(row=>row.area==='signoff')
 const signed=signoff.length===4&&signoff.every(row=>row.ready)
 const status=Object.create(null)
 for(const row of report.rows)status[row.key]=row.ready&&signed?1:0
 return {digest:report.digest,status,total:report.rows.length,pending:report.missing.length}
}
