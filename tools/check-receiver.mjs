import {readFile,writeFile} from 'node:fs/promises'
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
 if(mode&&!['--live','--refresh','--published'].includes(mode))throw Error('仅支持 --refresh、--live 或 --published <已发布站点目录>')
 if(mode==='--published'&&!process.argv[3])throw Error('缺少已发布站点目录')

 const read=async name=>{
   if(!mode||mode==='--published')return readFile(resolve(mode?process.argv[3]:'release/site',name),'utf8')
   const response=await fetch(new URL(name,publicAtlas),{redirect:'error',signal:AbortSignal.timeout(30000),cache:'no-store'})
   if(!response.ok)throw Error(name+' HTTP '+response.status)
   return response.text()
 }
 const [page,progress]=await Promise.all(['atlas.html','review-progress.json'].map(read))
 if(mode==='--refresh'){
   const info=verifyReceiver(page,JSON.parse(progress),{version:pkg.version})
   const record={url:publicAtlas,...info,observed:new Date().toISOString().slice(0,10)}
   verifyRecord(record,info)
   await writeFile(new URL('../data/public-receiver.json',import.meta.url),JSON.stringify(record,null,2)+'\n')
   console.log('已核对公开站',record)
   process.exit(0)
 }
 const expected=mode?receipt:buildInfo(await readFile('dist/index.html','utf8'),pkg.version)
 const result=verifyReceiver(page,JSON.parse(progress),mode?expected:{version:pkg.version,build:expected.id})
 if(mode)verifyRecord(receipt,result)
 // A source ZIP names its own files, not the last verified online edition.
 if(!mode&&published.scope!=='archive')verifyRecord(receipt,published)
 console.log(mode?'已发布站点':'候选站点',result,'公开站记录',receipt)
}
