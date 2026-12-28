// For clean hosted runners only. Source and the expected digest are independent
// of the file that will be installed. Never accept an arbitrary download URL.
import {strict as assert} from 'node:assert'
import {createHash} from 'node:crypto'
import {mkdir,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {desktopTarget} from './targets.mjs'
import pkg from '../package.json' with {type:'json'}

export function releaseAsset({platform,arch,version,env}){
 const target=platform+'-'+arch
 assert(['win32-x64','darwin-arm64'].includes(target),'Unsupported preview host')
 assert.equal(env.GITHUB_EVENT_NAME,'workflow_dispatch')
 assert.equal(env.GITHUB_ACTIONS,'true')
 assert.match(version,/^\d+\.\d+\.\d+-preview\.\d+$/)
 assert.equal(env.GITHUB_REF,'refs/tags/v'+version)
 assert.match(env.GITHUB_REPOSITORY,/^[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9._-]*$/i)
 for(const hash of [env.WINDOWS_SHA256,env.MACOS_SHA256])assert.match(hash,/^[a-f0-9]{64}$/)
 const sha256=platform==='win32'?env.WINDOWS_SHA256:env.MACOS_SHA256
 const name=desktopTarget(platform,arch).artifact.replace('${version}',version)
 const url='https://github.com/'+env.GITHUB_REPOSITORY+'/releases/download/v'+version+'/'+name
 return {name,url,target,sha256}
}

export async function verifiedBytes(asset,request=fetch){
 const response=await request(asset.url,{signal:AbortSignal.timeout(300000)})
 assert.equal(response.status,200,'Failed to download release')
 const data=new Uint8Array(await response.arrayBuffer())
 assert.equal(createHash('sha256').update(data).digest('hex'),asset.sha256,'Installer digest mismatch')
 return data
}

if(import.meta.main){
 const {env,platform,arch}=process
 const asset=releaseAsset({env,platform,arch,version:pkg.version})
 const data=await verifiedBytes(asset)
 const folder=join('release',asset.target)
 await mkdir(folder,{recursive:true})
 await writeFile(join(folder,asset.name),data,{flag:'wx'})
 console.log('Release installer verified',asset.name,data.length,asset.sha256)
}
