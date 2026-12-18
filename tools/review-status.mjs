import {readFile,writeFile,mkdir,readdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {edges,sources} from '../src/graph.js'
import {course,book} from '../src/knowledge.js'
import {lectures} from '../src/lectures.js'
import {bank} from '../src/quiz.js'
import {channels} from '../src/routes.js'

const hash=createHash('sha256')
for(const dir of ['src','data','examples/hand-tour']){
 for(const name of (await readdir(dir)).sort()){
   hash.update(dir+'/'+name+'\0').update(await readFile(dir+'/'+name))
 }
}
const digest=hash.digest('hex')
const record=JSON.parse(await readFile('docs/approvals.json','utf8'))
const missing=[]
function check(key,valid){if(!valid)missing.push(key)}
for(const key of ['rights','medical','spatial']){
 const entry=record[key]
 check('signoff/'+key,entry?.reviewer?.trim()&&entry?.reference?.trim()&&/^\d{4}-\d{2}-\d{2}$/.test(entry.date))
}
check('signoff/digest',record.digest===digest)
const approved=new Set()
for(const e of edges){
 const source=sources[e.source]
 if(e.review==='approved'&&source?.locator&&source.url?.startsWith('https://'))approved.add(e.id)
 else missing.push('graph/'+e.id)
}
for(const e of book.relations)check('lung/'+e.id,e.review==='approved')
for(const [id,c] of Object.entries(course.cards))check('card/'+id,c.review==='approved')
for(const [id,c] of Object.entries(channels))check('route/'+id,c.review==='approved')
for(const [id,l] of Object.entries(lectures))l.slides.forEach((s,i)=>check('slide/'+id+'/'+i,s.refs.length&&s.refs.every(k=>approved.has(k))))
for(const [id,q] of bank)check('question/'+id,q.refs.length&&q.refs.every(k=>approved.has(k)))
await mkdir('.work',{recursive:true})
await writeFile('.work/review.json',JSON.stringify({digest,missing},null,2))
console.log('已通过图谱关系 '+approved.size+' / '+edges.length+'，待核对项目 '+missing.length+'，详见 .work/review.json')
if(missing.length&&process.argv.includes('--public'))throw Error('正式包未生成。审核尚未完成。')
