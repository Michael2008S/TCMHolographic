import {readFile,readdir,writeFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {chunkName,writeChunks} from './mesh-chunks.mjs'

export async function writeWorker(dir,files){
 const source='release/pwa/',chunks=new Map()
 const meshes={}
 for(const file of (await readdir(source)).filter(f=>chunkName.test(f)).sort()){
  const blob=await readFile(source+file)
  const sha=createHash('sha256').update(blob).digest('hex')
  if(!file.endsWith('-'+sha.slice(0,16)+'.bin'))throw Error('模型块校验失败 '+file)
  chunks.set(file,blob)
  meshes[file]=sha
 }
 const page=await readFile(dir+(files.includes('atlas.html')?'atlas.html':'index.html'),'utf8')
 const listed=new Set(page.match(/mesh-[a-z]+-[0-9a-f]{16}\.bin/g))
 if(!listed.size||listed.size!==chunks.size||[...listed].some(name=>!chunks.has(name)))throw Error('页面与三维资源不一致')
 if(dir!==source)await writeChunks(dir,chunks)
 const worker=await readFile('tools/offline.js','utf8')
 const values='const files='+JSON.stringify(files)+', meshes='+JSON.stringify(meshes)
 const hash=createHash('sha256').update(worker).update(values)
 for(const f of files)hash.update(await readFile(dir+f))
 await writeFile(dir+'sw.js',values+', revision="'+hash.digest('hex')+'"\n'+worker)
}
