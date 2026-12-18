import {encode,documents,vectorFile,makeIndex} from './vector.mjs'
import {writeFile} from 'node:fs/promises'
const docs=documents(),vectors=await encode(docs.map(row=>row[1]))
const rows=docs.map(([id],i)=>[id,vectors[i]])
await writeFile(vectorFile,JSON.stringify(makeIndex(docs,vectors)))
console.log('本机语义索引已生成',rows.length,'条，覆盖',new Set(rows.map(r=>r[0])).size,'个节点')
