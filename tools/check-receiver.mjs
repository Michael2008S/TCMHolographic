import {readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {buildInfo} from './build-info.mjs'
import {publicAtlas} from '../src/shareLink.js'
import receipt from '../data/public-receiver.json' with {type:'json'}
import published from '../docs/published-preview.json' with {type:'json'}
import pkg from '../package.json' with {type:'json'}

export function verifyReceiver(page,progress,expected){
 const {version,id}=buildInfo(page,expected.version)
 if(progress?.format!=='guanluo-review-progress'||progress.schema!==1||progress.version!==version||
    progress.build!==id||expected.build&&id!==expected.build)throw Error('站点版本、构建和发布记录不一致')
 return {version,build:id}
}
export function verifyRecord(info,reference){
 if(info?.url!==publicAtlas||!/^\d{4}-\d\d-\d\d$/.test(info.observed)||!/^\d+\.\d+\.\d+(?:-preview\.\d+)?$/.test(info.version)||
    !/^[a-f0-9]{10}$/.test(info.build)||info.version!==reference.version||info.build!==reference.build)
   throw Error('请核对公开站接收记录与已发布预览版')
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const mode=process.argv[2]
 if(mode&&!['--live','--published'].includes(mode))throw Error('仅支持 --live 或 --published <已发布站点目录>')
 if(mode==='--published'&&!process.argv[3])throw Error('缺少已发布站点目录')
 verifyRecord(receipt,published)
 const read=async name=>{
   if(mode!=='--live')return readFile(resolve(mode?process.argv[3]:'release/site',name),'utf8')
   const response=await fetch(new URL(name,publicAtlas),{redirect:'error',signal:AbortSignal.timeout(30000),cache:'no-store'})
   if(!response.ok)throw Error(name+' HTTP '+response.status)
   return response.text()
 }
 const [page,progress]=await Promise.all(['atlas.html','review-progress.json'].map(read))
 const expected=mode?published:buildInfo(await readFile('dist/index.html','utf8'),pkg.version)
 const result=verifyReceiver(page,JSON.parse(progress),mode?expected:{version:pkg.version,build:expected.id})
 console.log(mode?'已发布站点':'候选站点',result,'公开站记录',receipt)
}
