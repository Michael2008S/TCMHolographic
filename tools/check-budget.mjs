import {stat,readFile} from 'node:fs/promises'
const limit=5*1024*1024
let failed=false
for(const [dir,html] of [['release/pwa','index.html'],['release/site','atlas.html']]){
 const page=await readFile(dir+'/'+html)
 const files=[...new Set(page.toString().match(/mesh-(?:body|chest)-[0-9a-f]{16}\.bin/g))]
 if(files.length!==2||new Set(files.map(name=>name.split('-')[1])).size!==2)throw Error('缺少或重复首屏模型 '+dir)
 const size=page.length+(await Promise.all(files.map(async name=>(await stat(dir+'/'+name)).size))).reduce((a,b)=>a+b,0)
 console.log(dir+'/'+html+'　'+size+' 字节　距 5 MiB 上限 '+(limit-size)+' 字节')
 if(size>=limit)failed=true
}
if(failed)throw Error('图谱首屏必须小于 5 MiB，详见 docs/preview-validation.md')
