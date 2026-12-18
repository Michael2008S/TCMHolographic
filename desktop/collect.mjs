import {buildInfo} from '../tools/build-info.mjs'
import {desktopTarget} from './targets.mjs'
import {readFile,mkdir,copyFile,writeFile,lstat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {constants} from 'node:fs'
import assert from 'node:assert/strict'
import pkg from '../package.json' with {type:'json'}

const {platform,arch}=process
const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
assert.equal(commit,process.env.GITHUB_SHA)
assert.match(commit,/^[0-9a-f]{40}$/)
const target=platform+'-'+arch
const {artifact}=desktopTarget(platform,arch)
const file=artifact.replace('${version}',pkg.version)
const installer=join('release',target,file)
const src=await lstat(installer)
assert(src.isFile()&&src.size>20_000_000)
const info=buildInfo(await readFile('dist/index.html','utf8'),pkg.version)
const installed=JSON.parse(await readFile(join('.work','desktop-'+target,'service','build-info.json')))
assert.deepEqual(installed,info)
const out='release/verified'
await mkdir(out)
await copyFile(installer,join(out,file),constants.COPYFILE_EXCL)
const sha256=createHash('sha256').update(await readFile(join(out,file))).digest('hex')
const record={...info,commit,target,file,size:src.size,sha256}
await writeFile(join(out,target+'.json'),JSON.stringify(record,null,2)+'\n')
console.log(record)
