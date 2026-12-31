import {buildInfo} from '../tools/build-info.mjs'
import {desktopTarget} from './targets.mjs'
import {readFile,mkdir,copyFile,writeFile,lstat} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {constants} from 'node:fs'
import assert from 'node:assert/strict'
import pkg from '../package.json' with {type:'json'}

// scratch() removes the staging directory before the installation test starts.
// Check the application left by electron-builder for this exact platform and CPU.
export async function packagedBuild(output,os,arch,page,version){
 const {platform}=desktopTarget(os,arch)
 const service=os==='darwin'
   ?join(output,'mac-arm64','观络.app','Contents','Resources','guanluo')
   :join(output,platform+(arch==='x64'?'':'-'+arch)+'-unpacked','resources','guanluo')
 return installedBuild(service,page,version)
}

export async function installedBuild(service,page,version){
 const info=buildInfo(page.toString('utf8'),version)
 const installed=JSON.parse(await readFile(join(service,'build-info.json')))
 assert.deepEqual(installed,info)
 const actual=await readFile(join(service,'dist','index.html'))
 assert(actual.equals(page),'打包应用内的图谱与本次构建内容不一致')
 return info
}

export async function testedHash(file,output,platform){
 const hash=createHash('sha256').update(await readFile(file)).digest('hex')
 if(platform==='win32'||platform==='darwin'){
   const expected=(await readFile(join(output,'tested.sha256'),'utf8')).trim()
   assert.equal(hash,expected,'安装验收后安装包发生变化')
 }
 return hash
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 if(process.argv[2]==='--installed'){
   const service=join(process.argv[3],'resources','guanluo')
   const info=await installedBuild(service,await readFile('dist/index.html'),pkg.version)
   console.log('Verified installed build and page',info.version,info.id)
 }else await collect()
}

async function collect(){
 const {platform,arch}=process
 const commit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim()
 assert.equal(commit,process.env.GITHUB_SHA)
 assert.match(commit,/^[0-9a-f]{40}$/)
 const target=platform+'-'+arch
 const {artifact}=desktopTarget(platform,arch)
 const file=artifact.replace('${version}',pkg.version)
 const output=join('release',target)
 const installer=join(output,file)
 const src=await lstat(installer)
 assert(src.isFile()&&src.size>20_000_000)
 const info=await packagedBuild(output,platform,arch,await readFile('dist/index.html'),pkg.version)
 const out='release/verified'
 await mkdir(out)
 await copyFile(installer,join(out,file),constants.COPYFILE_EXCL)
 const sha256=await testedHash(join(out,file),output,platform)
 const record={...info,commit,target,file,size:src.size,sha256}
 await writeFile(join(out,target+'.json'),JSON.stringify(record,null,2)+'\n')
 console.log(record)
}
