import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {copyFile,readFile,readdir,unlink,writeFile} from 'node:fs/promises'
import {join} from 'node:path'

// 单文件版由 esbuild 内联动态导入。网页进入医理研习时加载跨课入口和联读，
// 安装时与离线外壳同版缓存。课件只用主程序传来的课程材料，无模型副本。
const digest=b=>createHash('sha256').update(b).digest('hex').slice(0,16)
const name=b=>'seminar-'+digest(b)+'.js'
export async function webSeminars(){
 const {outputFiles,metafile}=await build({entryPoints:['src/timeAtlasSeminars.js'],format:'esm',bundle:true,
   metafile:true,write:false,target:'es2021',charset:'utf8',minify:true,legalComments:'none'})
 const bytes=outputFiles[0].contents,file=name(bytes)
 if(outputFiles.length!==1||Object.values(metafile.outputs).some(r=>r.imports.length)||
   Object.keys(metafile.inputs).some(path=>!/^src\/(?:timeAtlas\w+|relations)\.js$/.test(path)))throw Error('联读课件必须是独立、无外部依赖的教学模块')
 await writeFile('.work/web/'+file,bytes)
 return {name:'web-seminars',setup(p){
   p.onResolve({filter:/^\.\/timeAtlasSeminars\.js$/},({kind})=>{
    if(kind!=='dynamic-import')throw Error('联读课件应按需载入')
    return {path:'./'+file,external:true}
   })
 }}
}
export async function copySeminars(html,dir){
 const files=new Set(html.match(/seminar-[a-f0-9]{16}\.js/g))
 if(files.size!==1)throw Error('网页没有指定唯一的联读课件')
 const [file]=files,path=join('.work/web',file)
 if(name(await readFile(path))!==file)throw Error('联读课件校验失败')
 await copyFile(path,join(dir,file))
 for(const other of await readdir(dir))if(/^seminar-[a-f0-9]{16}\.js$/.test(other)&&other!==file)await unlink(join(dir,other))
 return file
}
