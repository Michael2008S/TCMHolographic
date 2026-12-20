// Development builds can be ahead of the last published preview.
// Only sync after checking an actual release receipt and its four files.
import {readFile,writeFile} from 'node:fs/promises'
import {createReadStream} from 'node:fs'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import record from '../docs/published-preview.json' with {type:'json'}

const remote='https://github.com/Michael2008S/TCMHolographic/releases'
const titles=['Windows x64 EXE','Apple 芯片 Mac PKG','便携版 ZIP','源码 ZIP']
const suffixes=['win-x64-setup.exe','mac-arm64.pkg','portable.zip','source.zip']
export function downloadSection({version,tag,build,commit,preview,installers}){
 if(!/^\d+\.\d+\.\d+-preview\.\d+$/.test(version)||tag!=='v'+version||preview!==true||
    !/^[a-f0-9]{10}$/.test(build)||!/^[a-f0-9]{40}$/.test(commit)||installers.length!==suffixes.length)throw Error('预览清单不完整')
 const links=suffixes.map((end,i)=>{
   const name='GuanLuo-'+version+'-'+end,a=installers.find(item=>item.name===name)
   if(a?.url!==remote+'/download/'+tag+'/'+name||!Number.isSafeInteger(a.bytes)||a.bytes<=0||!/^[a-f0-9]{64}$/.test(a.sha256))throw Error('附件或校验值有误 '+name)
   return '['+titles[i]+']('+a.url+')'
 })
 return [
   '<!-- published-preview -->',
   '**已发布的待审预览 '+tag+'**　构建 `'+build+'`　[在线图谱](https://michael2008s.github.io/TCMHolographic/atlas.html) · [GitHub 发布说明与 SHA-256]('+remote+'/tag/'+tag+') · [Gitee 发布说明](https://gitee.com/michael2008s/tcmholographic/releases/tag/'+tag+')',
   '',links.join(' · '),'',
   '下载前请核对发布版本。当前源码可能含尚未发布的改动。安装前请比对发布说明中的文件名和 SHA-256。在线图谱的版本可在「使用指南」查看。',
   '<!-- /published-preview -->'
 ].join('\n')
}
export async function verifyAssets(dir,manifest=record){
 downloadSection(manifest)
 for(const {name,sha256,bytes} of manifest.installers){
   const hash=createHash('sha256')
   let size=0
   for await(const chunk of createReadStream(resolve(dir,name))){hash.update(chunk);size+=chunk.length}
   if(size!==bytes||hash.digest('hex')!==sha256)throw Error('请核对文件与发布清单 '+name)
 }
}
export async function checkDocs(sync=false){
 const block=downloadSection(record)
 const pattern=/<!-- published-preview -->[\s\S]*?<!-- \/published-preview -->/g
 for(const path of ['README.md','docs/desktop.md']){
   const doc=await readFile(path,'utf8')
   if(doc.match(pattern)?.length!==1||doc.replace(pattern,'').includes(remote+'/download/'))throw Error('下载入口缺失或重复 '+path)
   const next=doc.replace(pattern,block)
   if(sync)await writeFile(path,next)
   else if(doc!==next)throw Error('下载入口未同步 '+path)
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [, ,dir,option]=process.argv
 if(option&&option!=='--sync'||dir==='--sync')throw Error('用法 node tools/downloads.mjs [附件目录 [--sync]]')
 if(dir)await verifyAssets(dir)
 await checkDocs(option==='--sync')
 console.log('下载入口与预览清单一致',record.tag,dir?'文件校验通过':'')
}
