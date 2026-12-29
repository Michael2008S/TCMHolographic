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
// The build cannot know its own ZIP checksum. An archive record names the
// expected files, but cannot be used as a publication receipt.
export function archiveRecord(version,build,commit){
 if(![version,build,commit].every(v=>typeof v==='string')||!/^\d+\.\d+\.\d+-preview\.\d+$/.test(version)||!/^[a-f0-9]{10}$/.test(build)||!/^[a-f0-9]{40}$/.test(commit))throw Error('归档版本或构建号无效')
 return {scope:'archive',version,tag:'v'+version,build,commit,preview:true,
   files:suffixes.map(s=>'GuanLuo-'+version+'-'+s)}
}
export function archiveSection(manifest){
 const {version,build,commit}=manifest
 const expected=archiveRecord(version,build,commit)
 if(Object.keys(manifest).length!==Object.keys(expected).length||Object.entries(expected).some(([k,v])=>JSON.stringify(manifest[k])!==JSON.stringify(v)))throw Error('归档文件名或版本不一致')
 const {tag,files}=expected
 return [
   '<!-- published-preview -->',
   '**本包待审预览 '+tag+'**　构建 `'+build+'`　[本版发布页与 SHA-256，公开后可用]('+remote+'/tag/'+tag+')',
   '',...files.map((name,i)=>'- '+titles[i]+'　`'+name+'`'),'',
   '这里只列出本版的文件名。发布状态与实际附件以发布页为准，请在安装前核对包外的 SHA256SUMS.txt。',
   '<!-- /published-preview -->'
 ].join('\n')
}
export function downloadSection({version,tag,build,commit,preview,installers,scope,giteeRelease}){
 if(scope!==undefined||!Array.isArray(installers))throw Error('需要已发布的附件清单')
 if(!/^\d+\.\d+\.\d+-preview\.\d+$/.test(version)||tag!=='v'+version||preview!==true||
    !/^[a-f0-9]{10}$/.test(build)||!/^[a-f0-9]{40}$/.test(commit)||installers.length!==suffixes.length)throw Error('预览清单不完整')
 // GitHub and Gitee have independent publication receipts.
 if(giteeRelease!==undefined&&giteeRelease!=='https://gitee.com/michael2008s/tcmholographic/releases/tag/'+tag)throw Error('镜像发布记录不符')
 const mirror=giteeRelease?' · [Gitee 发布说明]('+giteeRelease+')':''
 const holdMac=tag==='v5.132.0-preview.1'
 const links=suffixes.map((end,i)=>{
   const name='GuanLuo-'+version+'-'+end,a=installers.find(item=>item.name===name)
   if(a?.url!==remote+'/download/'+tag+'/'+name||!Number.isSafeInteger(a.bytes)||a.bytes<=0||!/^[a-f0-9]{64}$/.test(a.sha256))throw Error('附件或校验值有误 '+name)
   const caution=holdMac&&end==='mac-arm64.pkg'?'（暂缓使用）':''
   return '['+titles[i]+caution+']('+a.url+')'
 })
 return [
   '<!-- published-preview -->',
   '**已发布的待审预览 '+tag+'**　构建 `'+build+'`　[在线图谱](https://michael2008s.github.io/TCMHolographic/atlas.html) · [GitHub 发布说明与 SHA-256]('+remote+'/tag/'+tag+')'+mirror,
   ...(holdMac?['','> [!WARNING]','> **Apple 芯片 Mac 用户请暂缓使用本版 PKG。** 安装程序显示成功后，系统未能通过应用校验。请保留系统安全设置，改用在线图谱或离线便携版。修复将在下个版本提供。']:[]),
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
 const bundled=record.scope==='archive'
 if(sync&&bundled)throw Error('归档清单不能用于同步下载入口')
 if(bundled&&JSON.parse(await readFile('package.json','utf8')).version!==record.version)throw Error('归档与源码版本不一致')
 const block=bundled?archiveSection(record):downloadSection(record)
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
 console.log(record.scope==='archive'?'归档说明与本包版本一致':'下载入口与预览清单一致',record.tag,dir?'文件校验通过':'')
}
