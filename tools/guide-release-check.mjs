import {readFileSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const meshPattern=/^mesh-[a-z]+-[0-9a-f]{16}\.bin$/
const meshSearch=/mesh-[a-z]+-[0-9a-f]{16}\.bin/g

export const defaultV1ManifestPath=fileURLToPath(new URL('../tests/fixtures/guide-v1/receipt.json',import.meta.url))

export function loadV1Manifest(manifestPath=defaultV1ManifestPath){
 const raw=JSON.parse(readFileSync(manifestPath,'utf8'))
 if(typeof raw?.build!=='string'||!/^[a-f0-9]{10}$/.test(raw.build))throw Error('无效的 guide-v1 清单 build 字段')
 if(typeof raw?.url!=='string')throw Error('无效的 guide-v1 清单 url 字段')
 const file=new URL(raw.url).pathname.split('/').pop()
 if(!file)throw Error('无法从 guide-v1 清单解析接收页文件名')
 if(!Array.isArray(raw.meshes)||!raw.meshes.length)throw Error('无效的 guide-v1 清单 meshes 列表')
 const meshes=[...new Set(raw.meshes)]
 if(meshes.length!==raw.meshes.length||meshes.some(name=>typeof name!=='string'||!meshPattern.test(name))){
   throw Error('guide-v1 清单包含重复或非法模型文件名')
 }
 return {build:raw.build,url:raw.url,file,meshes}
}

export async function verifyGuideRelease(dir,{manifestPath=defaultV1ManifestPath,htmlFile}={}){
 const manifest=loadV1Manifest(manifestPath)
 const file=htmlFile||manifest.file
 const issues=[]
 let html=null,build=null,htmlMeshes=[]
 try{
   html=await readFile(join(dir,file),'utf8')
 }catch(e){
   issues.push('缺少接收页 '+file+' ('+(e.code||e.message)+')')
 }
 if(html!==null){
   build=html.match(/<meta name="guanluo-build" content="([a-f0-9]{10})">/)?.[1]||null
   if(!build)issues.push(file+' 缺少有效的 <meta name="guanluo-build"> 标识')
   if(html.includes('data-models='))issues.push(file+' 包含禁止公开的 data-models=')
   if(html.includes('api.deepseek.com'))issues.push(file+' 包含禁止公开的 api.deepseek.com')
   if(html.includes('data-agent-bridge='))issues.push(file+' 包含禁止公开的 data-agent-bridge=')
   if(html.includes('/agent-bridge'))issues.push(file+' 包含禁止公开的 /agent-bridge')
   htmlMeshes=[...new Set(html.match(meshSearch)||[])]
   if(!htmlMeshes.length)issues.push(file+' 未引用任何 hash 命名模型资源')
 }
 const requiredMeshes=[...new Set([...manifest.meshes,...htmlMeshes])]
 if(!requiredMeshes.length)issues.push('未找到必须校验的模型资源')
 for(const name of requiredMeshes){
   if(!meshPattern.test(name)){
     issues.push('非法模型文件名 '+name)
     continue
   }
   let bytes
   try{
     bytes=await readFile(join(dir,name))
   }catch(e){
     issues.push('缺少模型资源 '+name+' ('+(e.code||e.message)+')')
     continue
   }
   const sha256=createHash('sha256').update(bytes).digest('hex')
   const expectedSuffix='-'+sha256.slice(0,16)+'.bin'
   if(!name.endsWith(expectedSuffix)){
     issues.push('模型内容哈希不匹配 '+name+' (实际 sha256 前 16 位: '+sha256.slice(0,16)+')')
   }
 }
 if(issues.length){
   throw Error('guide-v1 发布预检失败 ('+dir+'):\n- '+issues.join('\n- '))
 }
 return {htmlFile:file,build,verifiedMeshes:requiredMeshes.length}
}

if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
 const target=process.argv[2]||'release/site'
 const result=await verifyGuideRelease(target)
 console.log('guide-v1 发布预检通过',target,result.htmlFile,result.build,result.verifiedMeshes,'个模型文件')
}
