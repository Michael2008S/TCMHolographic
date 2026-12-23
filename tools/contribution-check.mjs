import {readFile} from 'node:fs/promises'
import {verifyHandoff} from './contribution.mjs'

const paths=process.argv.slice(2)
if(paths.length!==3)throw Error('用法 node tools/contribution-check.mjs 落稿清单.json 原版/groups.json 新版/groups.json')
const [packet,old,current]=await Promise.all(paths.map(async path=>JSON.parse(await readFile(path,'utf8'))))
const result=verifyHandoff(packet,old,current)
console.log(JSON.stringify(result,null,2))
if(result.fields.some(f=>f.status!=='text-matches')||result.recheck.some(g=>g.state==='missing'))process.exitCode=1
